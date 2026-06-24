import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Award, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

/** Official certificate scan (stored in /public) */
const CERTIFICATE_IMAGE = '/WhatsApp Image 2026-04-15 at 1.39.49 AM.jpeg';

export default function CertificatePage() {
  return (
    <div className="min-h-screen bg-zinc-100">
      <div className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-800 text-white py-16 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6">
            <Award size={32} className="text-zinc-300" />
          </div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-zinc-400 mb-3">Business partnership certificate</p>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">Fashion Nova</h1>
          <p className="text-zinc-400 text-sm">Company number: 2859813</p>
          <p className="text-zinc-500 text-sm mt-1">2801 East 46th Street, Vernon, California 90058</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-6 pb-20">
        <figure className="bg-white border-2 border-zinc-200 rounded-2xl shadow-xl p-4 sm:p-6 mb-8">
          <div className="relative w-full overflow-hidden rounded-xl bg-zinc-50">
            <Image
              src={CERTIFICATE_IMAGE}
              alt="Fashion Nova business partnership certificate — official document"
              width={1055}
              height={1491}
              className="w-full h-auto object-contain"
              sizes="(max-width: 896px) 100vw, 896px"
              priority
            />
          </div>
          <figcaption className="mt-4 text-center text-xs text-zinc-500 font-medium uppercase tracking-widest">
            Official certificate
          </figcaption>
        </figure>

        <article className="bg-white border-2 border-zinc-200 rounded-2xl shadow-lg p-8 md:p-12 text-zinc-800">
          <header className="border-b border-zinc-200 pb-6 mb-8 text-center">
            <h2 className="text-lg md:text-xl font-black uppercase tracking-wide text-zinc-900">
              Exclusive sales rights — USA &amp; Canada
            </h2>
            <p className="text-xs text-zinc-500 mt-3 uppercase tracking-widest font-bold">
              Valid December 19, 2022 — December 19, 2026
            </p>
          </header>

          <div className="space-y-5 text-sm md:text-base leading-relaxed text-zinc-700">
            <p>
              Based on careful review and decision by Fashion Nova headquarters, we are granting our company&apos;s exclusive
              sales rights in the United States of America and Canada. This includes all business activities related to the
              marketing and promotion of Fashion Nova products and services.
            </p>
            <p>
              This business partnership certificate certifies that your company is the sole authorized agent for the Fashion
              Nova brand in the aforementioned region. Your company assumes responsibility for maintaining the brand image,
              executing the marketing strategy formulated by headquarters, and ensuring that the quality of services provided
              meets the high standards set by headquarters and partner companies.
            </p>
            <p>
              This certification is valid from December 19, 2022 to December 19, 2026. Upon expiration of the validity
              period, this certification may be renewed only if both parties agree and the renewal conditions are met.
            </p>
          </div>

          <footer className="mt-12 pt-8 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-8 text-sm">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Owner</p>
              <p className="font-bold text-zinc-900">Richard Saghian</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">CFO</p>
              <p className="font-bold text-zinc-900">Ricky Chandnani</p>
            </div>
          </footer>

          <p className="mt-8 text-[11px] text-zinc-400 leading-relaxed">
            This page reproduces certificate wording for reference. Official documents and renewals are governed by agreements
            between the parties. For platform or evaluator questions, contact support.
          </p>
        </article>

        <div className="flex flex-wrap gap-4 justify-center mt-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-black text-white text-sm font-bold px-6 py-3 rounded-full hover:bg-zinc-800 transition-colors"
          >
            Back to shop <ArrowRight size={14} />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 border border-zinc-300 bg-white text-zinc-800 text-sm font-bold px-6 py-3 rounded-full hover:border-zinc-500 transition-colors"
          >
            Contact support
          </Link>
        </div>
      </div>
    </div>
  );
}
