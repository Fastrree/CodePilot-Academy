import { useEffect } from "react";

/** Sets the localized document title; the product name stays a proper noun. */
export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · CodePilot Academy` : "CodePilot Academy";
  }, [title]);
}
