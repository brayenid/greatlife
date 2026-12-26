'use client';

import React, { useEffect, useRef, useState } from 'react';

interface BottomSheetProps {
  onClose?: () => void;
  zIndexClass?: string;
  children: React.ReactNode;
  sheetClassName?: string;
  backdropClassName?: string;
}

export function BottomSheet({
  onClose,
  zIndexClass = 'z-50',
  children,
  sheetClassName = '',
  backdropClassName = 'bg-stone-950/65 backdrop-blur-xs',
}: BottomSheetProps) {
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const dragYRef = useRef<number>(0);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Non-passive native touch listeners to smoothly track swipe-down and block browser pull-to-refresh
  useEffect(() => {
    const el = sheetRef.current;
    if (!el || !onCloseRef.current) return;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if (el.scrollTop > 2) {
        startYRef.current = null;
        return;
      }
      startYRef.current = e.touches[0].clientY;
      startTimeRef.current = Date.now();
      dragYRef.current = 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (startYRef.current === null || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - startYRef.current;
      if (dy > 6 && el.scrollTop <= 0) {
        // Cegah browser pull-to-refresh saat menarik drawer ke bawah
        if (e.cancelable) e.preventDefault();
        const dampened = dy > 160 ? 160 + (dy - 160) * 0.35 : dy;
        dragYRef.current = dampened;
        setIsDragging(true);
        setDragY(dampened);
      } else if (dy <= 0) {
        dragYRef.current = 0;
        setDragY(0);
        setIsDragging(false);
      }
    };

    const onTouchEnd = () => {
      if (startYRef.current === null) return;
      const finalY = dragYRef.current;
      const elapsed = Math.max(1, Date.now() - startTimeRef.current);
      const velocity = finalY / elapsed;
      const shouldClose = finalY > 85 || (finalY > 36 && velocity > 0.45);
      startYRef.current = null;
      dragYRef.current = 0;
      setIsDragging(false);
      setDragY(0);
      if (shouldClose && onCloseRef.current) {
        onCloseRef.current();
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  const backdropOpacity = dragY > 0 ? Math.max(0.25, 1 - dragY / 340) : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (onClose && e.target === e.currentTarget) onClose();
      }}
      style={{ opacity: backdropOpacity }}
      className={`fixed inset-0 ${zIndexClass} ${backdropClassName} flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-none`}
    >
      <div
        ref={sheetRef}
        style={{
          transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
          transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`relative w-full max-w-md max-h-[85dvh] overflow-y-auto overscroll-contain bg-[#FAF7F0] rounded-t-2xl sm:rounded-2xl border-t sm:border border-stone-300/90 shadow-2xl pb-[env(safe-area-inset-bottom)] ${sheetClassName}`}
      >
        {/* Subtle floating pill handle (no awkward strip above colored headers) */}
        {onClose && (
          <span
            aria-hidden="true"
            className="sm:hidden pointer-events-none absolute top-1.5 left-1/2 -translate-x-1/2 z-20 w-9 h-1 rounded-full bg-stone-400/50"
          />
        )}
        {children}
      </div>
    </div>
  );
}
