import { usePerformanceDiagnostics } from "./use-performance-diagnostics.js";

export function PerformanceDiagnostics() {
  const state = usePerformanceDiagnostics();
  if (!state) {
    return null;
  }
  const { metrics } = state;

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
            <dd>
              {metrics[name]
                ? `${metrics[name].value.toFixed(name === "CLS" ? 3 : 0)}${name === "CLS" ? "" : " ms"} · ${metrics[name].rating}`
                : "Awaiting browser measurement"}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
