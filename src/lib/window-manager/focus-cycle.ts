import { ALL_APP_IDS, type AppId, type WindowsRecord } from "./types";

export function getOpenAppIdsByZIndex(windows: WindowsRecord): AppId[] {
  return ALL_APP_IDS.filter((appId) => windows[appId].isOpen && !windows[appId].isMinimized).sort(
    (a, b) => windows[a].zIndex - windows[b].zIndex,
  );
}

export function cycleFocusedAppId(
  windows: WindowsRecord,
  focusedAppId: AppId | null,
  direction: 1 | -1,
): AppId | null {
  const open = getOpenAppIdsByZIndex(windows);
  if (open.length === 0) return null;

  const currentIndex = focusedAppId ? open.indexOf(focusedAppId) : -1;
  const nextIndex = (currentIndex + direction + open.length) % open.length;
  return open[nextIndex];
}
