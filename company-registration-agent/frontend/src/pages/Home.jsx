import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2, Bot, FileText, CheckCircle2, ArrowRight,
  Shield, Zap, Users, ChevronDown, ChevronUp,
  ClipboardList, Upload, BarChart3, Mail, Phone,
  Star, TrendingUp, Lock
} from 'lucide-react'

// ─── Data ────────────────────────────────────────────────────────────────────

const steps = [
  {
    step: '01',
    title: 'Create Your Account',
    desc: 'Sign up in under a minute. Enter your basic details and get instant access to the registration platform.',
    icon: Users,
  },
  {
    step: '02',
    title: 'Tell Us About Your Business',
    desc: 'Fill in a guided onboarding form with your business idea, location, number of founders, and initial investment.',
    icon: Building2,
  },
  {
    step: '03',
    title: 'AI Analyses Your Requirements',
    desc: 'Our AI agent reviews your inputs, identifies suitable business structures, and explains the pros and cons of each.',
    icon: Bot,
  },
  {
    step: '04',
    title: 'Get Your Personalised Checklist',
    desc: 'Receive a document checklist tailored to your chosen structure — MCA, GST, PAN, and more with official source links.',
    icon: ClipboardList,
  },
  {
    step: '05',
    title: 'Upload & Validate Documents',
    desc: 'Upload required documents. The system automatically checks for missing fields, name mismatches, and date inconsistencies.',
    icon: Upload,
  },
  {
    step: '06',
    title: 'Track Your Progress',
    desc: 'Monitor your application through every stage — from document collection to expert review — in real time.',
    icon: BarChart3,
  },
]

const features = [
  {
    icon: Bot,
    title: 'Intelligent AI Agent',
    desc: 'Powered by Gemini AI with function calling. The agent understands your business context, asks smart follow-up questions, and retrieves verified registration rules.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: FileText,
    title: 'Document Generation',
    desc: 'Automatically generate draft MOAs, AOAs, partnership agreements, and information sheets using your verified data. Export as PDF or DOCX.',
    color: 'bg-purple-50 text-purple-600',
  },
  {
    icon: CheckCircle2,
    title: 'Document Validation',
    desc: 'Upload documents and get instant validation — the system flags missing fields, name mismatches, and inconsistent dates before expert review.',
    color: 'bg-green-50 text-green-600',
  },
  {
    icon: ClipboardList,
    title: 'Personalised Checklists',
    desc: 'Get a step-by-step registration checklist specific to your business structure, with direct links to MCA, Startup India, and GST portals.',
    color: 'bg-yellow-50 text-yellow-600',
  },
  {
    icon: Shield,
    title: 'Expert Review Workflow',
    desc: 'Authorized legal professionals can review your documents, request changes, and approve the application before final submission.',
    color: 'bg-red-50 text-red-600',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Tracking',
    desc: 'A visual progress tracker shows exactly where your application stands across 12 workflow stages, with timestamps for every change.',
    color: 'bg-teal-50 text-teal-600',
  },
]

const structures = [
  {
    name: 'Private Limited Company',
    code: 'Pvt Ltd',
    desc: 'Best for startups seeking investment. Separate legal entity, limited liability, up to 200 shareholders.',
    via: 'MCA SPICe+ Form',
    color: 'border-blue-500 bg-blue-50',
    badge: 'Most Popular',
  },
  {
    name: 'Limited Liability Partnership',
    code: 'LLP',
    desc: 'Ideal for professional services. Combines partnership flexibility with limited liability protection.',
    via: 'MCA FiLLiP Form',
    color: 'border-purple-500 bg-purple-50',
    badge: 'Low Compliance',
  },
  {
    name: 'One Person Company',
    code: 'OPC',
    desc: 'For solo entrepreneurs who want corporate status with limited liability and no co-founder needed.',
    via: 'MCA SPICe+ Form',
    color: 'border-green-500 bg-green-50',
    badge: 'Solo Founders',
  },
  {
    name: 'Partnership Firm',
    code: 'Partnership',
    desc: 'Simple to set up, governed by a partnership deed. Suits small businesses with 2–20 partners.',
    via: 'State Registrar',
    color: 'border-yellow-500 bg-yellow-50',
    badge: 'Simple Setup',
  },
]

const faqs = [
  {
    q: 'Does this platform officially register my company with the government?',
    a: 'No. This platform prepares and validates your registration documents and guides you through the process. Actual government submission must be done by an authorized professional. We clearly distinguish between internal workflow completion and official registration.',
  },
  {
    q: 'How accurate is the AI\'s registration advice?',
    a: 'The AI draws from a verified registration rules database sourced from MCA, Startup India, and GST portals. It always cites its sources and flags when professional verification is needed. The AI does not invent legal requirements.',
  },
  {
    q: 'Which business structures does the platform support?',
    a: 'Currently: Private Limited Company, LLP, One Person Company (OPC), Partnership Firm, and Sole Proprietorship. All are tailored to Indian registration workflows.',
  },
  {
    q: 'Is my data secure?',
    a: 'Yes. All data is encrypted in transit (HTTPS), passwords are hashed with bcrypt, and each user can only access their own data. Documents are stored securely and never shared.',
  },
  {
    q: 'Can I save my progress and return later?',
    a: 'Absolutely. Every step is saved to your account. You can close the browser and pick up exactly where you left off.',
  },
  {
    q: 'What documents can I generate?',
    a: 'The platform generates draft MOAs, AOAs, LLP agreements, founder information sheets, company incorporation sheets, and business declarations — all as editable PDF and DOCX files labelled as drafts for professional review.',
  },
]

// ─── Component ───────────────────────────────────────────────────────────────

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-6 py-4 text-left font-medium text-gray-800 hover:bg-gray-50 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span>{q}</span>
        {open ? <ChevronUp className="w-5 h-5 text-primary flex-shrink-0" /> : <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />}
      </button>
      {open && (
        <div className="px-6 pb-5 text-gray-600 text-sm leading-relaxed border-t border-gray-100 pt-3">
          {a}
        </div>
      )}
    </div>
  )
}

export default function Home() {
  return (
    <div className="bg-white">

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-[#1a3270] to-[#0f1f55] text-white">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #60a5fa 0%, transparent 60%), radial-gradient(circle at 80% 20%, #818cf8 0%, transparent 50%)' }}
        />
        <div className="relative page-container py-24 md:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm font-medium px-4 py-2 rounded-full mb-6">
              <Zap className="w-4 h-4 text-yellow-300" />
              AI-Powered for Indian Business Registration
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight mb-6">
              Register Your Company<br />
              <span className="text-blue-300">The Intelligent Way</span>
            </h1>

            <p className="text-lg md:text-xl text-blue-100 mb-8 max-w-2xl leading-relaxed">
              An AI agent that understands your business, recommends the right structure,
              generates your documents, validates them, and guides you through every step —
              from idea to ready-to-submit application.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white text-primary font-bold rounded-xl hover:bg-blue-50 transition-all shadow-lg"
              >
                Start for Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 border-2 border-white/40 text-white font-semibold rounded-xl hover:bg-white/10 transition-all"
              >
                See How It Works
              </a>
            </div>

            {/* Stats */}
            <div className="mt-14 grid grid-cols-3 gap-6 max-w-md">
              {[
                { label: 'Business Structures', value: '5+' },
                { label: 'Documents Generated', value: '10+' },
                { label: 'Workflow Stages', value: '12' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-3xl font-extrabold text-white">{value}</p>
                  <p className="text-xs text-blue-300 mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 bg-gray-50">
        <div className="page-container">
          <div className="text-center mb-14">
            <h2 className="section-heading">How It Works</h2>
            <p className="section-subheading">Six simple steps from idea to ready-to-submit application</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {steps.map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="card group hover:shadow-card-hover transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                    <Icon className="w-5 h-5 text-primary group-hover:text-white" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-primary/50 tracking-widest uppercase">Step {step}</span>
                    <h3 className="font-semibold text-gray-900 mt-0.5 mb-2">{title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────────── */}
      <section id="features" className="py-20 bg-white">
        <div className="page-container">
          <div className="text-center mb-14">
            <h2 className="section-heading">Everything You Need</h2>
            <p className="section-subheading">A complete registration workflow, powered by AI</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="card-hover">
                <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Business Structures ──────────────────────────────────────────── */}
      <section className="py-20 bg-gray-50">
        <div className="page-container">
          <div className="text-center mb-14">
            <h2 className="section-heading">Supported Business Structures</h2>
            <p className="section-subheading">The AI helps you identify the right fit for your business</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {structures.map(({ name, code, desc, via, color, badge }) => (
              <div key={code} className={`rounded-2xl border-2 p-5 ${color} hover:shadow-card-hover transition-shadow`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold text-gray-500 bg-white/60 px-2 py-1 rounded-md">{code}</span>
                  <span className="text-xs font-semibold text-gray-600 bg-white/80 px-2 py-1 rounded-full">{badge}</span>
                </div>
                <h3 className="font-bold text-gray-900 mb-2 text-sm">{name}</h3>
                <p className="text-xs text-gray-600 leading-relaxed mb-3">{desc}</p>
                <p className="text-xs text-gray-400 font-medium">via {via}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            All recommendations are based on verified MCA and official government sources.
            Final structure selection requires professional advice.
          </p>
        </div>
      </section>

      {/* ── AI Capabilities ──────────────────────────────────────────────── */}
      <section className="py-20 bg-gradient-to-br from-primary to-[#1a3270] text-white">
        <div className="page-container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4 leading-tight">
                An AI Agent, Not Just a Chatbot
              </h2>
              <p className="text-blue-100 mb-8 leading-relaxed">
                RegAI uses Gemini's function-calling capabilities to invoke real backend tools based on your conversation — it doesn't just answer questions.
              </p>
              <ul className="space-y-3">
                {[
                  'Analyses your business requirements using verified rules',
                  'Calls backend functions to retrieve live application data',
                  'Generates document checklists dynamically from your profile',
                  'Identifies missing information and asks follow-up questions',
                  'Cites official government sources for every recommendation',
                  'Maintains full conversation context across sessions',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-blue-100">
                    <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 bg-white text-primary font-bold rounded-xl hover:bg-blue-50 transition-all"
              >
                Try the AI Assistant
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Mock chat UI */}
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-white/20">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-sm font-medium">AI Registration Assistant</span>
              </div>
              {[
                { role: 'user',  text: 'I want to start a tech company with 2 founders in Chennai.' },
                { role: 'ai',    text: 'Got it! Based on 2 founders in Tamil Nadu for a tech business, I see two strong options: Private Limited Company and LLP. Can you tell me if you plan to raise external funding?' },
                { role: 'user',  text: 'Yes, we plan to raise seed funding in 6 months.' },
                { role: 'ai',    text: 'In that case, a Private Limited Company is strongly recommended. It supports external equity investment and is preferred by Indian VCs. I\'ve generated your document checklist based on MCA SPICe+ requirements.' },
              ].map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-xl px-4 py-2.5 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-gray-800'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust signals ────────────────────────────────────────────────── */}
      <section className="py-14 bg-white border-t border-gray-100">
        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: Lock,    title: 'Secure & Private',   desc: 'JWT auth, bcrypt, encrypted storage' },
              { icon: Shield,  title: 'Verified Sources',   desc: 'MCA, Startup India, GST Portal'       },
              { icon: Zap,     title: 'Fast & Accurate',    desc: 'AI analysis in seconds'               },
              { icon: Users,   title: 'Expert Review',      desc: 'Human professional oversight'         },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <section id="faq" className="py-20 bg-gray-50">
        <div className="page-container">
          <div className="text-center mb-12">
            <h2 className="section-heading">Frequently Asked Questions</h2>
            <p className="section-subheading">Answers to common questions about RegAI</p>
          </div>

          <div className="max-w-3xl mx-auto space-y-3">
            {faqs.map((faq) => (
              <FaqItem key={faq.q} {...faq} />
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      <section className="py-20 bg-primary text-white">
        <div className="page-container text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
            Ready to Register Your Business?
          </h2>
          <p className="text-blue-200 mb-8 max-w-xl mx-auto">
            Start for free. No credit card required. Get your personalised registration
            checklist in minutes.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-10 py-4 bg-white text-primary font-bold rounded-xl hover:bg-blue-50 transition-all shadow-lg text-lg"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="page-container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="w-6 h-6 text-blue-400" />
                <span className="font-bold text-white text-lg">RegAI</span>
              </div>
              <p className="text-sm leading-relaxed max-w-sm">
                An AI-powered platform that simplifies Indian company registration through intelligent guidance, automated document generation, and expert review workflows.
              </p>
              <p className="text-xs mt-4 text-gray-600">
                Disclaimer: This platform assists with document preparation only. It does not constitute legal advice and cannot officially register your company with any government authority.
              </p>
            </div>

            <div>
              <p className="text-white font-semibold mb-3 text-sm">Platform</p>
              <ul className="space-y-2 text-sm">
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#features"     className="hover:text-white transition-colors">Features</a></li>
                <li><Link to="/register"    className="hover:text-white transition-colors">Get Started</Link></li>
                <li><Link to="/login"       className="hover:text-white transition-colors">Log In</Link></li>
              </ul>
            </div>

            <div>
              <p className="text-white font-semibold mb-3 text-sm">Official Sources</p>
              <ul className="space-y-2 text-sm">
                <li><a href="https://www.mca.gov.in"             target="_blank" rel="noreferrer" className="hover:text-white transition-colors">MCA Portal</a></li>
                <li><a href="https://www.startupindia.gov.in"    target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Startup India</a></li>
                <li><a href="https://www.gst.gov.in"             target="_blank" rel="noreferrer" className="hover:text-white transition-colors">GST Portal</a></li>
                <li><a href="https://incometaxindiaefiling.gov.in" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Income Tax Portal</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
            <p className="text-xs">© 2024 RegAI. Built for the Forward Deployed Engineer demonstration.</p>
            <p className="text-xs">MERN Stack · Gemini AI · MongoDB Atlas</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
