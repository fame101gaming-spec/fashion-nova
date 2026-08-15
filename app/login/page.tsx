'use client';

import React, { useState } from 'react';
import { loginAction } from '@/lib/actions/auth';
import { LogIn, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    const result = await loginAction(formData);
    if (result?.error) {
      setError(result.error);
      toast.error(result.error);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      {/* Left Side: Visual/Branding */}
      <div className="hidden md:flex md:w-1/2 bg-zinc-100 relative items-center justify-center p-12">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
            alt="Fashion Branding" 
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-black/10" />
        </div>
        <div className="relative z-10 text-white text-center">
          <h2 className="text-6xl font-black uppercase tracking-tighter mb-4 shadow-sm">FASHION NOVA</h2>
          <p className="text-xl font-medium tracking-wide uppercase opacity-90">Your Style, Transformed.</p>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-10 md:hidden">
            <h1 className="text-3xl font-black uppercase tracking-tighter">Fashion Nova</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Welcome Back</h2>
            <p className="text-zinc-500 font-medium">Enter your details to access your account</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm font-bold uppercase tracking-wide">
              {error}
            </div>
          )}

          <form action={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Phone Number or Username</label>
              <input 
                name="phone" 
                type="text" 
                required 
                className="w-full border-b-2 border-zinc-200 p-3 text-black focus:outline-none focus:border-black transition-colors bg-transparent placeholder:text-zinc-300"
                placeholder="+1 (555) 000-0000 or username"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Password</label>
              <input 
                name="password" 
                type="password" 
                required 
                className="w-full border-b-2 border-zinc-200 p-3 text-black focus:outline-none focus:border-black transition-colors bg-transparent placeholder:text-zinc-300"
                placeholder="********"
              />
            </div>

            <div className="pt-4">
              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-black text-white p-5 font-black uppercase tracking-widest hover:bg-zinc-800 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isLoading ? 'Authenticating...' : (
                  <>
                    <LogIn size={20} />
                    Sign In
                  </>
                )}
              </button>
            </div>
          </form>

          <a
            href="/open-live-support-password"
            className="mt-6 w-full cursor-pointer border-2 border-zinc-200 bg-white text-black p-4 font-black uppercase tracking-widest hover:bg-zinc-50 transition-all flex items-center justify-center gap-2"
          >
            <MessageCircle size={20} />
            Forgot password — open live chat
          </a>
            <p className="text-xs text-zinc-500 mt-2 text-center leading-relaxed">
              No login required. A support agent can verify you and reset your password.{' '}
              <Link href="/contact" className="text-black font-bold underline underline-offset-2 hover:text-zinc-700">
                Contact
              </Link>
              {' · '}
              <Link href="/forgot-password" className="text-black font-bold underline underline-offset-2 hover:text-zinc-700">
                More info
              </Link>
            </p>

          <div className="text-center mt-8 space-y-4">

            <Link href="/register" className="block text-sm font-bold uppercase tracking-wider text-zinc-400 hover:text-black transition-colors">
              New to Fashion Nova? Create an account
            </Link>
            <Link href="/" className="block text-sm font-bold uppercase tracking-wider text-zinc-400 hover:text-black transition-colors">
              ← Back to Shop
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
