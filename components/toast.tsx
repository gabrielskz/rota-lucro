"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AlertIcon, CheckIcon } from "./icons";

type Toast = {
  message: string;
  kind?: "success" | "error";
  action?: { label: string; run: () => void };
};

const ToastContext = createContext<(toast: Toast) => void>(() => {});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const showToast = useCallback((next: Toast) => setToast(next), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), toast.action ? 8000 : 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const Icon = toast?.kind === "error" ? AlertIcon : CheckIcon;

  return (
    <ToastContext value={showToast}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex justify-center sm:bottom-6"
      >
        {toast && (
          <div className="pointer-events-auto flex max-w-md items-center gap-3 rounded-xl bg-ink px-4 py-3 text-bg shadow-lg">
            <Icon className="h-5 w-5 shrink-0" />
            <p>{toast.message}</p>
            {toast.action && (
              <button
                type="button"
                className="-my-2 min-h-11 shrink-0 px-2 font-semibold underline underline-offset-4"
                onClick={() => {
                  setToast(null);
                  toast.action?.run();
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext>
  );
}
