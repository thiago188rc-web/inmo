"use client";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface WhatsAppButtonProps {
  phone: string;
  small?: boolean;
  className?: string;
}

export function WhatsAppButton({ phone, small, className }: WhatsAppButtonProps) {
  const href = `https://wa.me/54${phone.replace(/\D/g, "")}`;

  if (small) {
    return (
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={(e) => e.stopPropagation()}
        aria-label="Enviar WhatsApp"
        className={cn("inline-flex h-7 w-7 items-center justify-center rounded-md", className)}
        style={{
          backgroundColor: "#22A45A",
          color: "#FFFFFF",
          boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
        }}
      >
        <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
      </motion.a>
    );
  }

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={(e) => e.stopPropagation()}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold",
        className
      )}
      style={{
        backgroundColor: "#22A45A",
        color: "#FFFFFF",
        boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
      }}
    >
      <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
      Enviar WhatsApp
    </motion.a>
  );
}
