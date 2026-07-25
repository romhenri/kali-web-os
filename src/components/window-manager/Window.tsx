"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Rnd } from "react-rnd";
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
            className={`flex h-full w-full flex-col overflow-hidden rounded-md border ${
              isFocused ? "border-black/40" : "border-black/30"
            } bg-[#292c37] shadow-2xl`}
          >
            <div className="kalei-window-titlebar flex cursor-move items-center justify-between gap-2 bg-[#22252e] px-2 py-1.5 text-sm text-cyan-100 select-none">
              <div className="flex items-center gap-2 truncate">
                {icon}
                <span className="truncate">{title}</span>
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Minimize"
                  onClick={() => minimizeWindow(appId)}
                  className="flex h-6 w-7 items-center justify-center rounded-sm text-base leading-none text-cyan-100/70 hover:bg-white/10 hover:text-white"
                >
                  &#8722;
                </button>
                <button
                  type="button"
                  aria-label={windowState.isMaximized ? "Restore" : "Maximize"}
                  onClick={() =>
                    windowState.isMaximized ? restoreWindow(appId) : maximizeWindow(appId)
                  }
                  className="flex h-6 w-7 items-center justify-center rounded-sm text-sm leading-none text-cyan-100/70 hover:bg-white/10 hover:text-white"
                >
                  {windowState.isMaximized ? "❐" : "□"}
                </button>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => closeWindow(appId)}
                  className="flex h-6 w-7 items-center justify-center rounded-sm text-base leading-none text-cyan-100/70 hover:bg-red-500/70 hover:text-white"
                >
                  &#215;
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-auto bg-[#292c37] text-cyan-50">
              {children}
            </div>
          </motion.div>
        </Rnd>
      )}
    </AnimatePresence>
  );
}
