import { resources } from "@closet/shared/copy";

import { ClosetMark } from "@/shared/ui/closet-brand.js";
import { version } from "~/package.json";

const english = resources["en-GB"].translation;
const persian = resources["fa-IR"].translation;

/** Startup only: never adds a timer or delays a cached route. */
export function ClosetSplash() {
  return (
    <div className="closet-splash" role="status">
      <span className="sr-only" lang="en">
        {english.app.opening}
      </span>
      <span className="sr-only" lang="fa">
        {persian.app.opening}
      </span>
      <div className="closet-splash-identity">
        <ClosetMark animated />
        <h1>
          <span lang="en">{english.brand}</span>
          <span lang="fa">{persian.brand}</span>
        </h1>
        <p>
          <span lang="en">{english.app.slogan}</span>
          <span lang="fa">{persian.app.slogan}</span>
        </p>
      </div>
      <p className="closet-version" dir="auto">
        <span lang="en" aria-label={english.app.version.replace("{{version}}", version)}>
          {english.app.shortVersion.replace("{{version}}", version)}
        </span>
        <span lang="fa">{persian.app.shortVersion.replace("{{version}}", version)}</span>
      </p>
    </div>
  );
}
