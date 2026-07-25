export type AppId =
  | "placeholder"
  | "terminal"
  | "firefox"
  | "dolphin"
  | "wireshark"
  | "metasploit"
  | "sqlmap"
  | "john"
  | "kate"
  | "leafpad"
  | "calculator"
  | "calendar"
  | "settings";

export const ALL_APP_IDS: AppId[] = [
  "placeholder",
  "terminal",
  "firefox",
  "dolphin",
  "wireshark",
  "metasploit",
  "sqlmap",
  "john",
  "kate",
  "leafpad",
  "calculator",
  "calendar",
  "settings",
];

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface WindowState {
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  position: Position;
  size: Size;
  zIndex: number;
}

export type WindowsRecord = Record<AppId, WindowState>;
