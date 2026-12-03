import { HeroImageSlide } from "./HeroImageSlide";
const desktopAsset = { url: "/images/slide-1-desktop.jpg" } as const;
const mobileAsset = { url: "/images/slide-1-mobile.webp" } as const;

export function HeroSlide1() {
  return (
    <HeroImageSlide
      desktopUrl={desktopAsset.url}
      mobileUrl={mobileAsset.url}
      alt="حوّل تأثيرك إلى مكافآت — برنامج تسويق بالعمولة يحقق لك الأرباح"
      background="#F2F5FA"
      priority
    />
  );
}
