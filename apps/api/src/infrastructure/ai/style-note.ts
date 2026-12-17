import type { ClothingItem } from "@closet/shared";
import { garmentName } from "@closet/shared/wardrobe";

export function styleNote(pieces: ClothingItem[], lang: string) {
  const fa = lang.startsWith("fa");
  const find = (slot: ClothingItem["slot"]) => pieces.find((item) => item.slot === slot);
  const base = find("one_piece") ?? find("top");
  const layer = find("outerwear");
  const shoes = find("shoes");
  const bottom = find("bottom");
  if (base && layer) {
    const outer = garmentName(layer, lang);
    if (layer.categorySlug === "blazer" && shoes?.categorySlug === "sneakers") {
      if (fa) {
        return "کت به این ست فرم می‌دهد و کتانی‌ها آن را از حالت رسمی درمی‌آورند. برای ظاهر راحت‌تر، دکمه‌های کت را باز بگذارید.";
      }
      return "The blazer adds structure while the sneakers keep it casual. Leave the blazer open for a more relaxed shape.";
    }
    if (base.fit === "oversized" && bottom?.fit === "fitted") {
      if (fa) {
        return "بالاتنهٔ آزاد در کنار شلوار جذب، فرم متعادلی می‌سازد. اگر جلوی کت را باز بگذارید، این تضاد بهتر دیده می‌شود.";
      }
      return "A loose top balances the fitted bottoms. Wear the outer layer open to keep that contrast visible.";
    }
    if (
      ["jacket", "blazer", "cardigan", "coat", "trench", "manteau"].includes(layer.categorySlug)
    ) {
      if (fa) {
        return `«${outer}» به لباس زیرش قاب می‌دهد. اگر جلوی آن را باز بگذارید، «${garmentName(base, lang)}» هم به چشم می‌آید.`;
      }
      return `Wear the ${outer} open over the ${garmentName(base, lang)}. The open front frames the top and shows both layers.`;
    }
    if (fa) {
      return `با «${outer}» یک لایهٔ گرم‌تر دارید که اگر هوا گرم شد می‌توانید آن را دربیاورید.`;
    }
    return `The ${outer} adds a layer you can take off when it warms up. The outfit underneath still works on its own.`;
  }
  if (shoes?.categorySlug === "loafers") {
    if (fa) {
      return "کفش کالج به ست حالتی مرتب می‌دهد. بهتر است لبهٔ شلوار روی کفش جمع نشود.";
    }
    return "The loafers give this outfit a polished finish. Keep the hem just above the shoe to show its shape.";
  }
  if (shoes?.categorySlug === "sneakers") {
    if (fa) {
      return "کتانی‌ها به این ست حالتی روزمره می‌دهند. برای هماهنگی بیشتر، یکی از رنگ‌های کتانی را در اکسسوری تکرار کنید.";
    }
    return "Sneakers give this look a relaxed finish. Repeat one of their colours in an accessory to tie it together.";
  }
  if (base?.slot === "one_piece") {
    if (fa) {
      return "لباس یک‌تکه خطی پیوسته می‌سازد و توجه را به کفش‌ها می‌برد.";
    }
    return "The one-piece creates a continuous line, leaving the shoes as the focal point.";
  }
  if (fa) {
    return "برای اینکه فرم لباس‌ها بهتر دیده شود، یک اکسسوری ساده به رنگ کفش انتخاب کنید.";
  }
  return "Keep the shapes in focus with one simple accessory in the same colour as the shoes.";
}
