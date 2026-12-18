'use client';

import { motion } from 'framer-motion';

type SkillGroup = {
  category: string;
  description: string;
  items: readonly string[];
};

const skillGroups: readonly SkillGroup[] = [
  {
    category: 'Frontend & 3D Web',
    description: 'Interactive interfaces, design systems, and WebGL experiences.',
    items: [
      'React',
      'Next.js',
      'TypeScript',
      'Tailwind CSS',
      'Framer Motion',
      'Three.js / R3F',
      'GSAP',
    ],
  },
  {
    category: 'Backend & Systems',
    description: 'APIs, real-time services, and data persistence.',
    items: [
      'Node.js',
      'REST APIs',
      'WebSockets',
      'MongoDB',
      'PostgreSQL',
      'Redis',
      'Docker',
    ],
  },
  {
    category: 'AI & LLM Integration',
    description: 'Agentic workflows, memory retrieval, and production tooling.',
    items: [
      'AI / LLM Integration',
      'Multi-Agent Orchestration',
      'GraphRAG',
      'Tool Calling & Structured Output',
      'Prompt Engineering',
    ],
  },
  {
    category: 'Digital Forensics & Security',
    description: 'CHFI-aligned investigation workflows and system hardening.',
    items: [
      'CHFI Track',
      'Digital Forensics Tooling',
      'Artifact & Log Analysis',
      'Packet Inspection',
      'Evidence Acquisition',
      'Vulnerability Triage',
    ],
  },
];

export default function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-20 border-t border-neutral-200/80 py-20 dark:border-neutral-800/80 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="max-w-2xl"
        >
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
            Skills
          </p>
          <h2
            id="skills-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 sm:text-4xl"
          >
            Tools &amp; capabilities
          </h2>
          <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400">
            Core technologies across full-stack engineering, 3D web, AI
            integration, and digital forensics.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {skillGroups.map((group, idx) => (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06, ease: 'easeOut' }}
              className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-6 dark:border-neutral-800 dark:bg-neutral-900/50"
            >
              <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                {group.category}
              </h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                {group.description}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label={group.category}>
                {group.items.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-300 dark:border-neutral-700/80 dark:bg-neutral-950 dark:text-neutral-300 dark:hover:border-neutral-600"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}