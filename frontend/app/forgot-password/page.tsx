'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react';
import { forgotPassword } from '@/lib/auth';
import { Logo } from '@/components/ui/logo';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/states';
import { PageContainer } from '@/components/ui/layouts';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await forgotPassword(email.trim());
      setSuccessMsg(response.message);
      setIsSuccess(true);
    } catch (err: any) {
      console.error('Forgot password error:', err);
      setErrorMsg(err.message || 'Failed to submit reset request. Please check the email entered.');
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
          <h2 className="text-2xl font-bold tracking-tight text-[#FAFAFA] mt-4">Reset your password</h2>
          <p className="text-xs text-[#A1A1AA] mt-1.5">We'll help you secure your credentials</p>
        </div>

        <Card className="min-h-[220px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {!isSuccess ? (
              <motion.div
                key="form-view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                {errorMsg && (
                  <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-[#FAFAFA] rounded-xl text-xs flex gap-2.5 items-start leading-normal">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Enter the email address associated with your account, and we'll send you instructions to reset your password.
                </p>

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

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 mt-1 bg-[#16C47F] hover:bg-[#12B070] text-[#000000] font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#16C47F] disabled:bg-[#16C47F]/40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <LoadingSpinner className="w-3.5 h-3.5 text-black animate-spin" />
                        Sending...
                      </>
                    ) : (
                      'Send Reset Instructions'
                    )}
                  </Button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="success-view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="text-center space-y-4 py-4"
              >
                <div className="inline-flex bg-[#16C47F]/10 p-3 rounded-full text-[#16C47F] mb-1">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-[#FAFAFA]">Instructions Sent</h3>
                <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto leading-relaxed">
                  {successMsg}
                </p>
                <div className="pt-2">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16C47F] hover:text-[#12B070] transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Sign In
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        {!isSuccess && (
          <p className="text-center text-xs mt-6">
            <Link href="/login" className="inline-flex items-center gap-1.5 font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </Link>
          </p>
        )}
      </motion.div>
    </PageContainer>
  );
}
