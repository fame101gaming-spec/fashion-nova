import React from 'react';
import { Shield, Zap, Scale, FileText } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

const principles = [
  {
    title: "Admin Supremacy",
    description: "Manual override for every system variable, ensuring absolute control over evaluations and balances.",
    icon: Shield,
    color: "text-emerald-400"
  },
  {
    title: "Dynamic Evaluation",
    description: "Real-time impact fetching. Earnings and deductions are processed instantly based on current states.",
    icon: Zap,
    color: "text-indigo-400"
  },
  {
    title: "Fair Governance",
    description: "Manual activation fees and balance adjustments governed by strict transparent protocols.",
    icon: Scale,
    color: "text-amber-400"
  },
  {
    title: "Audit Transparency",
    description: "Every action, from admin overrides to user evaluations, is logged with detailed audit trails.",
    icon: FileText,
    color: "text-blue-400"
  }
];

export const FeatureGrid = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-4 py-20 max-w-7xl mx-auto">
      {principles.map((p, i) => (
        <GlassCard key={p.title} delay={i * 100}>
          <div className={`p-3 rounded-xl bg-white/5 w-fit mb-4 ${p.color}`}>
            <p.icon size={24} />
          </div>
          <h3 className="text-xl font-bold mb-2 text-white">{p.title}</h3>
          <p className="text-zinc-400 text-sm leading-relaxed">
            {p.description}
          </p>
        </GlassCard>
      ))}
    </div>
  );
};
