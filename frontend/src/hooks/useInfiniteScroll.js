import { useEffect, useRef } from "react";

/**
 * Triggers `onLoadMore` when the returned sentinel element enters the viewport.
 * Guarded by `enabled` and `isLoading` so observers never fire duplicate requests.
 */
export function useInfiniteScroll({ enabled, isLoading, onLoadMore, rootMargin = "240px" }) {
  const sentinelRef = useRef(null);
  const callbackRef = useRef(onLoadMore);

  useEffect(() => {
    callbackRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    if (!enabled || isLoading) return undefined;

    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          callbackRef.current?.();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, isLoading, rootMargin]);

  return sentinelRef;
}
