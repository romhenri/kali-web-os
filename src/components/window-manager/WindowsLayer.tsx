import { AppIcon } from "@/components/icons";
import { PlaceholderApp } from "@/components/apps/PlaceholderApp";
import { APP_DEFINITIONS } from "@/lib/apps/registry";
import { Window } from "./Window";

export function WindowsLayer() {
  // Each registered app's content lives here until it grows enough to
  // warrant its own dedicated wiring — tickets 06-12 add a case per app.
  const appContent: Record<string, React.ReactNode> = {
    placeholder: <PlaceholderApp />,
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
