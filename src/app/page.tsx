import Hero from '@/components/Hero';
import ProjectsGrid from '@/components/ProjectsGrid';
import About from '@/components/About';
import Skills from '@/components/Skills';
import Contact from '@/components/Contact';

export default function HomePage() {
  return (
    <main>
      <Hero />
      <ProjectsGrid />
      <About />
      <Skills />
      <Contact />
    </main>
  );
}