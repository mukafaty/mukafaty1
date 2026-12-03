import { HeroImageSlide } from "./HeroImageSlide";
const desktopAsset = { url: "/images/slide-2-desktop.jpg" } as const;
const mobileAsset = { url: "/images/slide-2-mobile.webp" } as const;

export function HeroSlide2() {
  return (
    <HeroImageSlide
      desktopUrl={desktopAsset.url}
      mobileUrl={mobileAsset.url}
      alt="جاهز لتبدأ رحلة مكافآتك؟ ابدأ التسويق مع مكافآتي"
      background="#010930"
    />
  );
}
