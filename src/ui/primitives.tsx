import * as React from "react";
import { cn } from "@/lib/utils";

export { Button } from "@/ui/button";

export const Card = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("rounded-2xl bg-brand-50 p-5", className)} {...props} />
);

export const CardTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn("text-sm font-semibold text-brand-600", className)} {...props} />
);

export const Input = ({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className={cn(
      "w-full rounded-xl border-0 bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-slate-400",
      className,
    )}
    {...props}
  />
);

export const Select = ({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select className={cn("w-full rounded-xl border-0 bg-surface px-3 py-2.5 text-sm outline-none", className)} {...props} />
);

export const Dialog = ({ open, onClose, title, children }: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) => (
  <div
    className={cn(
      "fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity",
      open ? "opacity-100" : "pointer-events-none opacity-0",
    )}
  >
    <div className="absolute inset-0 bg-slate-900/30" onClick={onClose} />
    <div className="relative w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl">
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </div>
  </div>
);
