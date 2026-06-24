import React from 'react';

const cookies = [
  {
    title: "1. What are Cookies?",
    content: "Cookies are small text files that are stored on your device when you visit a website. They help us recognize your device and provide a better user experience."
  },
  {
    title: "2. How We Use Cookies",
    content: "We use cookies to understand how you use our site, to save your preferences, and to deliver personalized advertisements."
  },
  {
    title: "3. Managing Cookies",
    content: "You can manage or disable cookies through your browser settings. However, some parts of our site may not function properly if cookies are disabled."
  }
];

export default function CookiesPage() {
  return (
    <div className="min-h-screen bg-white pt-32 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-black uppercase tracking-tighter mb-12">Cookie Policy</h1>
        <div className="space-y-12">
          {cookies.map((c, i) => (
            <div key={i}>
              <h2 className="text-lg font-black uppercase tracking-tight mb-4">{c.title}</h2>
              <p className="text-zinc-500 text-sm leading-relaxed">{c.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
