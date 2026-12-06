"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({ label, pending: pendingLabel, className = "btn-primary w-full" }: { label: string; pending: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending}>
      {pending ? pendingLabel : label}
    </button>
  );
}
