import React from 'react';
import Link from 'next/link';

export function StoreFooter() {
  return (
    <footer className="bg-[#111] text-white pt-20 pb-10 border-t border-white/10 mt-20">
      <div className="max-w-[1600px] mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        
        {/* Brand */}
        <div>
          <h3 className="text-2xl font-black tracking-tighter uppercase mb-6">Fashion Nova</h3>
          <p className="text-zinc-400 text-sm leading-relaxed mb-6">
            The ultimate destination for premium fashion and streetwear. Redefining modern aesthetics with curated collections.
          </p>
          <div className="flex gap-4">
            {/* Social Icons Placeholder */}
            {['Instagram', 'Twitter', 'TikTok'].map(social => (
              <a key={social} href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-xs font-bold hover:bg-white hover:text-black transition-colors">
                {social[0]}
              </a>
            ))}
          </div>
        </div>

        {/* Shop */}
        <div>
          <h4 className="font-bold uppercase tracking-wider text-sm mb-6">Shop</h4>
          <ul className="space-y-4 text-zinc-400 text-sm">
            <li><Link href="/new" className="hover:text-white transition-colors">New Arrivals</Link></li>
            <li><Link href="/bestsellers" className="hover:text-white transition-colors">Bestsellers</Link></li>
            <li><Link href="/category/men" className="hover:text-white transition-colors">Menswear</Link></li>
            <li><Link href="/category/women" className="hover:text-white transition-colors">Womenswear</Link></li>
            <li><Link href="/sale" className="hover:text-white transition-colors">Sale</Link></li>
          </ul>
        </div>

        {/* Company */}
        <div>
          <h4 className="font-bold uppercase tracking-wider text-sm mb-6">Company</h4>
          <ul className="space-y-4 text-zinc-400 text-sm">
            <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link href="/certificate" className="hover:text-white transition-colors">Certificate</Link></li>
            <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link href="/dashboard" className="hover:text-white transition-colors flex items-center gap-2">Evaluator Login <span className="w-1.5 h-1.5 rounded-full bg-blue-500 block"></span></Link></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="font-bold uppercase tracking-wider text-sm mb-6">Newsletter</h4>
          <p className="text-zinc-400 text-sm mb-4">Subscribe for early access to drops and exclusive promotions.</p>
          <form className="flex">
            <input 
              type="email" 
              placeholder="Email address" 
              className="bg-transparent border-b border-white/20 px-0 py-2 w-full text-sm focus:outline-none focus:border-white transition-colors"
            />
            <button type="submit" className="font-bold uppercase text-xs tracking-wider shrink-0 ml-4 hover:opacity-70 transition-opacity">
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-zinc-500 font-medium">
        <p>© 2026 Fashion Nova. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/about" className="hover:text-white transition-colors">About Us</Link>
          <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
          <Link href="/certificate" className="hover:text-white transition-colors">Certificate</Link>
          <Link href="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link>
        </div>
      </div>
    </footer>
  );
}
