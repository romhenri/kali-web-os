"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Rnd } from "react-rnd";
import { accentRgba } from "@/lib/settings/accents";
import { useWindowManagerStore } from "@/lib/window-manager/store";
import type { AppId } from "@/lib/window-manager/types";

interface WindowProps {
  appId: AppId;
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export function Window({ appId, title, icon, children }: WindowProps) {
  const windowState = useWindowManagerStore((state) => state.windows[appId]);
  const isFocused = useWindowManagerStore((state) => state.focusedAppId === appId);

  // Window-manager actions are stable references that never need to trigger a
  // re-render on their own, so they're read straight off the store instead of
  // subscribed to via the hook.
  const { focusWindow, closeWindow, minimizeWindow, maximizeWindow, restoreWindow, moveWindow, resizeWindow } =
    useWindowManagerStore.getState();

  return (
    <AnimatePresence>
      {windowState.isOpen && (
        <Rnd
          key={appId}
          style={{
            display: windowState.isMinimized ? "none" : undefined,
            zIndex: windowState.zIndex,
          }}
          size={
            windowState.isMaximized
              ? { width: "100%", height: "100%" }
              : windowState.size
          }
          position={windowState.isMaximized ? { x: 0, y: 0 } : windowState.position}
          disableDragging={windowState.isMaximized}
          enableResizing={!windowState.isMaximized}
          dragHandleClassName="kalei-window-titlebar"
          onDragStop={(_e, data) => moveWindow(appId, { x: data.x, y: data.y })}
          onResizeStop={(_e, _dir, ref, _delta, position) => {
            resizeWindow(appId, {
              width: ref.offsetWidth,
              height: ref.offsetHeight,
            });
            moveWindow(appId, position);
          }}
          onMouseDown={() => focusWindow(appId)}
          bounds="parent"
          minWidth={280}
          minHeight={180}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            style={isFocused ? { borderColor: accentRgba(0.6) } : undefined}
            className={`flex h-full w-full flex-col overflow-hidden rounded-md border ${
              isFocused ? "" : "border-white/10"
            } bg-[#111319] shadow-2xl`}
          >
            <div className="kalei-window-titlebar flex cursor-move items-center justify-between gap-2 bg-[#1a1a2e] px-2 py-1 text-sm text-cyan-100 select-none">
              <div className="flex items-center gap-2 truncate">
                {icon}
                <span className="truncate">{title}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Minimize"
                  onClick={() => minimizeWindow(appId)}
                  style={{ borderColor: accentRgba(0.4) }}
                  className="h-4 w-4 rounded-sm border text-[10px] leading-none hover:bg-white/10"
                >
                  _
                </button>
                <button
                  type="button"
                  aria-label={windowState.isMaximized ? "Restore" : "Maximize"}
                  onClick={() =>
                    windowState.isMaximized ? restoreWindow(appId) : maximizeWindow(appId)
                  }
                  style={{ borderColor: accentRgba(0.4) }}
                  className="h-4 w-4 rounded-sm border text-[10px] leading-none hover:bg-white/10"
                >
                  {windowState.isMaximized ? "❐" : "□"}
                </button>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => closeWindow(appId)}
                  className="h-4 w-4 rounded-sm border border-red-300/40 text-[10px] leading-none hover:bg-red-500/40"
                >
                  ×
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-auto bg-[#0d1117] text-cyan-50">
              {children}
            </div>
          </motion.div>
        </Rnd>
      )}
    </AnimatePresence>
  );
}
