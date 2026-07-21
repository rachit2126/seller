'use client';

import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';

export default function FloatingWhatsApp() {
  return (
    <motion.div
      className="fixed z-30 bottom-24 right-6 md:bottom-8 md:right-8"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: 'spring' }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
    >
      {/* Pulse glow background ring */}
      <span className="absolute inset-0 rounded-full bg-purple-neon/20 animate-ping opacity-75" />

      {/* Main glass button */}
      <a
        href="https://wa.me/919999999999?text=Hello%20VAULT-X%2C%20I%20am%20interested%20in%20buying/selling%20a%20premium%20BGMI%20account."
        target="_blank"
        rel="noreferrer"
        className="relative flex items-center justify-center w-14 h-14 rounded-full border border-purple-neon/50 bg-gradient-to-tr from-purple-deep/90 via-purple-neon/80 to-blue-glow/80 text-white shadow-2xl backdrop-blur-md flex-col hover:border-purple-neon transition-all"
        title="Chat on WhatsApp"
      >
        <MessageCircle className="w-6 h-6 animate-pulse" />
        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-success"></span>
        </span>
      </a>
    </motion.div>
  );
}
