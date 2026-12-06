import type { ReactNode } from "react";

/**
 * Marks these pages so the scoped violet theme in index.css applies
 * (`body:has([data-theme="flashcards"])`). Nothing else on the site is
 * affected.
 */
export default function FlashcardsLayout({ children }: { children: ReactNode }) {
  return <div data-theme="flashcards">{children}</div>;
}
