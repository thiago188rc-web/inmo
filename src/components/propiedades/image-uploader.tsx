"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, ImageIcon } from "lucide-react";
import { fileToBase64 } from "@/lib/image-utils";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
}

export function ImageUploader({ images, onChange }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);

  async function processFiles(files: FileList | File[]) {
    const arr = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!arr.length) return;
    setProcessing(true);
    try {
      const encoded = await Promise.all(arr.map(fileToBase64));
      onChange([...images, ...encoded]);
    } catch (err) {
      console.error("Error procesando imágenes:", err);
    } finally {
      setProcessing(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    processFiles(e.dataTransfer.files);
  }

  function removeImage(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl py-6"
        style={{
          border: `2px dashed ${dragging ? "var(--gold)" : "var(--border)"}`,
          backgroundColor: dragging ? "var(--gold-soft)" : "var(--surface-3)",
          transition: "border-color 150ms ease, background-color 150ms ease",
        }}
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: "var(--surface-4)" }}>
          <Upload className="h-4 w-4" strokeWidth={1.75} style={{ color: "var(--text-3)" }} />
        </div>
        <div className="text-center">
          <p className="text-[12px] font-medium" style={{ color: "var(--text-2)" }}>
            {processing ? "Procesando..." : "Arrastrar fotos o hacer clic"}
          </p>
          <p className="text-[11px]" style={{ color: "var(--text-3)" }}>JPG, PNG, WEBP · Máx. 10 MB c/u</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && processFiles(e.target.files)}
        />
      </div>

      {/* Previews */}
      <AnimatePresence>
        {images.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="grid grid-cols-4 gap-2"
          >
            {images.map((src, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group relative aspect-square overflow-hidden rounded-lg"
                style={{ backgroundColor: "var(--surface-3)", border: "1px solid var(--border)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`Imagen ${i + 1}`}
                  className="h-full w-full object-cover"
                />
                {i === 0 && (
                  <div
                    className="absolute bottom-0 left-0 right-0 py-0.5 text-center text-[10px] font-semibold"
                    style={{ backgroundColor: "var(--gold)", color: "var(--on-gold)" }}
                  >
                    Principal
                  </div>
                )}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {images.length > 0 && (
        <p className="text-[11px]" style={{ color: "var(--text-3)" }}>
          {images.length} imagen{images.length !== 1 ? "es" : ""} · La primera se usará como portada
        </p>
      )}
    </div>
  );
}

/** Compact thumbnail for use in table rows */
export function PropertyThumbnail({
  src,
  className,
}: {
  src?: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div
        className={cn("flex items-center justify-center rounded-lg", className)}
        style={{ backgroundColor: "var(--surface-3)", border: "1px solid var(--border-subtle)" }}
      >
        <ImageIcon className="h-4 w-4" style={{ color: "var(--text-4)" }} />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Propiedad"
      className={cn("rounded-lg object-cover", className)}
    />
  );
}
