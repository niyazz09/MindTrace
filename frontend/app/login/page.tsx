'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { Logo } from '@/components/ui/logo';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/states';
import { PageContainer } from '@/components/ui/layouts';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    // Show session expired notification if redirected here on 401
    if (searchParams.get('expired') === 'true') {
      setSessionExpired(true);
    }
    
    // Redirect if already authenticated
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');
    setSessionExpired(false);

    try {
      await login(email.trim(), password);
      router.push('/dashboard');
    } catch (err: any) {
      console.error('Login error:', err);
      setErrorMsg(err.detail || err.message || 'Failed to authenticate. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const ease = [0.16, 1, 0.3, 1];

  return (
    <PageContainer className="justify-center items-center px-5 py-10">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8 flex flex-col items-center">
          <Logo showText={false} />
          <h2 className="text-2xl font-bold tracking-tight text-[#FAFAFA] mt-4">Welcome back</h2>
          <p className="text-xs text-[#A1A1AA] mt-1.5">Sign in to your private emotional reflection space</p>
        </div>

        <Card className="space-y-6">
          {sessionExpired && (
            <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl text-xs flex gap-2.5 items-start leading-normal">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Your session has expired. Please sign in again.</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-[#FAFAFA] rounded-xl text-xs flex gap-2.5 items-start leading-normal">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="email"
              type="email"
              label="Email Address"
              required
              disabled={isLoading}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              id="password"
              type="password"
              label="Password"
              required
              disabled={isLoading}
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              labelAction={
                <Link
                  href="/forgot-password"
                  className="text-[11px] text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors duration-150"
                >
                  Forgot your password?
                </Link>
              }
            />

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 mt-2 bg-[#16C47F] hover:bg-[#12B070] text-[#000000] font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#16C47F] disabled:bg-[#16C47F]/40 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner className="w-3.5 h-3.5 text-black animate-spin" />
                  Authenticating...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-[#A1A1AA] mt-6">
          Don't have an account yet?{' '}
          <Link href="/register" className="font-semibold text-[#16C47F] hover:text-[#12B070] transition-colors">
            Sign up for free
          </Link>
        </p>
      </motion.div>
    </PageContainer>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#090909] text-[#FAFAFA] flex items-center justify-center">
        <LoadingSpinner className="w-6 h-6 animate-spin text-[#16C47F]" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
