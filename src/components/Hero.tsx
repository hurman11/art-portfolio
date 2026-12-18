"use client";

import { motion } from "framer-motion";

const Hero = () => {
  return (
    <section className="relative flex items-center justify-center h-screen bg-gradient-to-b from-gray-900 to-black">
      <motion.div
        className="text-center text-white"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <h1 className="text-6xl font-bold mb-4">Art Portfolio</h1>
        <p className="text-xl">Showcasing my projects</p>
      </motion.div>
    </section>
  );
};

export default Hero;
