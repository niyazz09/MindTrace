'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, ArrowLeft, Key } from 'lucide-react';
import { forgotPassword, resetPassword } from '@/lib/auth';
import { Logo } from '@/components/ui/logo';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/states';
import { PageContainer } from '@/components/ui/layouts';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleRequestCode = async (e: React.FormEvent) => {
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
      setStep(2);
    } catch (err: any) {
      console.error('Request code error:', err);
      setErrorMsg(err.message || 'Failed to submit reset request. Please check the email entered.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !newPassword.trim()) {
      setErrorMsg('Please complete all fields.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await resetPassword(email.trim(), code.trim(), newPassword.trim());
      setSuccessMsg(response.message);
      setStep(3);
    } catch (err: any) {
      console.error('Reset password error:', err);
      setErrorMsg(err.message || 'Verification failed. Please check the code and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const ease = [0.16, 1, 0.3, 1];

  return (
    <PageContainer className="justify-center items-center px-5 py-10 select-text">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8 flex flex-col items-center">
          <Logo showText={false} />
          <h2 className="text-2xl font-bold tracking-tight text-foreground mt-4">Reset your password</h2>
          <p className="text-xs text-muted-foreground mt-1.5">Secure your MindTrace credentials</p>
        </div>

        <Card className="min-h-[260px] flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step-1"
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

                <p className="text-xs text-muted-foreground leading-relaxed">
                  Enter the email address associated with your account, and we'll send you a 6-digit verification code to reset your password.
                </p>

                <form onSubmit={handleRequestCode} className="space-y-4">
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
                    className="w-full py-2.5 mt-1 bg-brand hover:bg-[#12B070] text-[#000000] font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-brand disabled:bg-brand/40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <LoadingSpinner className="w-3.5 h-3.5 text-black animate-spin" />
                        Sending...
                      </>
                    ) : (
                      'Request Verification Code'
                    )}
                  </Button>
                </form>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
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

                <div className="p-3 bg-brand/10 border border-brand/20 rounded-xl text-[11px] text-foreground leading-relaxed">
                  If your account exists, a 6-digit code has been sent to your email. Check your server/terminal logs to grab the security reset code.
                </div>

                <form onSubmit={handleResetPassword} className="space-y-4">
                  <Input
                    id="code"
                    type="text"
                    label="6-Digit Code"
                    required
                    disabled={isLoading}
                    placeholder="e.g. 123456"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />

                  <Input
                    id="newPassword"
                    type="password"
                    label="New Password"
                    required
                    disabled={isLoading}
                    placeholder="Min 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 mt-1 bg-brand hover:bg-[#12B070] text-[#000000] font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-brand disabled:bg-brand/40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <LoadingSpinner className="w-3.5 h-3.5 text-black animate-spin" />
                        Resetting...
                      </>
                    ) : (
                      'Reset Password'
                    )}
                  </Button>
                </form>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="text-center space-y-4 py-4"
              >
                <div className="inline-flex bg-brand/10 p-3 rounded-full text-brand mb-1">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Password Reset</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                  {successMsg || 'Your password has been successfully reset. You can now log in.'}
                </p>
                <div className="pt-2">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-[#12B070] transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Sign In
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>

        {step !== 3 && (
          <p className="text-center text-xs mt-6">
            <Link href="/login" className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </Link>
          </p>
        )}
      </motion.div>
    </PageContainer>
  );
}
