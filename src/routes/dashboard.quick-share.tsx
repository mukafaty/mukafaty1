import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Share2,
  CheckCircle2,
  Globe,
  User,
  Users,
  Copy,
  Banknote,
  Gift,
  Rocket,
  List,
} from "lucide-react";
import { toast } from "sonner";
import {
  quickSharePageAd,
  quickSharePageShortLink,
  quickShareDisplayedReward,
  type SharePlatform,
} from "@/data/quickShareAd";
import { shareAd, isMobileDevice } from "@/lib/shareAd";
const linkedinIcon = { url: "/images/social/linkedin.png" } as const;
const whatsappIcon = { url: "/images/social/whatsapp.jpg" } as const;
const telegramIcon = { url: "/images/social/telegram.jpg" } as const;
const xIcon = { url: "/images/social/x.jpg" } as const;
const instagramIcon = { url: "/images/social/instagram.jpg" } as const;
const facebookIcon = { url: "/images/social/facebook.jpg" } as const;
const snapchatIcon = { url: "/images/social/snapchat.jpg" } as const;
const emailIcon = { url: "/images/social/email.png" } as const;
import { TiktokColorIcon } from "@/components/dashboard/SocialIcons";

export const Route = createFileRoute("/dashboard/quick-share")({
  head: () => ({
    meta: [
      { title: "نشر الإعلانات السريع | لوحة تحكم مكافآتي" },
      {
        name: "description",
        content:
          "شارك الإعلان عبر مواقع التواصل الاجتماعي واحصل على مكافأة مالية عند كل عملية تسجيل.",
      },
      { property: "og:title", content: "نشر الإعلانات السريع | لوحة تحكم مكافآتي" },
      {
        property: "og:description",
        content:
          "شارك الإعلان عبر مواقع التواصل الاجتماعي واحصل على مكافأة مالية عند كل عملية تسجيل.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QuickSharePage,
});

type PlatformItem = {
  id: SharePlatform;
  label: string;
  image?: string;
  icon?: typeof TiktokColorIcon;
};

const platforms: PlatformItem[] = [
  { id: "whatsapp", label: "واتساب", image: whatsappIcon.url },
  { id: "telegram", label: "تيليجرام", image: telegramIcon.url },
  { id: "x", label: "منصة X", image: xIcon.url },
  { id: "instagram", label: "إنستغرام", image: instagramIcon.url },
  { id: "facebook", label: "فيسبوك", image: facebookIcon.url },
  { id: "tiktok", label: "تيك توك", icon: TiktokColorIcon },
  { id: "snapchat", label: "سناب شات", image: snapchatIcon.url },
  { id: "linkedin", label: "لينكد إن", image: linkedinIcon.url },
  { id: "email", label: "البريد الإلكتروني", image: emailIcon.url },
];

/** منصات تُخفى في نسخة الكمبيوتر فقط */
const mobileOnlyPlatforms: SharePlatform[] = ["instagram", "tiktok", "snapchat"];

const ad = quickSharePageAd;

function CopyField({
  value,
  label,
  emptyMessage,
}: {
  value: string;
  label: string;
  emptyMessage?: string;
}) {
  if (!value.trim()) {
    return (
      <div className="space-y-3 rounded-3xl border border-border bg-card p-5 shadow-sm">
        <h3 className="text-base font-bold text-navy">{label}</h3>
        <p className="rounded-2xl border border-border bg-muted/50 px-4 py-3 text-sm font-bold text-muted-foreground">
          {emptyMessage ?? "غير متاح"}
        </p>
      </div>
    );
  }
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`تم نسخ ${label}`);
    } catch {
      toast.error("تعذر النسخ");
    }
  };

  return (
    <div className="space-y-3 rounded-3xl border border-border bg-card p-5 shadow-sm">
      <h3 className="text-base font-bold text-navy">{label}</h3>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-border bg-muted/50 px-4 py-3">
          <p dir="ltr" className="truncate text-sm font-bold text-navy">
            {value}
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-brand px-5 py-3 text-sm font-black text-primary-foreground transition-colors hover:bg-navy"
        >
          <Copy size={18} />
          نسخ
        </button>
      </div>
    </div>
  );
}

function QuickSharePage() {
  const [sharing, setSharing] = useState<SharePlatform | null>(null);
  const [isMobile, setIsMobile] = useState(true);

  useEffect(() => {
    setIsMobile(isMobileDevice());
  }, []);

  const visiblePlatforms = isMobile
    ? platforms
    : platforms.filter((p) => !mobileOnlyPlatforms.includes(p.id));

  const handleShare = async (platform: PlatformItem) => {
    setSharing(platform.id);
    const toastId = toast.loading(`جاري تجهيز الإعلان للمشاركة عبر ${platform.label}`);
    try {
      const result = await shareAd(platform.id, ad);
      switch (result.kind) {
        case "native":
        case "opened":
          toast.success(`تم تجهيز الإعلان للمشاركة عبر ${platform.label}`, { id: toastId });
          break;
        case "manual":
          toast.success(
            result.detail ??
              `تم تجهيز الإعلان: تم نسخ النص وتنزيل الصورة، أكمل النشر داخل ${platform.label}`,
            { id: toastId },
          );
          break;
        case "cancelled":
          toast.dismiss(toastId);
          break;
        default:
          toast.error(result.message || "تعذر تجهيز الإعلان للمشاركة", { id: toastId });
      }
    } finally {
      setSharing(null);
    }
  };

  return (
    <section className="animate-in fade-in slide-in-from-bottom-2 space-y-5 duration-500">
      {/* العنوان والوصف */}
      <header className="flex flex-wrap items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
          <Share2 size={24} />
        </span>
        <div className="min-w-0 flex-1 text-right">
          <h1 className="truncate text-2xl font-black text-navy sm:text-3xl">
            نشر الإعلانات السريع
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            شارك الإعلان عبر مواقع التواصل الاجتماعي واحصل على مكافأة مالية عند كل عملية تسجيل.
          </p>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Link
            to="/dashboard/ads"
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[#006BFE] bg-white px-3 text-xs font-black text-[#006BFE] transition-all duration-200 hover:border-[#FF0000] hover:bg-[#FF0000] hover:text-white sm:flex-none sm:px-4 sm:text-sm"
          >
            <List size={18} className="shrink-0" />
            <span className="whitespace-nowrap">اختيار إعلان آخر</span>
          </Link>
          <Link
            to="/dashboard/pro-share"
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#081952] px-3 text-xs font-black text-white transition-all duration-200 hover:bg-[#0773FA] sm:flex-none sm:px-4 sm:text-sm"
          >
            <Rocket size={18} className="shrink-0" />
            <span className="whitespace-nowrap">النشر الاحترافي</span>
          </Link>
        </div>
      </header>

      {/* البطاقة الكبيرة الرئيسية — 3 أعمدة */}
      <div className="overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-card sm:p-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr_200px] lg:gap-4 xl:grid-cols-[280px_1fr_220px]">
          {/* العمود الأول — معلومات البرنامج (يمين في RTL) */}
          <div className="order-2 flex flex-col justify-between gap-5 lg:order-1 lg:border-l lg:border-border lg:pl-4">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1.5 text-sm font-black text-emerald-700">
                <CheckCircle2 size={18} />
                متاح للنشر
              </div>

              <h2 className="text-lg font-black leading-snug text-navy">
                {ad.title}
              </h2>

              <div className="space-y-3 text-sm font-bold text-navy">
                <span className="flex items-center gap-2">
                  <Globe size={18} className="shrink-0 text-brand" />
                  {ad.trainingMode} - {ad.location}
                </span>
                <span className="flex items-center gap-2">
                  <User size={18} className="shrink-0 text-brand" />
                  الفئة المستهدفة {ad.targetAudience}
                </span>
                <span className="flex items-center gap-2">
                  <Users size={18} className="shrink-0 text-brand" />
                  الفئة العمرية 18 إلى 40 عام
                </span>
              </div>
            </div>

            {/* بطاقات الأسعار */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border bg-muted/40 p-3 text-center">
                <div className="mb-1 flex items-center justify-center gap-1.5 text-xs font-bold text-muted-foreground">
                  <Banknote size={14} className="text-brand" />
                  الرسوم كاش
                </div>
                <p className="text-base font-black text-navy sm:text-lg">
                  {ad.cashFee.toLocaleString("en-US")} ريال
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-muted/40 p-3 text-center">
                <div className="mb-1 flex items-center justify-center gap-1.5 text-xs font-bold text-muted-foreground">
                  <Gift size={14} className="text-brand" />
                  المكافأة لكل تسجيل
                </div>
                <p className="text-base font-black text-red-600 sm:text-lg">
                  {quickShareDisplayedReward(ad.rewardPerRegistration)} ريال
                </p>
              </div>
            </div>
          </div>

          {/* العمود الثاني — صورة الإعلان (وسط) */}
          <div className="order-1 flex items-center justify-center lg:order-2">
            <img
              src={ad.imagePortraitUrl}
              alt={`إعلان ${ad.title}`}
              width={1080}
              height={1920}
              className="h-auto max-h-[520px] w-auto max-w-full border border-ad-frame-border object-contain sm:max-h-[640px] lg:max-h-[560px]"
            />
          </div>

          {/* العمود الثالث — مشاركة الإعلان (يسار في RTL) */}
          <div className="order-3 lg:border-r lg:border-border lg:pr-4">
            <h3 className="mb-4 text-center text-base font-black text-navy lg:text-right">
              شارك الإعلان
            </h3>
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-8 sm:gap-3 lg:flex lg:flex-col lg:gap-2.5">
              {visiblePlatforms.map((platform) => {
                const Icon = platform.icon;
                return (
                  <button
                    key={platform.label}
                    type="button"
                    disabled={sharing !== null}
                    onClick={() => handleShare(platform)}
                    className="group flex flex-col items-center gap-2 rounded-2xl border border-border p-3 transition-all duration-200 hover:border-brand/40 hover:bg-muted/40 sm:gap-1.5 sm:p-2 lg:flex-row lg:rounded-full lg:p-1.5"
                  >
                    {platform.image ? (
                      <img
                        src={platform.image}
                        alt={platform.label}
                        className="size-14 shrink-0 rounded-full object-cover shadow-sm transition-transform duration-200 group-hover:scale-110 sm:size-10"
                      />
                    ) : Icon ? (
                      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white shadow-sm transition-transform duration-200 group-hover:scale-110 sm:size-10">
                        <Icon size={1} className="h-10 w-10 sm:h-9 sm:w-9" />
                      </span>
                    ) : null}
                    <span className="text-center text-sm font-bold text-navy sm:text-xs lg:text-right">
                      {platform.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* رابط الإحالة وكود الخصم */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <CopyField value={ad.baseReferralLink} label="رابط الإحالة" />
        <CopyField value={quickSharePageShortLink} label="رابط الإحالة المختصر" />
        <CopyField
          value={ad.discountCode}
          label="كود الإحالة"
          emptyMessage="لا يوجد كود خصم لهذا الإعلان"
        />
      </div>
    </section>
  );
}
