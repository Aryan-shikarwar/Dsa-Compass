"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#06040f] p-6 text-center text-[#faf8ff]">
        <h1 className="text-2xl font-bold">Application Error</h1>
        <p className="max-w-md text-sm text-[#d4cef0]">
          Something went wrong while loading DSA Compass. Please reload or try again.
        </p>
        {error.digest && <p className="font-mono text-xs text-[#9e96c7]">Ref: {error.digest}</p>}
        <button
          type="button"
          onClick={() => reset()}
          className="cursor-pointer rounded-md bg-[#7c3aed] px-4 py-2 text-sm font-medium text-white hover:bg-[#8b5cf6]"
        >
          Try Again
        </button>
      </body>
    </html>
  );
}
