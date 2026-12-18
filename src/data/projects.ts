export type Project = {
  name: string;
  description: string;
  link: string;
  tags: readonly string[];
  featured?: boolean;
};

export const projects: readonly Project[] = [
  {
    name: 'Kirito',
    description:
      'Automated reconnaissance & vulnerability triage pipeline. A modular security reconnaissance framework designed for authorized penetration testing.',
    link: '',
    tags: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'REST API'],
    featured: true,
  },
  {
    name: 'Project Ignition',
    description:
      'High-throughput telemetry dashboard for distributed workloads. Live streaming metric charts with adaptive downsampling.',
    link: 'https://ignition.example.dev',
    tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Redis', 'WebSockets'],
    featured: true,
  },
  {
    name: 'Nexus',
    description:
      'Zero-trust internal service directory and secret broker. Short-lived JWT and mTLS certificate issuance per session.',
    link: '',
    tags: ['Go', 'TypeScript', 'React', 'mTLS', 'SQLite'],
    featured: true,
  },
  {
    name: 'genga-ui',
    description:
      'Accessible, motion-ready React component primitives. A lightweight design system focused on keyboard navigation and composable CSS-variable theming.',
    link: '',
    tags: ['React', 'TypeScript', 'Tailwind CSS'],
    featured: true,
  },
  {
    name: 'Crickitt',
    description:
      'Cricket social mobile app — backend architecture, MongoDB.',
    link: '',
    tags: ['Backend', 'MongoDB', 'Mobile'],
    featured: true,
  },
];