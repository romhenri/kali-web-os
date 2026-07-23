import { AppIcon } from "@/components/icons";
import { DolphinApp } from "@/components/apps/DolphinApp";
import { FirefoxApp } from "@/components/apps/FirefoxApp";
import { KateApp } from "@/components/apps/KateApp";
import { MetasploitApp } from "@/components/apps/MetasploitApp";
import { PlaceholderApp } from "@/components/apps/PlaceholderApp";
import { SettingsApp } from "@/components/apps/SettingsApp";
import { TerminalApp } from "@/components/apps/TerminalApp";
import { WiresharkApp } from "@/components/apps/WiresharkApp";
import { APP_DEFINITIONS } from "@/lib/apps/registry";
import type { SiteContent } from "@/lib/content/types";
import type { AppId } from "@/lib/window-manager/types";
import { Window } from "./Window";

interface WindowsLayerProps {
  content: SiteContent;
}

export function WindowsLayer({ content }: WindowsLayerProps) {
  // Each registered app's content lives here until it grows enough to
  // warrant its own dedicated wiring — tickets 06-12 add a case per app.
  // Keyed by the full `AppId` union (not a bare `string`) so forgetting an
  // app here is a type error, not a silent `undefined` render.
  const appContent: Record<AppId, React.ReactNode> = {
    placeholder: <PlaceholderApp />,
    terminal: <TerminalApp content={content} />,
    kate: <KateApp content={content} />,
    dolphin: <DolphinApp content={content} />,
    firefox: <FirefoxApp content={content} />,
    wireshark: <WiresharkApp />,
    metasploit: <MetasploitApp />,
    settings: <SettingsApp />,
  };

  return (
    <>
      {APP_DEFINITIONS.map((app) => (
        <Window
          key={app.id}
          appId={app.id}
          title={app.title}
          icon={<AppIcon id={app.icon} className="h-4 w-4" />}
        >
          {appContent[app.id]}
        </Window>
      ))}
    </>
  );
}
