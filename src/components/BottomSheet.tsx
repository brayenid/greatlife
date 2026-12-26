'use client';

import React, { useRef, useState } from 'react';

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
  backdropClassName = 'bg-stone-950/70 backdrop-blur-xs',
}: BottomSheetProps) {
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!onClose) return;
    const scroller = scrollRef.current;
    // Hanya mulai swipe-down jika konten sedang di paling atas (agar scroll normal tetap mulus)
    if (scroller && scroller.scrollTop > 4) {
      startYRef.current = null;
      return;
    }
    startYRef.current = e.touches[0].clientY;
    startTimeRef.current = Date.now();
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!onClose || startYRef.current === null) return;
    const dy = e.touches[0].clientY - startYRef.current;
    if (dy > 0) {
      setDragY(dy);
    } else {
      setDragY(0);
    }
  };

  const handleTouchEnd = () => {
    if (!onClose || startYRef.current === null) return;
    const elapsed = Math.max(1, Date.now() - startTimeRef.current);
    const velocity = dragY / elapsed;
    const shouldClose = dragY > 85 || (dragY > 36 && velocity > 0.45);
    startYRef.current = null;
    setIsDragging(false);
    if (shouldClose) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  const backdropOpacity = Math.max(0.25, 1 - dragY / 360);

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (onClose && e.target === e.currentTarget) onClose();
      }}
      style={{ opacity: dragY > 0 ? backdropOpacity : undefined }}
      className={`fixed inset-0 ${zIndexClass} ${backdropClassName} flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity`}
    >
      <div
        ref={scrollRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
          transition: isDragging ? 'none' : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`w-full max-w-md max-h-[86dvh] overflow-y-auto bg-[#FAF7F0] rounded-t-3xl sm:rounded-2xl border-t sm:border border-stone-300 shadow-2xl ${sheetClassName}`}
      >
        {/* Mobile Swipe Handle Pill */}
        {onClose && (
          <div className="sm:hidden flex justify-center pt-2 pb-1 bg-inherit sticky top-0 z-10">
            <span className="w-10 h-1 rounded-full bg-stone-300/90" aria-hidden="true" />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
