"use client";

import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type MouseEvent,
} from "react";
import {
  arrowTarget,
  idsIntersectingBand,
  normalizedRect,
  rangeBetween,
  toggleId,
  type ArrowKey,
  type Point,
  type Rect,
} from "@/lib/selection/selection";

const ARROW_KEYS: ArrowKey[] = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

export interface SurfaceContextMenu {
  x: number;
  y: number;
  /** The selection the menu operates on; empty means the menu was opened on the background. */
  targetIds: string[];
}

interface IconSurfaceOptions {
  /** Every selectable id on the surface, in visual (row-major) order. */
  orderedIds: string[];
  /** Grid width, for arrow-key movement (1 for a single column). */
  columns: number;
  /** Single-click / Enter action. Omit on surfaces whose items can't open (the Trash view). */
  onOpen?: (id: string) => void;
  /** Delete-key action. */
  onTrash?: (ids: string[]) => void;
  /** When true a plain click selects instead of opening — the Trash view's mode. */
  clickSelects?: boolean;
}

/**
 * The KDE-style icon-surface behavior shared by the desktop grid and
 * Dolphin: single click opens (this desktop's existing convention),
 * Ctrl+click toggles, Shift+click ranges, dragging from empty background
 * rubber-bands, and the keyboard gets arrows/Enter/Delete/Ctrl+A/Escape.
 * The caller renders its own items, spreading `surfaceProps` on the
 * container and `itemProps(id)` on each item, plus the returned `band` and
 * `contextMenu` via the RubberBand / SelectionContextMenu components.
 */
export function useIconSurface({
  orderedIds,
  columns,
  onOpen,
  onTrash,
  clickSelects = false,
}: IconSurfaceOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [band, setBand] = useState<Rect | null>(null);
  const [contextMenu, setContextMenu] = useState<SurfaceContextMenu | null>(null);
  // The Shift+click range anchor: the last item acted on without Shift.
  const anchorIdRef = useRef<string | null>(null);
  const dragOriginRef = useRef<Point | null>(null);
  // Ctrl+drag adds to the existing selection instead of replacing it.
  const dragBaseRef = useRef<string[]>([]);

  function toLocalPoint(event: PointerEvent): Point {
    const bounds = containerRef.current!.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  }

  /** Container-relative rects of every rendered selectable item, measured live. */
  function measureItems(): { id: string; rect: Rect }[] {
    const container = containerRef.current;
    if (!container) return [];
    const bounds = container.getBoundingClientRect();
    return Array.from(container.querySelectorAll<HTMLElement>("[data-selectable-id]")).map(
      (element) => {
        const rect = element.getBoundingClientRect();
        return {
          id: element.dataset.selectableId as string,
          rect: {
            left: rect.left - bounds.left,
            top: rect.top - bounds.top,
            right: rect.right - bounds.left,
            bottom: rect.bottom - bounds.top,
          },
        };
      },
    );
  }

  /**
   * The context menu is portaled to <body>, but React portals bubble events
   * through the component tree — so menu clicks would re-enter these surface
   * handlers (and pointer capture would then swallow the menu button's own
   * click). Only events physically inside the container count.
   */
  function isInsideContainer(target: EventTarget | null): boolean {
    const container = containerRef.current;
    return container !== null && container.contains(target as Node);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    if (!isInsideContainer(event.target)) return;
    if ((event.target as Element).closest("[data-selectable-id]")) return;

    const additive = event.ctrlKey || event.metaKey;
    containerRef.current?.focus();
    containerRef.current?.setPointerCapture(event.pointerId);
    dragOriginRef.current = toLocalPoint(event);
    dragBaseRef.current = additive ? selectedIds : [];
    setBand(normalizedRect(dragOriginRef.current, dragOriginRef.current));
    // A plain press on empty background clears the selection right away,
    // exactly like Plasma; the rubber band then rebuilds it as it grows.
    if (!additive) setSelectedIds([]);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const origin = dragOriginRef.current;
    if (!origin) return;
    const nextBand = normalizedRect(origin, toLocalPoint(event));
    setBand(nextBand);
    const hits = idsIntersectingBand(measureItems(), nextBand);
    const base = dragBaseRef.current;
    setSelectedIds([...base, ...hits.filter((id) => !base.includes(id))]);
  }

  function endBandDrag(event: PointerEvent<HTMLDivElement>) {
    if (!dragOriginRef.current) return;
    containerRef.current?.releasePointerCapture(event.pointerId);
    dragOriginRef.current = null;
    setBand(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      if (selectedIds.length > 0 || contextMenu) {
        // Swallowed so the window manager's global Escape (close the focused
        // window) only fires once there's no selection left to clear.
        event.stopPropagation();
        setSelectedIds([]);
        setContextMenu(null);
      }
      return;
    }

    if (event.key === "a" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      setSelectedIds(orderedIds);
      return;
    }

    if ((ARROW_KEYS as string[]).includes(event.key)) {
      event.preventDefault();
      const current = selectedIds.length > 0 ? selectedIds[selectedIds.length - 1] : null;
      const next = arrowTarget(orderedIds, current, event.key as ArrowKey, columns);
      if (next) {
        anchorIdRef.current = next;
        setSelectedIds([next]);
      }
      return;
    }

    if (event.key === "Delete" && onTrash && selectedIds.length > 0) {
      onTrash(selectedIds);
      setSelectedIds([]);
      return;
    }

    if (event.key === "Enter" && onOpen && selectedIds.length > 0) {
      // preventDefault also stops the focused item <button> from firing its
      // own click, which would open the anchor item a second time.
      event.preventDefault();
      selectedIds.forEach(onOpen);
      setSelectedIds([]);
    }
  }

  function handleSurfaceContextMenu(event: MouseEvent<HTMLDivElement>) {
    if (!isInsideContainer(event.target)) return;
    event.preventDefault();
    if ((event.target as Element).closest("[data-selectable-id]")) return;
    setSelectedIds([]);
    setContextMenu({ x: event.clientX, y: event.clientY, targetIds: [] });
  }

  function itemProps(id: string) {
    return {
      "data-selectable-id": id,
      onClick: (event: MouseEvent) => {
        if (event.ctrlKey || event.metaKey) {
          anchorIdRef.current = id;
          setSelectedIds(toggleId(selectedIds, id));
          return;
        }
        if (event.shiftKey) {
          setSelectedIds(rangeBetween(orderedIds, anchorIdRef.current, id));
          return;
        }
        anchorIdRef.current = id;
        if (clickSelects || !onOpen) {
          setSelectedIds([id]);
          return;
        }
        setSelectedIds([]);
        onOpen(id);
      },
      onContextMenu: (event: MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();
        const targets = selectedIds.includes(id) ? selectedIds : [id];
        if (!selectedIds.includes(id)) {
          anchorIdRef.current = id;
          setSelectedIds([id]);
        }
        setContextMenu({ x: event.clientX, y: event.clientY, targetIds: targets });
      },
    };
  }

  return {
    containerRef,
    band,
    selectedIds,
    isSelected: (id: string) => selectedIds.includes(id),
    // Stable so surfaces can clear from an effect (e.g. Dolphin clearing the
    // selection whenever the viewed folder changes) without re-triggering it.
    clearSelection: useCallback(() => setSelectedIds([]), []),
    selectAll: () => setSelectedIds(orderedIds),
    contextMenu,
    closeContextMenu: () => setContextMenu(null),
    surfaceProps: {
      tabIndex: -1,
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: endBandDrag,
      onPointerCancel: endBandDrag,
      onKeyDown: handleKeyDown,
      onContextMenu: handleSurfaceContextMenu,
    },
    itemProps,
  };
}
