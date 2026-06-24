'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { UserPlus, Circle } from 'lucide-react';
import { registerAction } from '@/lib/actions/auth';
import { toast } from 'sonner';

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  // Field states to match the double-check reference UX
  const [paymentPassword, setPaymentPassword] = useState('');
  const [rePaymentPassword, setRePaymentPassword] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [reLoginPassword, setReLoginPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!agreed) {
      toast.error('You must agree to the Terms & Conditions.');
      return;
    }
    if (paymentPassword !== rePaymentPassword) {
      setError('Redemption passwords do not match');
      return;
    }
    if (loginPassword !== reLoginPassword) {
      setError('Login passwords do not match');
      return;
    }

    setIsLoading(true);
    setError(null);
    const formData = new FormData(e.currentTarget);
    const result = await registerAction(formData);
    
    if (result?.error) {
      setError(result.error);
      toast.error(result.error);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row-reverse">
      {/* Visual Side */}
      <div className="hidden md:flex md:w-1/2 bg-zinc-100 relative items-center justify-center p-12">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.pexels.com/photos/1839904/pexels-photo-1839904.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
            alt="Join Fashion Nova"
            fill
            className="object-cover opacity-80"
            sizes="50vw"
            priority
          />
          <div className="absolute inset-0 bg-black/10" />
        </div>
        <div className="relative z-10 text-white text-center">
          <h2 className="text-6xl font-black uppercase tracking-tighter mb-4 shadow-sm">JOIN THE FAM</h2>
          <p className="text-xl font-medium tracking-wide uppercase opacity-90">Exclusive drops await.</p>
        </div>
      </div>

      {/* Form Side */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-10 md:hidden">
            <h1 className="text-3xl font-black uppercase tracking-tighter">Fashion Nova</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Create Account</h2>
            <p className="text-zinc-500 font-medium">Join us for the ultimate shopping experience</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm font-bold uppercase tracking-wide">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Username</label>
                <input 
                  name="username" 
                  type="text" 
                  required 
                  className="w-full border-b-2 border-zinc-200 p-3 text-black focus:outline-none focus:border-black transition-colors bg-transparent placeholder:text-zinc-300"
                  placeholder="Username"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Phone</label>
                <input 
                  name="phone" 
                  type="tel" 
                  required 
                  className="w-full border-b-2 border-zinc-200 p-3 text-black focus:outline-none focus:border-black transition-colors bg-transparent placeholder:text-zinc-300"
                  placeholder="+1XXXXXXXXX"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Login Password</label>
                <input 
                  name="password" 
                  type="password" 
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full border-b-2 border-zinc-200 p-3 text-black focus:outline-none focus:border-black transition-colors bg-transparent placeholder:text-zinc-300"
                  placeholder="********"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Re-enter Login</label>
                <input 
                  type="password" 
                  required
                  value={reLoginPassword}
                  onChange={(e) => setReLoginPassword(e.target.value)}
                  className="w-full border-b-2 border-zinc-200 p-3 text-black focus:outline-none focus:border-black transition-colors bg-transparent placeholder:text-zinc-300"
                  placeholder="********"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Redemption Pwd (6-digit)</label>
                <input 
                  name="paymentPassword" 
                  type="password" 
                  required 
                  maxLength={6}
                  value={paymentPassword}
                  onChange={(e) => setPaymentPassword(e.target.value)}
                  className="w-full border-b-2 border-zinc-200 p-3 text-black focus:outline-none focus:border-black transition-colors bg-transparent placeholder:text-zinc-300"
                  placeholder="XXXXXX"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Re-enter Redemption</label>
                <input 
                  type="password" 
                  required
                  maxLength={6}
                  value={rePaymentPassword}
                  onChange={(e) => setRePaymentPassword(e.target.value)}
                  className="w-full border-b-2 border-zinc-200 p-3 text-black focus:outline-none focus:border-black transition-colors bg-transparent placeholder:text-zinc-300"
                  placeholder="XXXXXX"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Invitation Code <span className="text-red-500">*</span></label>
              <input 
                name="invitationCode" 
                type="text" 
                required
                className="w-full border-b-2 border-zinc-200 p-3 text-black focus:outline-none focus:border-black transition-colors bg-transparent placeholder:text-zinc-300"
                placeholder="Enter Invitation or Referral Code"
              />
              
            </div>

            <div className="flex items-center gap-3 pt-2">
               <button 
                 type="button"
                 onClick={() => setAgreed(!agreed)}
                 className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${agreed ? 'bg-black border-black' : 'border-zinc-300 text-transparent'}`}
               >
                 {agreed && <Circle size={10} className="text-white fill-white" />}
               </button>
               <span className="text-zinc-500 text-xs font-medium">
                  I agree to the <span className="text-black font-bold">Terms & Conditions</span>.
               </span>
            </div>

            <div className="pt-4">
              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-black text-white p-5 font-black uppercase tracking-widest hover:bg-zinc-800 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isLoading ? 'Creating Account...' : (
                  <>
                    <UserPlus size={20} />
                    Register Now
                  </>
                )}
              </button>
            </div>

            <div className="text-center mt-8 space-y-4">
              <Link href="/login" className="block text-sm font-bold uppercase tracking-wider text-zinc-400 hover:text-black transition-colors">
                Already have an account? Sign In
              </Link>
              <Link href="/" className="block text-sm font-bold uppercase tracking-wider text-zinc-400 hover:text-black transition-colors">
                ← Back to Shop
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
