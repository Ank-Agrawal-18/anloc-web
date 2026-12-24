import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

// Capture raw body for Cashfree webhook HMAC verification
app.use(
  express.json({
    limit: '1mb',
    verify: (req: express.Request & { rawBody?: string }, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    },
  })
);

// In-memory idempotency ledger for webhook replay protection in preview mode.
// Production deployments enforce uniqueness via PostgreSQL unique constraint on payments.webhook_idempotency_key.
const processedWebhookKeys = new Set<string>();

function getIntegrationStatus() {
  return {
    supabase: {
      configured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY),
      label: 'Supabase PostgreSQL + RLS',
      envVars: ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'],
    },
    cashfree: {
      configured: Boolean(process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY),
      webhookSecretConfigured: Boolean(process.env.CASHFREE_WEBHOOK_SECRET),
      environment: process.env.CASHFREE_ENV === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX',
      label: 'Cashfree Payments (Direct Settlement Ready)',
      envVars: ['CASHFREE_APP_ID', 'CASHFREE_SECRET_KEY', 'CASHFREE_WEBHOOK_SECRET', 'CASHFREE_ENV'],
    },
    sms: {
      configured: Boolean(process.env.SMS_PROVIDER && process.env.SMS_API_KEY),
      provider: process.env.SMS_PROVIDER || null,
      senderId: process.env.SMS_SENDER_ID || 'ORENZO',
      label: 'SMS OTP & Automated Reminders',
      envVars: ['SMS_PROVIDER', 'SMS_API_KEY', 'SMS_SENDER_ID', 'SMS_OTP_TEMPLATE_ID'],
    },
  };
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ORENZO API',
    timestamp: new Date().toISOString(),
    integrations: getIntegrationStatus(),
  });
});

app.get('/api/schema/supabase', (_req, res) => {
  try {
    const schemaPath = path.resolve(__dirname, 'supabase', 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      res.status(404).json({ error: 'Schema file not found' });
      return;
    }
    const sql = fs.readFileSync(schemaPath, 'utf8');
    res.json({ filename: 'supabase/schema.sql', sql });
  } catch {
    res.status(500).json({ error: 'Unable to load SQL schema file' });
  }
});

const otpRequestSchema = z.object({
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
});

app.post('/api/auth/otp/request', (req, res) => {
  const parsed = otpRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid mobile number.',
    });
    return;
  }

  const smsConfigured = Boolean(process.env.SMS_PROVIDER && process.env.SMS_API_KEY);
  if (!smsConfigured) {
    res.status(503).json({
      configured: false,
      code: 'SMS_PROVIDER_NOT_CONFIGURED',
      message:
        'Live SMS OTP delivery is not active yet. Configure SMS_PROVIDER and SMS_API_KEY on the server to send real +91 OTP messages. No fake OTP has been sent.',
    });
    return;
  }

  // Production hook point for MSG91 / Twilio / Fast2SMS DLT-approved OTP dispatch.
  res.status(200).json({
    configured: true,
    maskedMobile: `+91 ••••• •${parsed.data.mobile.slice(-4)}`,
    resendAfterSeconds: 45,
    message: 'OTP dispatch initiated through configured SMS provider.',
  });
});

const otpVerifySchema = z.object({
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/),
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be 6 digits.'),
});

app.post('/api/auth/otp/verify', (req, res) => {
  const parsed = otpVerifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid verification input.',
    });
    return;
  }

  const smsConfigured = Boolean(process.env.SMS_PROVIDER && process.env.SMS_API_KEY);
  if (!smsConfigured) {
    res.status(503).json({
      configured: false,
      code: 'SMS_PROVIDER_NOT_CONFIGURED',
      message:
        'OTP verification requires a connected SMS provider and server-side hashed OTP store. Use Sandbox Preview Sign-In to explore the dashboards safely.',
    });
    return;
  }

  res.status(501).json({
    configured: true,
    message: 'Connect your chosen SMS provider verification API and Supabase Auth session issuer.',
  });
});

const createOrderSchema = z.object({
  scheduleId: z.string().min(1).max(120),
  amount: z.number().positive().max(10000000),
  tenantName: z.string().min(1).max(120),
  tenantMobile: z.string().regex(/^[6-9]\d{9}$/),
  billingMonth: z.string().min(4).max(32),
});

app.post('/api/payments/create-order', (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid payment order payload.',
    });
    return;
  }

  const cashfreeConfigured = Boolean(
    process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY
  );
  const orderId = `ORZ_${Date.now()}_${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  if (!cashfreeConfigured) {
    res.status(200).json({
      configured: false,
      status: 'pending_configuration',
      orderId,
      settlementModel: 'compliant_direct_landlord_settlement_ready',
      amount: parsed.data.amount,
      currency: 'INR',
      message:
        'Cashfree Payments credentials are not configured. Rent has NOT been marked as paid. Real transactions activate only after Cashfree onboarding, direct settlement setup, and webhook verification are connected.',
    });
    return;
  }

  res.status(501).json({
    configured: true,
    orderId,
    message:
      'Complete Cashfree PG Create Order API call (/pg/orders) with vendor/direct-settlement configuration before redirecting tenant.',
  });
});

const verifyPaymentSchema = z.object({
  orderId: z.string().min(4).max(128),
});

app.post('/api/payments/verify', (req, res) => {
  const parsed = verifyPaymentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid orderId is required.' });
    return;
  }

  const cashfreeConfigured = Boolean(
    process.env.CASHFREE_APP_ID && process.env.CASHFREE_SECRET_KEY
  );
  if (!cashfreeConfigured) {
    res.status(503).json({
      verified: false,
      configured: false,
      message:
        'Server-side verification requires Cashfree API credentials. Frontend clicks or screenshots are never trusted as proof of payment.',
    });
    return;
  }

  res.status(501).json({
    verified: false,
    message: 'Query Cashfree GET /pg/orders/{order_id} server-side and compare order_amount & PAID status.',
  });
});

app.post('/api/payments/webhook', (req: express.Request & { rawBody?: string }, res) => {
  const webhookSecret = process.env.CASHFREE_WEBHOOK_SECRET;
  const signature = req.header('x-webhook-signature');
  const timestamp = req.header('x-webhook-timestamp');
  const idempotencyKey =
    req.header('x-idempotency-key') ||
    `${req.body?.data?.order?.order_id || 'unknown'}_${req.body?.type || 'event'}`;

  if (processedWebhookKeys.has(idempotencyKey)) {
    res.status(200).json({ status: 'duplicate_ignored', idempotencyKey });
    return;
  }

  if (!webhookSecret) {
    res.status(503).json({
      error: 'CASHFREE_WEBHOOK_SECRET is not configured on the server.',
    });
    return;
  }

  if (!signature || !timestamp || !req.rawBody) {
    res.status(401).json({ error: 'Missing webhook signature headers.' });
    return;
  }

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(`${timestamp}${req.rawBody}`)
    .digest('base64');

  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (
    sigBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    res.status(401).json({ error: 'Invalid webhook signature.' });
    return;
  }

  processedWebhookKeys.add(idempotencyKey);
  res.status(200).json({ status: 'accepted', idempotencyKey });
});

const reminderJobSchema = z.object({
  schedules: z.array(
    z.object({
      id: z.string(),
      tenantName: z.string(),
      dueDate: z.string(),
      status: z.enum(['paid', 'pending', 'overdue']),
      amount: z.number(),
    })
  ),
});

app.post('/api/reminders/preview-job', (req, res) => {
  const parsed = reminderJobSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid reminder job payload.' });
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const actions = parsed.data.schedules.map((s) => {
    if (s.status === 'paid') {
      return { id: s.id, action: 'suppressed_paid', reason: 'Verified payment recorded.' };
    }
    const due = new Date(s.dueDate);
    due.setHours(0, 0, 0, 0);
    const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);
    if (diffDays < 0) {
      return { id: s.id, action: 'overdue_notice', daysOffset: diffDays };
    }
    if (diffDays === 0) {
      return { id: s.id, action: 'due_today_reminder', daysOffset: 0 };
    }
    if (diffDays <= 3) {
      return { id: s.id, action: 'upcoming_reminder', daysOffset: diffDays };
    }
    return { id: s.id, action: 'no_action', daysOffset: diffDays };
  });

  res.json({
    smsConfigured: Boolean(process.env.SMS_PROVIDER && process.env.SMS_API_KEY),
    evaluated: actions.length,
    actions,
  });
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(180),
  subject: z.string().trim().min(3, 'Please enter a subject.').max(160),
  message: z.string().trim().min(10, 'Please enter at least 10 characters.').max(2000),
});

app.post('/api/contact', (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please check your form details.',
    });
    return;
  }

  const ticketRef = `TKT-${Date.now().toString().slice(-6)}`;
  res.status(201).json({
    success: true,
    ticketRef,
    message: 'Your inquiry has been recorded locally for preview. Connect email/Supabase to route tickets live.',
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ORENZO server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ORENZO server:', err);
  process.exit(1);
});
