import React from 'react';
import Link from 'next/link';
import { Target, Users, TrendingUp, Globe, ShieldCheck, Star, ArrowRight, Award } from 'lucide-react';

export const dynamic = 'force-dynamic';

const stats = [
  { value: '50K+', label: 'Active Evaluators' },
  { value: '$2M+', label: 'Commissions Paid' },
  { value: '120+', label: 'Countries Served' },
  { value: '99.8%', label: 'Payout Success Rate' },
];

const values = [
  {
    icon: ShieldCheck,
    title: 'Trust & Transparency',
    description:
      'Every transaction, every commission, and every evaluation is recorded with full transparency. Our evaluators always know exactly what they are earning and why.',
  },
  {
    icon: Globe,
    title: 'Global Reach',
    description:
      'Fashion Nova operates across more than 120 countries, connecting international brands with evaluators who understand their local markets.',
  },
  {
    icon: TrendingUp,
    title: 'Real Opportunity',
    description:
      'We believe in creating genuine income opportunities. Our commission model is structured to reward consistency, honesty, and performance.',
  },
  {
    icon: Users,
    title: 'Community First',
    description:
      'Our evaluator community is the backbone of the Platform. We invest in tools, support, and features that make the evaluation experience smooth and rewarding.',
  },
];

const milestones = [
  { year: '2020', title: 'Platform Founded', desc: 'Fashion Nova launched with a mission to bridge global fashion brands with authentic product evaluators.' },
  { year: '2021', title: 'First 10,000 Evaluators', desc: 'Reached a milestone of 10,000 active evaluators across Asia, Middle East, and Europe.' },
  { year: '2022', title: 'Commission System Upgraded', desc: 'Introduced tiered membership levels and a premium evaluation model with enhanced earning potential.' },
  { year: '2023', title: 'Live Chat Support Launched', desc: 'Rolled out real-time support through our in-platform Live Chat for all registered evaluators.' },
  { year: '2024', title: 'Global Expansion', desc: 'Expanded operations to over 120 countries with multi-currency commission payouts.' },
  { year: '2025', title: 'Smart Order Queue System', desc: 'Launched the admin-configurable Order Queue System, giving evaluators a more structured daily workflow.' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* Hero */}
      <div className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-800 text-white py-24 px-6 overflow-hidden relative">
        <div className="absolute inset-0 opacity-5 bg-[radial-gradient(ellipse_at_top_right,_#ffffff_0%,_transparent_60%)]" />
        <div className="max-w-5xl mx-auto relative">
          <div className="flex items-center gap-3 mb-8">
            <span className="text-xs font-semibold tracking-widest uppercase text-zinc-400 border border-zinc-700 px-3 py-1 rounded-full">About Fashion Nova</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-6 leading-[0.95]">
            Redefining How<br />
            <span className="text-zinc-400">Fashion Gets Evaluated.</span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl leading-relaxed">
            Fashion Nova is a global product evaluation platform that empowers individuals to earn real commissions by reviewing and assessing premium fashion products — all from the comfort of their own device.
          </p>
          <div className="mt-10">
            <Link href="/register" className="inline-flex items-center gap-2 bg-white text-black font-bold text-sm px-6 py-3 rounded-full hover:bg-zinc-100 transition-colors">
              Join as Evaluator <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="border-b border-zinc-100">
        <div className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-4xl font-black text-zinc-900 mb-1">{s.value}</p>
              <p className="text-sm text-zinc-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Mission */}
      <div className="max-w-5xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <Target size={18} className="text-zinc-500" />
              <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Our Mission</span>
            </div>
            <h2 className="text-4xl font-black text-zinc-900 mb-6 leading-tight">
              Creating Real Income Through Honest Evaluation
            </h2>
            <p className="text-zinc-600 text-sm leading-relaxed mb-4">
              Fashion Nova was founded on a simple belief: that everyday people deserve access to transparent, fair income opportunities in the digital economy. We connect global fashion brands — who need authentic product data and consumer insights — with a community of evaluators who provide exactly that.
            </p>
            <p className="text-zinc-600 text-sm leading-relaxed mb-4">
              Unlike traditional mystery shopping or survey platforms, Fashion Nova is built around a structured commission model. Evaluators complete daily tasks assigned through our smart order system, and commissions are credited directly to their account upon task completion.
            </p>
            <p className="text-zinc-600 text-sm leading-relaxed">
              Our platform is designed to be simple to use, transparent in its earnings, and reliable in its payouts — so evaluators can focus on what matters: doing the work and growing their income.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {values.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="bg-zinc-50 border border-zinc-100 rounded-2xl p-5 hover:border-zinc-300 transition-colors">
                  <div className="w-9 h-9 bg-white border border-zinc-200 rounded-xl flex items-center justify-center mb-4">
                    <Icon size={16} className="text-zinc-700" />
                  </div>
                  <h3 className="text-sm font-bold text-zinc-900 mb-2">{v.title}</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">{v.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-zinc-50 border-y border-zinc-100 py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">How It Works</span>
            <h2 className="text-3xl font-black text-zinc-900 mt-3">Three Steps to Start Earning</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Register with Invitation Code',
                desc: 'Create your account using a valid invitation code from an existing member. Your referral bonus is credited automatically upon registration.',
              },
              {
                step: '02',
                title: 'Complete Daily Evaluations',
                desc: 'Access your daily evaluation tasks from the dashboard. Review each assigned product and submit your evaluation to earn the listed commission.',
              },
              {
                step: '03',
                title: 'Withdraw Your Earnings',
                desc: 'Once your balance meets the withdrawal threshold, submit a request. Approved withdrawals are processed by our admin team within the stated timeframe.',
              },
            ].map((item) => (
              <div key={item.step} className="bg-white border border-zinc-200 rounded-2xl p-7 relative overflow-hidden group hover:border-zinc-400 transition-all hover:shadow-sm">
                <span className="absolute top-5 right-6 text-6xl font-black text-zinc-100 select-none group-hover:text-zinc-200 transition-colors">
                  {item.step}
                </span>
                <h3 className="text-base font-bold text-zinc-900 mb-3 relative">{item.title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed relative">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Our Journey</span>
          <h2 className="text-3xl font-black text-zinc-900 mt-3">Milestones That Define Us</h2>
        </div>
        <div className="relative">
          <div className="absolute left-[19px] top-0 bottom-0 w-px bg-zinc-200 md:left-1/2" />
          <div className="space-y-10">
            {milestones.map((m, i) => (
              <div key={m.year} className={`relative flex gap-6 md:gap-0 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                <div className="flex-1 md:w-1/2 pl-10 md:pl-0 md:pr-12 md:text-right">
                  {i % 2 === 0 && (
                    <div className="bg-white border border-zinc-200 rounded-2xl p-5 hover:border-zinc-300 transition-colors md:ml-auto">
                      <span className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-2 block">{m.year}</span>
                      <h3 className="text-base font-bold text-zinc-900 mb-2">{m.title}</h3>
                      <p className="text-sm text-zinc-500 leading-relaxed">{m.desc}</p>
                    </div>
                  )}
                </div>
                <div className="absolute left-0 top-4 md:static md:flex-none md:w-10 flex items-start md:items-start justify-center pt-1">
                  <div className="w-10 h-10 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[10px] font-black shrink-0">
                    {m.year.slice(2)}
                  </div>
                </div>
                <div className="hidden md:flex flex-1 md:w-1/2 md:pl-12">
                  {i % 2 !== 0 && (
                    <div className="bg-white border border-zinc-200 rounded-2xl p-5 hover:border-zinc-300 transition-colors">
                      <span className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-2 block">{m.year}</span>
                      <h3 className="text-base font-bold text-zinc-900 mb-2">{m.title}</h3>
                      <p className="text-sm text-zinc-500 leading-relaxed">{m.desc}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Why Trust Us */}
      <div className="bg-zinc-950 text-white py-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <Award size={32} className="mx-auto mb-6 text-zinc-400" />
          <h2 className="text-4xl font-black mb-4">Why Evaluators Trust Fashion Nova</h2>
          <p className="text-zinc-400 max-w-2xl mx-auto text-sm leading-relaxed mb-12">
            We have paid out over $2 million in commissions to evaluators around the world. Our commitment to timely payouts, transparent operations, and responsive support has made us one of the most trusted evaluation platforms globally.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              { icon: Star, label: 'Verified Commission System', desc: 'All earnings are recorded and verifiable in your transaction history.' },
              { icon: ShieldCheck, label: 'Secure Withdrawals', desc: 'Multi-step verification for all withdrawal requests ensures your funds are safe.' },
              { icon: Users, label: '24/7 Live Chat Support', desc: 'Our support team is available through in-app Live Chat to resolve issues quickly.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="bg-white/5 border border-white/10 rounded-2xl p-6 text-left hover:bg-white/8 transition-colors">
                  <Icon size={20} className="text-zinc-400 mb-4" />
                  <h3 className="text-sm font-bold mb-2">{item.label}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/register" className="bg-white text-black font-bold text-sm px-6 py-3 rounded-full hover:bg-zinc-100 transition-colors inline-flex items-center gap-2">
              Join Now <ArrowRight size={14} />
            </Link>
            <Link href="/contact" className="border border-white/20 text-white font-bold text-sm px-6 py-3 rounded-full hover:border-white/50 transition-colors">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
