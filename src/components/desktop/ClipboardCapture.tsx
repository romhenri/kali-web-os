"use client";

import { useEffect } from "react";
import { useClipboardStore } from "@/lib/clipboard/store";

export function ClipboardCapture() {
  const addItem = useClipboardStore((state) => state.addItem);

  useEffect(() => {
    function handleCopy() {
      const text = window.getSelection?.()?.toString() ?? "";
      if (text.trim().length > 0) addItem(text);
    }

    document.addEventListener("copy", handleCopy);
    return () => document.removeEventListener("copy", handleCopy);
  }, [addItem]);

  return null;
}
