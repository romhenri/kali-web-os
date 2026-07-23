"use client";

import { useEffect, useState } from "react";
import { DragonIcon } from "@/components/icons";

const BOOT_DURATION_MS = 1600;

interface BootSplashProps {
  onComplete: () => void;
}

export function BootSplash({ onComplete }: BootSplashProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const frame = () => {
      const elapsed = Date.now() - startedAt;
      const next = Math.min(100, Math.round((elapsed / BOOT_DURATION_MS) * 100));
      setProgress(next);
      if (next >= 100) {
        onComplete();
      } else {
        requestAnimationFrame(frame);
      }
    };
    const raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onComplete is only ever called once, at 100%
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[#0d1117]">
      <DragonIcon className="h-16 w-16 animate-pulse" />
      <div className="h-1.5 w-56 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full bg-cyan-400 transition-[width] duration-75 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs tracking-widest text-cyan-100/60 uppercase">Booting kalei-project</p>
    </div>
  );
}
