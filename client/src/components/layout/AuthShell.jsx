import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import Logo from './Logo.jsx';

export default function AuthShell({ children }) {
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[1.05fr_1fr]">
      <section
        className="relative hidden flex-col justify-between overflow-hidden border-r border-[#1F1F24] bg-[#0B0B0E] p-10 text-[#FAFAFA] lg:flex xl:p-14"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      >
        <Logo inverted />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
          className="max-w-lg py-8"
        >
          <p className="font-mono text-micro font-medium uppercase tracking-[0.12em] text-[#A1A1AA]">
            Marketing operations · Local business
          </p>
          <h1 className="mt-3 font-display text-[40px] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
            Know your next move.
            <br />
            <span className="text-[#A1A1AA]">Not just your next post.</span>
          </h1>
          <p className="mt-4 max-w-md text-body text-[#A1A1AA]">
            Content, campaigns, customer segments, and profit-checked offers in one calm workspace built for local
            businesses.
          </p>

          <div className="mt-8 rounded-lg border border-[#24242A] bg-[#121216] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#222228] pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#71717A]">Daily priority</p>
                <p className="mt-0.5 text-[15px] font-semibold text-white">Promote Combo Meal before 18:00</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-sm border border-[#2A2A32] bg-[#1A1A20] px-2 py-1 font-mono text-[11px] font-medium text-[#22C55E]">
                <CheckCircle2 size={12} /> 24% margin
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase text-[#71717A]">Growth score</p>
                <p className="tabular mt-1 font-display text-[22px] font-semibold text-white">
                  65<span className="text-[13px] font-normal text-[#71717A]">/100</span>
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#71717A]">Peak CTR</p>
                <p className="tabular mt-1 flex items-center gap-1 font-display text-[22px] font-semibold text-white">
                  2.4% <ArrowUpRight size={14} className="text-[#E54826]" />
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase text-[#71717A]">Est. effort</p>
                <p className="tabular mt-1 font-display text-[22px] font-semibold text-white">10m</p>
              </div>
            </div>
          </div>
        </motion.div>

        <p className="font-mono text-micro text-[#71717A]">
          Built for cafés, retail shops, salons &amp; cloud kitchens.
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center bg-surface p-5 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
          className="w-full max-w-[380px]"
        >
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          {children}
        </motion.div>
      </section>
    </div>
  );
}
