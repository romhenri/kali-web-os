import { AppIcon } from "@/components/icons";

export function PlaceholderApp() {
  return (
    <div className="flex flex-col gap-3 p-4 text-sm">
      <p>
        This is the window-manager foundation ticket&apos;s placeholder
        content — drag, resize, minimize, maximize and close this window,
        then reload the page to see it persist.
      </p>
      <p className="flex items-center gap-2 text-cyan-300/80">
        <AppIcon id="home" className="h-6 w-6" />
        Real Vibrancy-Kali-Dark icon (ticket 02), rendered end-to-end.
      </p>
    </div>
  );
}
