import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Info, Sparkles } from 'lucide-react';

export default function Pricing() {
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (planName) => {
    setToastMessage(`Demo mode — upgrades to ${planName} aren't live yet!`);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: '/month',
      desc: 'Build your pattern history at no cost.',
      features: [
        '30 AI chat messages per month',
        'Unlimited daily check-ins',
        'Basic mood chart history',
        '1 weekly AI summary per month'
      ],
      buttonText: 'Current Plan',
      buttonClass: 'bg-[#e8efe9] dark:bg-[#2C383C] text-[#6a807c] dark:text-[#8AA3A0] cursor-not-allowed',
      disabled: true,
      popular: false
    },
    {
      name: 'Plus',
      price: '$8',
      period: '/month',
      desc: 'Go deeper with unlimited reflections.',
      features: [
        'Unlimited AI chat messages',
        'Full memory insight cards',
        'Unlimited weekly AI summaries',
        'Mood prediction hints',
        'Full data export (JSON)'
      ],
      buttonText: 'Upgrade to Plus',
      buttonClass: 'bg-[#7C9885] hover:bg-[#688271] text-white cursor-pointer shadow-sm',
      disabled: false,
      popular: true
    },
    {
      name: 'Pro',
      price: '$20',
      period: '/month',
      desc: 'Advanced tools for complete clarity.',
      features: [
        'Everything in Plus plan',
        'Shareable wellbeing progress reports',
        'Advanced pattern tag correlations',
        'Early access to new features'
      ],
      buttonText: 'Upgrade to Pro',
      buttonClass: 'bg-[#2f3e46] dark:bg-white text-white dark:text-[#2f3e46] hover:bg-[#202c32] dark:hover:bg-slate-50 cursor-pointer shadow-sm',
      disabled: false,
      popular: false
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 space-y-8 relative">
      <div className="text-center max-w-xl mx-auto space-y-3">
        <h2 className="text-3xl font-extrabold text-[#2f3e46] dark:text-white tracking-tight">
          Flexible Pricing for Your Journey
        </h2>
        <p className="text-sm text-[#6a807c] dark:text-[#8AA3A0] leading-relaxed">
          Start identifying patterns for free, or unlock unlimited AI companionship when you're ready.
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative rounded-2xl bg-white dark:bg-[#1A2022] border p-6 flex flex-col justify-between shadow-soft hover-lift transition-colors duration-300 ${
              plan.popular
                ? 'border-[#7C9885] ring-1 ring-[#7C9885] md:scale-105'
                : 'border-[#e8efe9] dark:border-[#2C383C]'
            }`}
          >
            {/* Most Popular Badge */}
            {plan.popular && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#7C9885] text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-sm flex items-center gap-1">
                <Sparkles className="w-3 h-3 fill-current" /> Most Popular
              </span>
            )}

            <div>
              {/* Header */}
              <div className="space-y-1 mb-4">
                <h3 className="text-lg font-bold text-[#2f3e46] dark:text-white">{plan.name}</h3>
                <p className="text-xs text-[#6a807c] dark:text-[#8AA3A0]">{plan.desc}</p>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-1 mb-6 border-b border-[#e8efe9] dark:border-[#2C383C] pb-4">
                <span className="text-4xl font-extrabold text-[#2f3e46] dark:text-white">{plan.price}</span>
                <span className="text-xs text-[#6a807c] dark:text-[#8AA3A0]">{plan.period}</span>
              </div>

              {/* Features List */}
              <ul className="space-y-3 mb-8 text-left">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex gap-2.5 items-start text-xs text-[#2f3e46] dark:text-[#BAC7C5]">
                    <Check className="w-4 h-4 text-[#7C9885] flex-shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Button */}
            <button
              onClick={() => !plan.disabled && triggerToast(plan.name)}
              disabled={plan.disabled}
              className={`w-full py-3 rounded-xl text-xs font-bold transition-all ${plan.buttonClass}`}
            >
              {plan.buttonText}
            </button>
          </div>
        ))}
      </div>

      {/* Subtext */}
      <p className="text-center text-[10px] text-[#8aa3a0] max-w-lg mx-auto leading-relaxed pt-4">
        MindTrace's free tier builds your pattern history at no cost — Plus unlocks unlimited reflection once you're ready to go deeper.
      </p>

      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 bg-[#2f3e46] dark:bg-white text-white dark:text-[#2f3e46] px-5 py-3 rounded-xl shadow-xl text-xs font-semibold flex items-center gap-2 border border-slate-700/10"
          >
            <Info className="w-4.5 h-4.5 text-[#7C9885] flex-shrink-0" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
