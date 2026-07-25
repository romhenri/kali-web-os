import type { SiteContent } from "@/lib/content/types";
import { KALI_BANNER_LINES } from "./kali-banner";
import { ROMHENRI_BANNER_LINES } from "./romhenri-banner";

/** Text files with fixed content, independent of `SiteContent`. */
const STATIC_TEXT_FILES: Record<string, string[]> = {
  "kali.txt": KALI_BANNER_LINES,
  "romhenri.txt": ROMHENRI_BANNER_LINES,
};

/**
 * Backs the Terminal's `cat <file>` — a real filename → content lookup
 * instead of one hardcoded `if (command === "cat …")` per file, so a new
 * readable text file never means teaching runTerminalCommand a new command
 * string. `about.txt`/`resume.txt` read from the site's CMS content;
 * everything else is a fixed file (see STATIC_TEXT_FILES). Returns null for
 * a name that isn't a real file, same as a real `cat` reporting ENOENT.
 */
export function resolveTextFile(filename: string, content: SiteContent): string[] | null {
  if (filename === "about.txt") return content.about.body.split("\n");
  if (filename === "resume.txt") return content.resume.body.split("\n");
  return STATIC_TEXT_FILES[filename] ?? null;
}
