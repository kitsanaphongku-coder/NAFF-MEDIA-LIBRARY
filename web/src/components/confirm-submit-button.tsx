"use client";

import type { MouseEvent } from "react";

export function ConfirmSubmitButton({
  children,
  className,
  message,
}: {
  children: string;
  className: string;
  message: string;
}) {
  function confirmSubmission(event: MouseEvent<HTMLButtonElement>) {
    if (!window.confirm(message)) event.preventDefault();
  }

  return (
    <button className={className} type="submit" onClick={confirmSubmission}>
      {children}
    </button>
  );
}
