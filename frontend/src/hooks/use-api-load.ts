"use client";

import { useEffect, useState } from "react";

export function useApiLoad<T>(
  fetcher: () => Promise<T>,
  deps: readonly unknown[],
  initialData: T
) {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    void Promise.resolve().then(() => {
      if (!cancelled) setLoading(true);
    });

    void fetcher()
      .then((result) => {
        if (!cancelled) {
          setData(result);
          setError("");
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Something went wrong");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps passed by caller
  }, deps);

  const reload = () => {
    setLoading(true);
    setError("");
    return fetcher()
      .then((result) => {
        setData(result);
        return result;
      })
      .catch((e) => {
        const msg = e instanceof Error ? e.message : "Something went wrong";
        setError(msg);
        throw e;
      })
      .finally(() => setLoading(false));
  };

  return { data, loading, error, reload };
}
