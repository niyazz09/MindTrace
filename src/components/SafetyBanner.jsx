import React from 'react';
import { Heart, Phone, ShieldAlert, X } from 'lucide-react';
import { motion } from 'framer-motion';

export function SafetyFooter() {
  return (
    <footer className="w-full bg-[#faf9f5] dark:bg-[#121618] border-t border-[#e8efe9] dark:border-[#2C383C] py-3 text-center text-xs text-[#6a807c] dark:text-[#8AA3A0] transition-colors duration-300">
      <p className="max-w-4xl mx-auto px-4">
        MindTrace is a wellbeing reflection tool, not a substitute for professional mental health care. 
        If you are experiencing a crisis, please seek immediate help.
      </p>
    </footer>
  );
}

export function SafetyTakeoverModal({ onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/60 backdrop-blur-md p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
        className="bg-[#FAF9F5] dark:bg-[#1A2022] border border-[#7C9885]/20 dark:border-[#2C383C] max-w-lg w-full rounded-2xl shadow-2xl p-5 md:p-8 relative text-[#2f3e46] dark:text-white max-h-[92vh] overflow-y-auto"
      >
        {/* Top Accents */}
        <div className="flex justify-between items-start mb-5">
          <div className="bg-[#E8EFEA] dark:bg-[#222A2C] p-2.5 rounded-full text-[#7C9885]">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <button 
            onClick={onClose} 
            className="text-[#6a807c] dark:text-[#8AA3A0] hover:text-[#2f3e46] dark:hover:text-white p-1 hover:bg-[#e8efe9] dark:hover:bg-[#2C383C] rounded-lg transition-colors cursor-pointer"
            aria-label="Close safety guidance"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Supportive Message */}
        <h2 className="text-xl md:text-2xl font-bold mb-3">
          Please know you're not alone
        </h2>
        <p className="text-[#6a807c] dark:text-[#8AA3A0] leading-relaxed mb-5 text-xs md:text-sm">
          It sounds like you are going through a really difficult moment right now. While MindTrace is a space for emotional reflection, we want to make sure you have real, compassionate support. Connecting with someone can make a big difference.
        </p>

        {/* Resources */}
        <div className="bg-white dark:bg-[#222A2C] border border-[#e8efe9] dark:border-[#2C383C] rounded-xl p-4 md:p-5 mb-5 space-y-4 shadow-sm">
          <div className="flex items-start gap-3.5">
            <div className="bg-[#FAF9F5] dark:bg-[#1A2022] p-2 rounded-lg text-[#7C9885] mt-0.5">
              <Phone className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">Crisis Resolution Support (988 Line)</h4>
              <p className="text-[11px] text-[#6a807c] dark:text-[#8AA3A0] mt-0.5">Free, confidential support available 24/7 by call or text.</p>
              <div className="mt-2.5 flex items-center gap-2">
                <a 
                  href="tel:988" 
                  className="inline-flex items-center text-[11px] font-semibold text-white bg-[#7C9885] px-3 py-1.5 rounded-lg hover:bg-[#688271] transition-colors shadow-sm"
                >
                  Call 988
                </a>
                <a 
                  href="sms:988" 
                  className="inline-flex items-center text-[11px] font-semibold text-[#7C9885] border border-[#7C9885] px-3 py-1.5 rounded-lg hover:bg-[#FAF9F5] dark:hover:bg-[#222A2C] transition-colors"
                >
                  Text 988
                </a>
              </div>
            </div>
          </div>

          <hr className="border-[#e8efe9] dark:border-[#2C383C]" />

          <div className="flex items-start gap-3.5">
            <div className="bg-[#FAF9F5] dark:bg-[#1A2022] p-2 rounded-lg text-[#7C9885] mt-0.5">
              <ShieldAlert className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm">Crisis Text Line</h4>
              <p className="text-[11px] text-[#6a807c] dark:text-[#8AA3A0] mt-0.5">Text <span className="font-semibold">HOME</span> to <span className="font-semibold">741741</span> to connect with a crisis counselor 24/7.</p>
            </div>
          </div>
        </div>

        <p className="text-[10px] text-[#8aa3a0] italic mb-5 leading-normal">
          *Note: Hotlines above are placeholder examples. If you are outside the US or in immediate physical danger, please contact your local emergency services (like 911 or 112) or go to the nearest emergency room.
        </p>

        {/* Action Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 bg-[#2f3e46] dark:bg-white text-[#FAF9F5] dark:text-[#2f3e46] font-semibold rounded-xl hover:bg-[#202c32] dark:hover:bg-slate-100 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7C9885] focus:ring-offset-2 cursor-pointer text-xs"
        >
          Close and return to MindTrace
        </button>
      </motion.div>
    </motion.div>
  );
}
