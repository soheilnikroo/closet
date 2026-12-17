import { ClosetMark } from "@/shared/ui/closet-brand.js";
import { version } from "~/package.json";

/** Startup only: never adds a timer or delays a cached route. */
export function ClosetSplash() {
  return (
    <div className="closet-splash" role="status" aria-label="Opening Closet">
      <div className="closet-splash-identity">
        <ClosetMark animated />
        <h1>
          <span lang="en">Closet</span>
          <span lang="fa">کمدمن</span>
        </h1>
        <p>
          <span lang="en">Your clothes. Your rhythm.</span>
          <span lang="fa">لباس تو، سلیقهٔ تو</span>
        </p>
      </div>
      <p className="closet-version" aria-label={`Version ${version}`}>
        v{version}
      </p>
    </div>
  );
}
