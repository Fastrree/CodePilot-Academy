import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../api/client";
import { fetchCurriculum, type Curriculum } from "../api/learning";
import { useLocale } from "../i18n";

export type LoadState<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; kind: "notFound" | "other" };

export function useCurriculum() {
  const { locale } = useLocale();
  const [state, setState] = useState<LoadState<Curriculum>>({ status: "loading" });
  const requestId = useRef(0);

  const load = useCallback(() => {
    const id = requestId.current + 1;
    requestId.current = id;
    const controller = new AbortController();
    setState({ status: "loading" });

    fetchCurriculum(locale, controller.signal)
      .then((data) => {
        if (requestId.current === id) {
          setState({ status: "success", data });
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        if (requestId.current !== id) {
          return;
        }
        setState({
          status: "error",
          kind: error instanceof ApiError && error.kind === "notFound" ? "notFound" : "other",
        });
      });

    return controller;
  }, [locale]);

  useEffect(() => {
    const controller = load();
    return () => controller.abort();
  }, [load]);

  const reload = useCallback(() => {
    load();
  }, [load]);

  return { state, reload };
}
