'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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

export default function RegisterPage() {
  const router = useRouter();
  const { register, isAuthenticated } = useAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    // Redirect if already authenticated
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Client-side validations
    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMsg('All fields are required.');
      return;
    }
    
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      await register(username.trim(), email.trim(), password);
      router.push('/dashboard');
    } catch (err: any) {
      console.error('Registration error:', err);
      setErrorMsg(err.detail || err.message || 'Registration failed. Please try again.');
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
          <h2 className="text-2xl font-bold tracking-tight text-[#FAFAFA] mt-4">Create your account</h2>
          <p className="text-xs text-[#A1A1AA] mt-1.5">Begin your secure self-reflection journey</p>
        </div>

        <Card className="space-y-5">
          {errorMsg && (
            <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-[#FAFAFA] rounded-xl text-xs flex gap-2.5 items-start leading-normal animate-in fade-in slide-in-from-top-2 duration-200">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="username"
              type="text"
              label="Username"
              required
              disabled={isLoading}
              placeholder="your_username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />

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
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Input
              id="confirmPassword"
              type="password"
              label="Confirm Password"
              required
              disabled={isLoading}
              placeholder="Repeat password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 mt-2 bg-[#16C47F] hover:bg-[#12B070] text-[#000000] font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#16C47F] disabled:bg-[#16C47F]/40 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner className="w-3.5 h-3.5 text-black animate-spin" />
                  Creating Account...
                </>
              ) : (
                'Sign Up'
              )}
            </Button>
          </form>
        </Card>

        <p className="text-center text-xs text-[#A1A1AA] mt-6">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-[#16C47F] hover:text-[#12B070] transition-colors">
            Sign in
          </Link>
        </p>
      </motion.div>
    </PageContainer>
  );
}
