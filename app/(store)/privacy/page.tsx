import React from 'react';

const policies = [
  {
    title: "1. Information We Collect",
    content: "We collect information you provide directly to us, such as when you create or modify your account, request on-demand services, contact customer support, or otherwise communicate with us."
  },
  {
    title: "2. How We Use Information",
    content: "We may use the information we collect about you to provide, maintain, and improve our services, including to process transactions and send related information."
  },
  {
    title: "3. Sharing of Information",
    content: "We may share the information we collect about you as described in this Policy or as described at the time of collection or sharing."
  },
  {
    title: "4. Your Choices",
    content: "You may correct your account information at any time by logging into your online account. You may also opt out of receiving promotional messages from us."
  }
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white pt-32 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-black uppercase tracking-tighter mb-12">Privacy Policy</h1>
        <div className="space-y-12">
          {policies.map((p, i) => (
            <div key={i}>
              <h2 className="text-lg font-black uppercase tracking-tight mb-4">{p.title}</h2>
              <p className="text-zinc-500 text-sm leading-relaxed">{p.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
