import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import type { Metric } from "web-vitals";

export function usePerformanceDiagnostics() {
  const [params] = useSearchParams();
  const enabled = params.get("performance") === "1";
  const [metrics, setMetrics] = useState<Record<string, { value: number; rating: string }>>({});

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    let active = true;
    function report(metric: Metric) {
      if (active) {
        setMetrics((current) => ({
          ...current,
          [metric.name]: { value: metric.value, rating: metric.rating },
        }));
      }
    }
    void import("web-vitals").then(({ onCLS, onLCP, onINP, onTTFB, onFCP }) => {
      if (!active) {
        return;
      }
      const options = { reportAllChanges: true };
      onCLS(report, options);
      onLCP(report, options);
      onINP(report, options);
      onTTFB(report);
      onFCP(report);
    });
    return () => {
      active = false;
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }
  return { metrics };
}
