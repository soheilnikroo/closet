import * as motion from "motion/react-m";

import type { HomeHeroProps } from "@/pages/home-page/ui/home-hero.types.js";
import { fadeUp } from "@/shared/lib";

export function HomeHero({ tagline, title, subtitle }: HomeHeroProps) {
  return (
    <motion.main id="main-content" tabIndex={-1} className="home-hero" {...fadeUp}>
      <div className="home-art" aria-hidden="true">
        <div className="home-circle" />
        {[8, 9, 10, 7].map((id) => (
          <img key={id} alt="" draggable={false} src={"/catalog/piece-" + id + ".webp"} />
        ))}
        <svg viewBox="0 0 64 64" fill="currentColor">
          <path d="M25 2Q26 26 48 28Q26 30 25 54Q22 31 2 28Q22 25 25 2M52 34Q53 45 63 47Q53 48 52 60Q50 49 41 47Q51 44 52 34" />
        </svg>
      </div>
      <div className="home-copy">
        <p className="eyebrow">{tagline}</p>
        <h1>{title}</h1>
        <p className="intro-description">{subtitle}</p>
      </div>
    </motion.main>
  );
}
