"use client";

import { Project } from "@/data/projects";
import { motion } from "framer-motion";

type ProjectCardProps = {
  project: Project;
};

export default function ProjectCard({ project }: ProjectCardProps) {
  const cardContent = (
    <motion.div
      whileHover={{ y: -4 }}
      className="group relative rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 p-6 transition-shadow hover:shadow-lg"
    >
      <h3 className="mb-2 text-xl font-semibold">{project.name}</h3>
      <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
        {project.description}
      </p>
      <div className="flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-200"
          >
            {tag}
          </span>
        ))}
      </div>
      {/* Private badge for projects without a link */}
      {project.link === "" && (
        <span className="absolute top-2 right-2 rounded bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-800 dark:bg-gray-700 dark:text-gray-200">
          Private
        </span>
      )}
    </motion.div>
  );

  // If a link is provided, make the whole card clickable; otherwise render as static card.
  return project.link ? (
    <a
      href={project.link}
      target="_blank"
      rel="noopener noreferrer"
      className="block"
    >
      {cardContent}
    </a>
  ) : (
    <div className="pointer-events-none select-none">{cardContent}</div>
  );
}