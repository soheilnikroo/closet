import { usePerformanceDiagnostics } from "@/features/performance-diagnostics/use-performance-diagnostics.js";

export function PerformanceDiagnostics() {
  const state = usePerformanceDiagnostics();
  if (!state) {
    return null;
  }
  const { metrics } = state;
  function measurement(name: string) {
    const metric = metrics[name];
    if (!metric) {
      return "Awaiting browser measurement";
    }
    const value = name === "CLS" ? metric.value.toFixed(3) : metric.value.toFixed(0) + " ms";
    return value + " · " + metric.rating;
  }

  return (
    <aside
      aria-label="Local performance diagnostics"
      className="fixed top-16 left-2 z-[100] max-w-60 rounded-xl border bg-white p-3 text-xs text-black shadow-lg"
    >
      <p>Local Web Vitals</p>
      <dl>
        {["LCP", "INP", "CLS", "FCP", "TTFB"].map((name) => (
          <div key={name} className="flex gap-2">
            <dt>{name}</dt>
            <dd>{measurement(name)}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
