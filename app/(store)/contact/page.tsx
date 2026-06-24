import React from 'react';
import { Mail, Phone, MapPin, MessageSquare } from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white pt-32 pb-20 px-6">
      <div className="max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row gap-20">
          
          <div className="flex-1">
            <h1 className="text-6xl font-black uppercase tracking-tighter mb-8 leading-none">Get in <br /> Touch</h1>
            <p className="text-zinc-500 text-lg leading-relaxed mb-12 max-w-md">
              Have a question about an order or just want to say hi? Our team is always here to help.
            </p>
          </div>

          <div className="flex-1 bg-zinc-50 p-8 md:p-16">
            <h3 className="text-2xl font-black uppercase tracking-tight mb-8">Send a Message</h3>
            <form className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Your Name</label>
                  <input type="text" className="w-full bg-transparent border-b border-zinc-200 py-3 text-sm focus:outline-none focus:border-black transition-colors" placeholder="Full Name" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Email Address</label>
                  <input type="email" className="w-full bg-transparent border-b border-zinc-200 py-3 text-sm focus:outline-none focus:border-black transition-colors" placeholder="email@example.com" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Subject</label>
                <input type="text" className="w-full bg-transparent border-b border-zinc-200 py-3 text-sm focus:outline-none focus:border-black transition-colors" placeholder="Subject" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Message</label>
                <textarea rows={4} className="w-full bg-transparent border-b border-zinc-200 py-3 text-sm focus:outline-none focus:border-black transition-colors resize-none" placeholder="Your message here..."></textarea>
              </div>
              <button type="submit" className="w-full bg-black text-white py-5 font-black uppercase tracking-widest text-sm hover:bg-zinc-800 transition-all flex items-center justify-center gap-3">
                <MessageSquare size={18} /> Send Message
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
