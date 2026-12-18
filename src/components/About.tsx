'use client';

import { motion } from 'framer-motion';

const highlights = [
  {
    label: 'Security & Forensics',
    title: 'CHFI Track',
    detail:
      'Pursuing the Computer Hacking Forensic Investigator (CHFI) track — focusing on evidence acquisition, timeline analysis, log correlation, and incident triage.',
  },
  {
    label: 'Freelance Focus',
    title: '3D Web Experiences',
    detail:
      'Interactive product showcases, scroll-choreographed scenes, and high-frame-rate WebGL interfaces engineered for real-world browsers.',
  },
  {
    label: 'Freelance Focus',
    title: 'AI-Powered Web Apps',
    detail:
      'End-to-end full-stack applications integrating LLM orchestration, structured tool calling, retrieval pipelines, and responsive UIs.',
  },
] as const;

export default function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-20 border-t border-neutral-200/80 py-20 dark:border-neutral-800/80 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="grid gap-12 lg:grid-cols-12 lg:gap-10"
        >
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
              About
            </p>
            <h2
              id="about-heading"
              className="mt-3 text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 sm:text-4xl"
            >
              Building expressive web software with a security-first mindset.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
              I&apos;m a full-stack developer and digital forensics student on the
              CHFI track. My work bridges interactive front-end engineering and
              practical AI systems — from motion-driven 3D web experiences to
              autonomous agent tooling and resilient backend architectures.
            </p>
            <p className="mt-4 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
              Available for selective freelance engagements in 3D web
              development and AI-powered web applications.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-1">
            {highlights.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.08, ease: 'easeOut' }}
                className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900/50 dark:hover:border-neutral-700"
              >
                <span className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {item.label}
                </span>
                <h3 className="mt-1.5 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {item.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}