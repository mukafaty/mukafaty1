import { HeroImageSlide } from "./HeroImageSlide";
const desktopAsset = { url: "/images/slide-3-desktop-v2.webp" } as const;
const mobileAsset = { url: "/images/slide-3-mobile.webp" } as const;

export function HeroSlide3() {
  return (
    <HeroImageSlide
      desktopUrl={desktopAsset.url}
      mobileUrl={mobileAsset.url}
      alt="خطوات بسيطة ومكافآت كثيرة مع مكافآتي"
      background="#F2F5FA"
    />
  );
}
