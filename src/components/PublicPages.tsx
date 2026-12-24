import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  FileText,
  Home,
  Mail,
  MessageSquare,
  Receipt,
  ShieldCheck,
  Users,
  Wrench,
  BedDouble,
  BellRing,
} from 'lucide-react';
import { PublicPage, SupportTicket } from '../types/orenzo';
import {
  HERO_IMAGE_URL,
  LANDLORD_IMAGE_URL,
  PG_IMAGE_URL,
  TENANT_IMAGE_URL,
  createId,
} from '../data/store';
import { ResilientImage } from './StatusText';

interface PublicPagesProps {
  page: PublicPage;
  onNavigate: (page: PublicPage) => void;
  onOpenAuth: (mode: 'login' | 'register' | 'admin-login') => void;
  onCreateTicket: (ticket: SupportTicket) => void;
  onNotify: (tone: 'success' | 'error' | 'info', text: string) => void;
}

const FEATURES_LIST = [
  {
    num: '01',
    title: 'Rent Tracking',
    desc: 'Track monthly expected, received, pending, and overdue rent across every flat, room, and bed in one ledger.',
    icon: CalendarClock,
  },
  {
    num: '02',
    title: 'Monthly Rent Reminders',
    desc: 'Schedule structured reminders before the due date, on the due date, and for overdue balances — automatically stopping after verified payment.',
    icon: BellRing,
  },
  {
    num: '03',
    title: 'Payment Management',
    desc: 'Architecture prepared for Cashfree Payments with server-side verification, webhook signature validation, and compliant direct landlord settlement.',
    icon: CreditCard,
  },
  {
    num: '04',
    title: 'Digital Rent Receipts',
    desc: 'Issue clean, printable INR rent receipts with receipt numbers, billing periods, and verified transaction references.',
    icon: Receipt,
  },
  {
    num: '05',
    title: 'Property Management',
    desc: 'Organise apartments, independent houses, commercial units, and multi-floor PG buildings with full unit visibility.',
    icon: Building2,
  },
  {
    num: '06',
    title: 'Tenant Management',
    desc: 'Maintain tenant contact records, security deposits, agreement start and end dates, and rent due days without scattered chats.',
    icon: Users,
  },
  {
    num: '07',
    title: 'PG & Room Management',
    desc: 'Track multiple floors, sharing types, and bed-level occupancy so vacant beds are immediately visible to PG and hostel owners.',
    icon: BedDouble,
  },
  {
    num: '08',
    title: 'Maintenance Tracking',
    desc: 'Log tenant repair requests with room context, priority levels, and clear open, in-progress, and resolved statuses.',
    icon: Wrench,
  },
];

const FAQ_ITEMS = [
  {
    q: 'How do rent payments work on ORENZO?',
    a: 'ORENZO is architected for Cashfree Payments using server-side order verification and signed webhooks. Rent is never marked paid simply because a button is clicked or a screenshot is uploaded. Live payment processing activates once valid Cashfree credentials and direct settlement onboarding are configured.',
  },
  {
    q: 'Does ORENZO hold landlord rental funds?',
    a: 'No. The platform architecture is designed for compliant direct settlement to landlords once payment gateway onboarding is completed, rather than pooling or holding customer rent funds.',
  },
  {
    q: 'Is ORENZO suitable for PG and hostel owners?',
    a: 'Yes. Landlords can create PG and hostel properties with multiple floors, multi-sharing rooms, and individual bed-level occupancy tracking alongside security deposits and property-wise expense records.',
  },
  {
    q: 'How are landlord and tenant accounts kept private?',
    a: 'Production deployments use strict database Row Level Security (RLS) so landlords only access their own properties and tenant records, and tenants only access their linked accommodation, payment history, and personal profile.',
  },
  {
    q: 'How do mobile OTP login and automatic SMS reminders work?',
    a: 'The interface supports Indian +91 mobile numbers, 6-digit OTP entry, resend countdown timers, and reminder schedules. Live SMS delivery activates once a DLT-approved SMS provider (such as MSG91 or Twilio) is configured on the server.',
  },
  {
    q: 'Why does ORENZO mention sponsored cards?',
    a: 'ORENZO is free for landlords and tenants during launch. Optional, admin-approved sponsored cards for relevant home services (furniture, broadband, cleaning, moving) are clearly labelled Sponsored and are never placed near payment confirmation flows.',
  },
];

export function PublicPages({
  page,
  onNavigate,
  onOpenAuth,
  onCreateTicket,
  onNotify,
}: PublicPagesProps) {
  switch (page) {
    case 'home':
      return <HomePage onNavigate={onNavigate} onOpenAuth={onOpenAuth} />;
    case 'about':
      return <AboutPage onOpenAuth={onOpenAuth} />;
    case 'features':
      return <FeaturesPage onOpenAuth={onOpenAuth} />;
    case 'landlords':
      return <ForLandlordsPage onOpenAuth={onOpenAuth} />;
    case 'tenants':
      return <ForTenantsPage onOpenAuth={onOpenAuth} />;
    case 'how-it-works':
      return <HowItWorksPage onOpenAuth={onOpenAuth} />;
    case 'contact':
      return <ContactPage onCreateTicket={onCreateTicket} onNotify={onNotify} />;
    case 'faq':
      return <FaqPage onNavigate={onNavigate} />;
    case 'privacy':
      return <LegalPage title="Privacy Policy" type="privacy" />;
    case 'terms':
      return <LegalPage title="Terms & Conditions" type="terms" />;
    case 'refund':
      return <LegalPage title="Refund & Cancellation Policy" type="refund" />;
    case 'support':
      return <SupportPage onNavigate={onNavigate} onCreateTicket={onCreateTicket} onNotify={onNotify} />;
  }
}

function HomePage({
  onNavigate,
  onOpenAuth,
}: {
  onNavigate: (page: PublicPage) => void;
  onOpenAuth: (mode: 'login' | 'register' | 'admin-login') => void;
}) {
  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-[#087E8B]">
                Rental & PG Management Platform for India
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#101D3A] leading-[1.12]">
                Rent Management, Made Simple.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Connect landlords, PG owners, and tenants on one calm, reliable workspace. Track
                every property, room, bed, rent due date, digital receipt, and repair request
                without spreadsheets or messy chat threads.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg transition-colors whitespace-nowrap"
                >
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('how-it-works')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#101D3A] border border-slate-300 hover:bg-[#F5F8FC] rounded-lg transition-colors whitespace-nowrap"
                >
                  See How It Works
                </button>
              </div>
              <p className="text-xs text-slate-500 pt-2">
                Built for apartments, independent houses, and multi-bed PGs · Direct landlord records · Zero clutter
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm">
                <ResilientImage
                  src={HERO_IMAGE_URL}
                  alt="Indian landlord and tenant reviewing digital rental agreement together in a sunlit modern apartment"
                  className="w-full h-full object-cover"
                  fallbackTitle="ORENZO — Landlord & Tenant Workspace"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem → Solution Row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#101D3A]">
              Why Indian renting still feels unnecessarily stressful
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Most landlords and PG operators still juggle paper diaries, Excel tabs, bank
              screenshots, and repetitive WhatsApp follow-ups every single month. Tenants have no
              single place to check upcoming due dates, agreement terms, or verified receipts.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-2.5">
              <h3 className="text-base font-semibold text-[#101D3A]">Before ORENZO</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>· Unverified payment screenshots scattered across chats</li>
                <li>· Missed due dates and awkward manual reminders</li>
                <li>· No clear bed-level view for PG & hostel rooms</li>
                <li>· Lost paper receipts when tenants file HRA claims</li>
              </ul>
            </div>
            <div className="bg-[#101D3A] text-white rounded-xl p-6 space-y-2.5">
              <h3 className="text-base font-semibold text-white">With ORENZO</h3>
              <ul className="space-y-2 text-sm text-slate-200">
                <li>· Structured monthly rent schedules with clear status</li>
                <li>· Automated reminders that stop on verified payment</li>
                <li>· Complete property, floor, room, and bed ledger</li>
                <li>· Printable digital receipts and maintenance tracking</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Feature Highlights */}
      <section className="bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#101D3A]">
                Everything needed to run rental homes cleanly
              </h2>
              <p className="text-slate-600">
                Designed with financial-grade clarity so first-time flat owners and growing PG
                operators feel at home in minutes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('features')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087E8B] hover:text-[#066670] whitespace-nowrap shrink-0"
            >
              Explore all features
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES_LIST.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.num}
                  className="bg-[#F5F8FC] rounded-xl border border-slate-200/70 p-6 space-y-3 hover:border-[#087E8B]/40 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                    <span>{f.num}.</span>
                    <Icon className="h-4 w-4 text-[#087E8B]" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-[#101D3A]">{f.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Separate Landlord & Tenant Sections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200/80 min-h-[280px]">
            <ResilientImage
              src={LANDLORD_IMAGE_URL}
              alt="Modern Indian residential apartment building managed by landlords"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold text-[#087E8B]">For Landlords & PG Owners</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#101D3A]">
              Full portfolio clarity across every property and bed
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Manage independent flats, residential buildings, and multi-floor PG accommodations
              from one clean dashboard. Monitor expected vs received rent, record expenses, resolve
              repair tickets, and export monthly CSV reports anytime.
            </p>
            <ul className="space-y-2.5 text-sm text-[#18243A]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#087E8B] mt-0.5 shrink-0" />
                <span>Property, floor, room, and bed-level occupancy tracking</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#087E8B] mt-0.5 shrink-0" />
                <span>Complete tenant records, security deposits, and agreement timelines</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#087E8B] mt-0.5 shrink-0" />
                <span>Monthly collection summaries, expense ledger, and CSV exports</span>
              </li>
            </ul>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('landlords')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#101D3A] hover:text-[#087E8B]"
              >
                Explore landlord tools
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 order-2 lg:order-1 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold text-[#087E8B]">For Tenants</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#101D3A]">
              A calm, mobile-first rent home with receipts always ready
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Know your monthly rent amount, next due date, room details, and landlord contact at a
              glance. Review your payment history, download digital receipts, and raise maintenance
              requests straight from your phone.
            </p>
            <ul className="space-y-2.5 text-sm text-[#18243A]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#087E8B] mt-0.5 shrink-0" />
                <span>Simple rent status and upcoming due-date reminders</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#087E8B] mt-0.5 shrink-0" />
                <span>Complete accommodation and rental agreement overview</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#087E8B] mt-0.5 shrink-0" />
                <span>Verified payment history and printable digital rent receipts</span>
              </li>
            </ul>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('tenants')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#101D3A] hover:text-[#087E8B]"
              >
                Explore tenant experience
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-6 order-1 lg:order-2 rounded-2xl overflow-hidden border border-slate-200/80 min-h-[280px]">
            <ResilientImage
              src={TENANT_IMAGE_URL}
              alt="Young Indian tenant relaxing in a bright modern apartment"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* How It Works Strip */}
      <section className="bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#101D3A]">
              How ORENZO works
            </h2>
            <p className="text-slate-600">
              Start cleanly in four straightforward steps — whether you manage one flat or a
              multi-floor PG.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Sign In & Select Role', desc: 'Verify via +91 mobile number and choose Landlord or Tenant workspace.' },
              { step: '02', title: 'Add Units & Beds', desc: 'Create properties, rooms, PG beds, monthly rent terms, and security deposits.' },
              { step: '03', title: 'Track & Remind', desc: 'Monitor due dates, overdue accounts, maintenance tickets, and property expenses.' },
              { step: '04', title: 'Verify & Issue Receipts', desc: 'Confirmed backend payment events update status, stop reminders, and create receipts.' },
            ].map((item) => (
              <div key={item.step} className="space-y-2.5 border-t-2 border-[#101D3A]/15 pt-5">
                <span className="font-mono text-sm font-semibold text-[#087E8B]">{item.step}</span>
                <h3 className="text-base font-semibold text-[#101D3A]">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="bg-[#101D3A] text-white rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Bring calm structure to every monthly rent cycle.
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Explore both landlord and tenant dashboards now, inspect the production Supabase RLS
              schema, and connect Cashfree and SMS providers when you are ready to go live.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg transition-colors whitespace-nowrap"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-6 py-3 text-sm font-medium text-white border border-white/25 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
            >
              Contact Team
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function AboutPage({ onOpenAuth }: { onOpenAuth: (mode: 'login' | 'register') => void }) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12 animate-fade-in">
      <div className="space-y-4 max-w-3xl">
        <p className="text-sm font-medium text-[#087E8B]">About ORENZO</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#101D3A]">
          Simplifying everyday rental management across India.
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          ORENZO is a PropTech platform designed to bring financial-grade clarity, trust, and
          simplicity to India’s residential rental and PG ecosystem. We replace scattered notebooks,
          manual follow-ups, and unverified payment screenshots with one dependable system built for
          both property owners and tenants.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200/80 p-7 space-y-3">
          <h2 className="text-xl font-bold text-[#101D3A]">Our Mission</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Make monthly rent tracking, receipts, deposits, and maintenance effortless for ordinary
            Indian landlords, PG owners, and tenants — without requiring technical training or
            complex accounting software.
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/80 p-7 space-y-3">
          <h2 className="text-xl font-bold text-[#101D3A]">Our Vision</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Build trustworthy rental infrastructure capable of scaling smoothly from a single family
            apartment to thousands of managed residential units and co-living PG beds across Indian
            cities.
          </p>
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden border border-slate-200/80 h-64 sm:h-80">
        <ResilientImage
          src={PG_IMAGE_URL}
          alt="Clean well-managed Indian co-living PG bedroom"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="bg-[#F5F8FC] border border-slate-200 rounded-xl p-6 space-y-2 text-sm text-slate-600">
        <p className="font-semibold text-[#101D3A]">Company Details Placeholder</p>
        <p>
          Legal Entity Name: [Insert Registered Company Name] · Office Address: [Insert City,
          State, PIN] · Corporate Registration / GSTIN: [Insert only once formally registered].
        </p>
        <div className="pt-3">
          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg transition-colors"
          >
            Create an Account
          </button>
        </div>
      </div>
    </div>
  );
}

function FeaturesPage({ onOpenAuth }: { onOpenAuth: (mode: 'login' | 'register') => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12 animate-fade-in">
      <div className="max-w-3xl space-y-3">
        <p className="text-sm font-medium text-[#087E8B]">Platform Capabilities</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#101D3A]">
          Focused tools for rent, rooms, beds, and upkeep.
        </h1>
        <p className="text-slate-600 leading-relaxed">
          Every workflow inside ORENZO exists to save time on monthly rent administration while
          keeping landlord and tenant records transparent and accurate.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {FEATURES_LIST.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.num} className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                <span>{f.num}.</span>
                <Icon className="h-4 w-4 text-[#087E8B]" />
              </div>
              <h2 className="text-base font-semibold text-[#101D3A]">{f.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold text-[#101D3A]">Security-first by design</h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Prepared with Supabase Row Level Security, server-side payment webhook verification,
            duplicate webhook idempotency guards, and strict landlord/tenant data isolation.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenAuth('register')}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg whitespace-nowrap shrink-0"
        >
          Open Workspace
        </button>
      </div>
    </div>
  );
}

function ForLandlordsPage({ onOpenAuth }: { onOpenAuth: (mode: 'login' | 'register') => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-sm font-medium text-[#087E8B]">For Landlords & PG Owners</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#101D3A]">
            Spend less time chasing rent and more time growing your portfolio.
          </h1>
          <p className="text-slate-600 leading-relaxed">
            Whether you own a single 2BHK apartment or manage multiple PG buildings across floors,
            ORENZO gives you a dependable ledger for rent schedules, tenant agreements, expenses,
            and repair tracking.
          </p>
          <div>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
            >
              Launch Landlord Dashboard
            </button>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200/80 min-h-[300px]">
          <ResilientImage
            src={PG_IMAGE_URL}
            alt="Well-organised Indian PG rooms with twin beds and desks"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Property & Bed Tracking', desc: 'Organise apartments, houses, commercial spaces, and multi-floor PG rooms with bed-level occupancy and vacancy visibility.' },
          { title: 'Collection & Reminder Flow', desc: 'Monitor expected, received, pending, and overdue rent per month with structured pre-due and overdue reminders.' },
          { title: 'Expenses & CSV Reports', desc: 'Log electricity, water, staff, internet, and maintenance costs and export clean monthly/annual CSV reports.' },
        ].map((item) => (
          <div key={item.title} className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-2.5">
            <h2 className="text-base font-semibold text-[#101D3A]">{item.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ForTenantsPage({ onOpenAuth }: { onOpenAuth: (mode: 'login' | 'register') => void }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <p className="text-sm font-medium text-[#087E8B]">For Tenants</p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#101D3A]">
            Your rent, receipts, and home details in one mobile-first space.
          </h1>
          <p className="text-slate-600 leading-relaxed">
            No more digging through old chats for receipts or guessing your next due date. Check
            your accommodation summary, payment references, and maintenance ticket status anytime.
          </p>
          <div>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
            >
              Open Tenant Dashboard
            </button>
          </div>
        </div>
        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200/80 min-h-[300px]">
          <ResilientImage
            src={TENANT_IMAGE_URL}
            alt="Tenant in bright modern apartment"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Clear Rent Overview', desc: 'See your monthly rent amount, next due date, and payment status immediately upon sign-in.' },
          { title: 'Digital Receipts', desc: 'Access structured payment history with transaction references and print/save receipts for your records.' },
          { title: 'Accommodation & Upkeep', desc: 'Review property address, room number, deposit recorded, agreement period, and maintenance updates.' },
        ].map((item) => (
          <div key={item.title} className="bg-white rounded-xl border border-slate-200/80 p-6 space-y-2.5">
            <h2 className="text-base font-semibold text-[#101D3A]">{item.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function HowItWorksPage({ onOpenAuth }: { onOpenAuth: (mode: 'login' | 'register') => void }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-12 animate-fade-in">
      <div className="max-w-2xl space-y-3">
        <p className="text-sm font-medium text-[#087E8B]">Step-by-Step Workflow</p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#101D3A]">
          How ORENZO connects landlords and tenants
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 space-y-6">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-[#087E8B]" />
            <h2 className="text-xl font-bold text-[#101D3A]">For Landlords & PG Owners</h2>
          </div>
          <ol className="space-y-4 text-sm text-slate-600">
            <li><span className="font-mono font-semibold text-[#101D3A] mr-2">01.</span>Register with your +91 mobile number and select the Landlord role.</li>
            <li><span className="font-mono font-semibold text-[#101D3A] mr-2">02.</span>Add properties, floors, rooms, and PG beds with monthly rent terms.</li>
            <li><span className="font-mono font-semibold text-[#101D3A] mr-2">03.</span>Assign tenants, deposits, due days, and rental agreement dates.</li>
            <li><span className="font-mono font-semibold text-[#101D3A] mr-2">04.</span>Track paid/pending/overdue rent, log expenses, resolve repairs, and download CSV reports.</li>
          </ol>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 space-y-6">
          <div className="flex items-center gap-2.5">
            <Home className="h-5 w-5 text-[#087E8B]" />
            <h2 className="text-xl font-bold text-[#101D3A]">For Tenants</h2>
          </div>
          <ol className="space-y-4 text-sm text-slate-600">
            <li><span className="font-mono font-semibold text-[#101D3A] mr-2">01.</span>Sign in using your +91 mobile number and select the Tenant role.</li>
            <li><span className="font-mono font-semibold text-[#101D3A] mr-2">02.</span>Review your linked property, room number, landlord contact, and deposit.</li>
            <li><span className="font-mono font-semibold text-[#101D3A] mr-2">03.</span>View current month rent status and initiate payment when Cashfree is configured.</li>
            <li><span className="font-mono font-semibold text-[#101D3A] mr-2">04.</span>Download digital rent receipts and raise maintenance requests with live status.</li>
          </ol>
        </div>
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={() => onOpenAuth('register')}
          className="px-6 py-3 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg"
        >
          Get Started with ORENZO
        </button>
      </div>
    </div>
  );
}

function ContactPage({
  onCreateTicket,
  onNotify,
}: {
  onCreateTicket: (ticket: SupportTicket) => void;
  onNotify: (tone: 'success' | 'error' | 'info', text: string) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return setError('Please enter a valid email address.');
    if (subject.trim().length < 3) return setError('Please enter a subject.');
    if (message.trim().length < 10) return setError('Please provide at least 10 characters in your message.');

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit inquiry.');
      } else {
        const ref = data.ticketRef || `TKT-${Date.now().toString().slice(-6)}`;
        onCreateTicket({
          id: createId('tkt'),
          ticketRef: ref,
          userName: name.trim(),
          email: email.trim(),
          role: 'visitor',
          subject: subject.trim(),
          message: message.trim(),
          status: 'open',
          createdAt: new Date().toISOString(),
        });
        setSubmittedRef(ref);
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
        onNotify('success', `Support inquiry logged with reference ${ref}.`);
      }
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-sm font-medium text-[#087E8B]">Contact Us</p>
          <h1 className="text-3xl font-bold tracking-tight text-[#101D3A]">
            Reach the ORENZO support desk
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Have a question about managing PG beds, onboarding properties, or connecting payment
            integrations? Send us a message using the validated form.
          </p>
          <div className="pt-4 space-y-3 text-sm text-[#18243A] border-t border-slate-200">
            <div className="flex items-start gap-3">
              <Mail className="h-4 w-4 text-[#087E8B] mt-1 shrink-0" />
              <div>
                <p className="font-medium">Support Email</p>
                <p className="text-slate-600">[support@your-domain.in — Placeholder]</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageSquare className="h-4 w-4 text-[#087E8B] mt-1 shrink-0" />
              <div>
                <p className="font-medium">Registered Address</p>
                <p className="text-slate-600">[Insert office address before public launch]</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8">
            {submittedRef ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="h-10 w-10 text-[#15803D] mx-auto" />
                <h2 className="text-xl font-bold text-[#101D3A]">Inquiry Recorded</h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Reference <span className="font-mono font-semibold text-[#101D3A]">{submittedRef}</span> has been saved to the Support Tickets queue. Connect email/Supabase in production to send live replies.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="px-5 py-2 text-sm font-semibold text-[#087E8B] border border-[#087E8B] rounded-lg hover:bg-[#087E8B]/5"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#087E8B]/30 focus:border-[#087E8B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#087E8B]/30 focus:border-[#087E8B]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="c-subject" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Subject
                  </label>
                  <input
                    id="c-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Property onboarding, rent payments, PG setup..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#087E8B]/30 focus:border-[#087E8B]"
                  />
                </div>
                <div>
                  <label htmlFor="c-message" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="c-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe how we can help..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#087E8B]/30 focus:border-[#087E8B]"
                  />
                </div>
                {error && <p className="text-xs font-medium text-[#B91C1C]">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] disabled:opacity-60 rounded-lg transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FaqPage({ onNavigate }: { onNavigate: (page: PublicPage) => void }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-10 animate-fade-in">
      <div className="space-y-3">
        <p className="text-sm font-medium text-[#087E8B]">Frequently Asked Questions</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#101D3A]">
          Clear answers on accounts, payments, and privacy
        </h1>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-200">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left hover:bg-[#F5F8FC]/60 transition-colors"
              >
                <span className="text-sm sm:text-base font-semibold text-[#101D3A]">{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 shrink-0 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">{item.a}</div>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-center text-sm text-slate-600">
        Still have questions?{' '}
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="font-semibold text-[#087E8B] hover:underline"
        >
          Contact Support
        </button>
      </div>
    </div>
  );
}

function LegalPage({
  title,
  type,
}: {
  title: string;
  type: 'privacy' | 'terms' | 'refund';
}) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-8 animate-fade-in">
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <div className="flex items-center gap-2 text-xs font-medium text-[#087E8B]">
          <ShieldCheck className="h-4 w-4" />
          <span>Template Draft — Legal Review Required</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-[#101D3A]">{title}</h1>
        <p className="text-xs text-slate-500">
          Last updated: [Insert Launch Date] · Entity: [Insert Legal Entity Name Placeholder]
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 space-y-6 text-sm text-slate-600 leading-relaxed">
        {type === 'privacy' && (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-[#101D3A]">1. Data Collection & Purpose</h2>
              <p>ORENZO collects only the information required to operate rental records, tenant-landlord links, digital receipts, maintenance requests, and support tickets. [Insert finalised DPO & DPDP Act compliance notice before production launch.]</p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-[#101D3A]">2. Access Isolation</h2>
              <p>Database Row Level Security ensures landlords access only their own properties and tenant records, while tenants access only their linked accommodation and personal records. Passwords and OTP codes are never stored in plain text.</p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-[#101D3A]">3. Grievance Contact</h2>
              <p>Email: [grievance@your-domain.in — Placeholder] · Address: [Insert Registered Office Address Placeholder].</p>
            </section>
          </>
        )}
        {type === 'terms' && (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-[#101D3A]">1. Role of ORENZO</h2>
              <p>ORENZO provides software tools to organise rental properties, PG beds, agreements, rent schedules, receipts, and maintenance requests. [Have qualified Indian legal counsel review these terms prior to public release.]</p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-[#101D3A]">2. Payment Verification</h2>
              <p>Rent is recorded as paid only after verified server-side confirmation from the configured payment gateway (e.g., Cashfree). Screenshots or unverified browser clicks are not treated as proof of payment.</p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-[#101D3A]">3. Governing Law</h2>
              <p>Jurisdiction: [Insert City / State Courts Placeholder], India.</p>
            </section>
          </>
        )}
        {type === 'refund' && (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-[#101D3A]">1. Rent Payments & Settlements</h2>
              <p>Monthly rent payments are direct obligations between tenant and landlord under their rental agreement. Once settled to the landlord, any refund or deposit adjustment must be resolved directly between both parties or as specified in the agreement.</p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold text-[#101D3A]">2. Failed / Duplicate Transactions</h2>
              <p>If a payment is debited during a failed or duplicate attempt, reversal timelines follow the payment gateway and banking network rules ([Insert typical 5–7 business day placeholder once confirmed with Cashfree]).</p>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

function SupportPage({
  onNavigate,
  onCreateTicket,
  onNotify,
}: {
  onNavigate: (page: PublicPage) => void;
  onCreateTicket: (ticket: SupportTicket) => void;
  onNotify: (tone: 'success' | 'error' | 'info', text: string) => void;
}) {
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 lg:pt-20 space-y-6">
        <p className="text-sm font-medium text-[#087E8B]">Help & Support</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#101D3A]">
          Support resources for landlords, PG owners, and tenants
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <button
            type="button"
            onClick={() => onNavigate('faq')}
            className="text-left bg-white rounded-xl border border-slate-200/80 p-6 hover:border-[#087E8B]/40 transition-colors space-y-2"
          >
            <FileText className="h-5 w-5 text-[#087E8B]" />
            <h2 className="text-base font-semibold text-[#101D3A]">FAQ Library</h2>
            <p className="text-sm text-slate-600">Common questions on payments, accounts, privacy, and PGs.</p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="text-left bg-white rounded-xl border border-slate-200/80 p-6 hover:border-[#087E8B]/40 transition-colors space-y-2"
          >
            <Building2 className="h-5 w-5 text-[#087E8B]" />
            <h2 className="text-base font-semibold text-[#101D3A]">Onboarding Steps</h2>
            <p className="text-sm text-slate-600">Quick walkthrough for landlords and tenants getting started.</p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className="text-left bg-white rounded-xl border border-slate-200/80 p-6 hover:border-[#087E8B]/40 transition-colors space-y-2"
          >
            <ShieldCheck className="h-5 w-5 text-[#087E8B]" />
            <h2 className="text-base font-semibold text-[#101D3A]">Policies & Security</h2>
            <p className="text-sm text-slate-600">Draft privacy, terms, and refund policy templates.</p>
          </button>
        </div>
      </div>
      <ContactPage onCreateTicket={onCreateTicket} onNotify={onNotify} />
    </div>
  );
}
