'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Loader2, AtSign } from 'lucide-react';
import { toast } from 'sonner';
import { submitMemberPasswordResetRequest } from '@/lib/actions/memberForgotPasswordRequest';

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      <div className="hidden md:flex md:w-1/2 bg-zinc-100 relative items-center justify-center p-12">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
            alt="Fashion branding"
            fill
            className="object-cover opacity-80"
            sizes="50vw"
            priority
          />
          <div className="absolute inset-0 bg-black/10" />
        </div>
        <div className="relative z-10 text-white text-center">
          <h2 className="text-5xl font-black uppercase tracking-tighter mb-4 shadow-sm">Password help</h2>
          <p className="text-lg font-medium tracking-wide uppercase opacity-90">
            Request a reset — our team will verify and set a new login for you.
          </p>
        </div>
      </div>

      <div className="w-full md:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-8 md:hidden">
            <h1 className="text-2xl font-black uppercase tracking-tighter">Password help</h1>
          </div>

          <h2 className="text-2xl font-black tracking-tight mb-2">Forgot your password?</h2>
          <p className="text-zinc-500 text-sm leading-relaxed mb-6">
            Enter the <strong className="text-zinc-800">email</strong>, <strong className="text-zinc-800">username</strong>, or{' '}
            <strong className="text-zinc-800">phone number</strong> on your account (whichever you remember). We will notify
            our team. After they verify you, they can set a new login password and share it with you securely (for example
            via Live Chat).
          </p>

          {!submitted ? (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const id = String(fd.get('identifier') ?? '');
                startTransition(async () => {
                  const res = await submitMemberPasswordResetRequest(id);
                  if (res.success) {
                    setSubmitted(true);
                    toast.success('Request received.');
                  } else {
                    toast.error('error' in res ? res.error : 'Something went wrong.');
                  }
                });
              }}
            >
              <div>
                <label
                  htmlFor="identifier"
                  className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2"
                >
                  Email, username, or phone
                </label>
                <div className="relative">
                  <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    required
                    placeholder="you@example.com / your_username / phone"
                    className="w-full border-b-2 border-zinc-200 pl-11 pr-3 py-3 text-black focus:outline-none focus:border-black transition-colors bg-transparent placeholder:text-zinc-300"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isPending}
                className="w-full bg-black text-white p-4 font-black uppercase tracking-widest hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isPending ? <Loader2 size={20} className="animate-spin" /> : null}
                {isPending ? 'Submitting…' : 'Submit request'}
              </button>
            </form>
          ) : (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 space-y-3">
              <p className="text-zinc-800 font-bold text-sm">
                If we can match your account, our team will process your request soon.
              </p>
              <p className="text-zinc-500 text-xs leading-relaxed">
                You can also open{' '}
                <a href="/open-live-support-password" className="underline font-bold text-zinc-800">
                  Live support
                </a>{' '}
                to speed things up. Keep this page handy for your reference.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-black underline"
              >
                Submit another request
              </button>
            </div>
          )}

          <div className="mt-10 text-center space-y-3">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-500 hover:text-black"
            >
              <ArrowLeft size={16} />
              Back to sign in
            </Link>
            <Link
              href="/contact"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-black"
            >
              Contact page
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
