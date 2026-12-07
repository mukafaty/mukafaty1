import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import {
  Share2,
  CheckCircle2,
  MapPin,
  User,
  Users,
  Banknote,
  Gift,
  Link2,
  Image as ImageIcon,
  Video,
  FileText,
  ChevronLeft,
  Globe,
  Copy,
  Download,
  Play,
  Rocket,
  List,
} from "lucide-react";
import {
  professionalShareData,
  referralLinks,
  adDownloadSizes,
  videoDownloads,
  proSharePlatforms,
  proShareAdData,
  type ProSharePlatform,
} from "@/data/proShareAd";
import type { SharePlatform } from "@/data/quickShareAd";
import { shareAd } from "@/lib/shareAd";
import { toast } from "sonner";
import { TiktokColorIcon } from "@/components/dashboard/SocialIcons";
const linkedinIcon = { url: "/images/social/linkedin.png" } as const;
const whatsappIcon = { url: "/images/social/whatsapp.jpg" } as const;
const telegramIcon = { url: "/images/social/telegram.jpg" } as const;
const xIcon = { url: "/images/social/x.jpg" } as const;
const instagramIcon = { url: "/images/social/instagram.jpg" } as const;
const facebookIcon = { url: "/images/social/facebook.jpg" } as const;
const snapchatIcon = { url: "/images/social/snapchat.jpg" } as const;
const emailIcon = { url: "/images/social/email.png" } as const;

const platformIcons: Partial<Record<string, string>> = {
  whatsapp: whatsappIcon.url,
  telegram: telegramIcon.url,
  snapchat: snapchatIcon.url,
  instagram: instagramIcon.url,
  facebook: facebookIcon.url,
  x: xIcon.url,
  linkedin: linkedinIcon.url,
  email: emailIcon.url,
};

function PlatformCard({ platform }: { platform: ProSharePlatform }) {
  const iconUrl = platformIcons[platform.id];
  const [sharing, setSharing] = useState(false);

  /** نفس منطق المشاركة المستخدم في صفحة النشر السريع */
  const handleShare = async () => {
    setSharing(true);
    const toastId = toast.loading(`جاري تجهيز الإعلان للمشاركة عبر ${platform.label}`);
    try {
      const result = await shareAd(platform.id as SharePlatform, proShareAdData);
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
      setSharing(false);
    }
  };

  return (
    <button
      type="button"
      disabled={sharing}
      onClick={() => void handleShare()}
      className="group flex h-full flex-col items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md"
      aria-label={`النشر عبر ${platform.label}`}
    >
      <span className="grid size-12 place-items-center overflow-hidden rounded-full border border-border bg-card">
        {iconUrl ? (
          <img src={iconUrl} alt="" className="size-full object-cover" />
        ) : (
          <TiktokColorIcon size={26} />
        )}
      </span>
      <span className="text-xs font-black text-navy">{platform.label}</span>
      <span className="min-h-4 text-[10px] font-bold text-brand">
        {platform.note ? `( ${platform.note} )` : ""}
      </span>
      <span className="grid size-6 place-items-center rounded-full bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-primary-foreground">
        <ChevronLeft size={14} />
      </span>
    </button>
  );
}

export const Route = createFileRoute("/dashboard/pro-share")({
  head: () => ({
    meta: [
      { title: "النشر الاحترافي | لوحة تحكم مكافآتي" },
      {
        name: "description",
        content: "شارك الإعلان بسهولة عبر مختلف منصات التواصل الاجتماعي.",
      },
      { property: "og:title", content: "النشر الاحترافي | لوحة تحكم مكافآتي" },
      {
        property: "og:description",
        content: "شارك الإعلان بسهولة عبر مختلف منصات التواصل الاجتماعي.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProSharePage,
});

function ActionCard({
  icon: Icon,
  title,
  description,
  targetId,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  description: string;
  targetId: string;
}) {
  return (
    <a
      href={`#${targetId}`}
      onClick={(event) => {
        event.preventDefault();
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      }}
      className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-muted/30 p-4 transition-all duration-200 lg:hover:border-[#006BFE] lg:hover:bg-[#E8F2FF] lg:hover:shadow-sm"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand transition-colors duration-200 lg:group-hover:bg-[#D5E8FF]">
          <Icon size={20} />
        </span>
        <div>
          <h4 className="text-sm font-black text-navy transition-colors duration-200 lg:group-hover:text-red-600">
            {title}
          </h4>
          <p className="mt-0.5 text-xs font-medium text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      <ChevronLeft
        size={18}
        className="shrink-0 text-muted-foreground transition-colors duration-200 lg:group-hover:text-brand"
      />
    </a>
  );
}

function ShareAdCard() {
  return (
    <a
      href="#ready-to-publish"
      onClick={(e) => {
        e.preventDefault();
        const target = document.getElementById("ready-to-publish");
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      }}
      className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-200 lg:hover:border-[#006BFE] lg:hover:bg-[#E8F2FF] lg:hover:shadow-md"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand transition-colors duration-200 lg:group-hover:bg-[#D5E8FF]">
          <Share2 size={20} />
        </span>
        <div>
          <h4 className="text-sm font-black text-navy transition-colors duration-200 lg:group-hover:text-red-600">
            شارك الإعلان
          </h4>
          <p className="mt-0.5 text-xs font-medium text-muted-foreground">
            حمِّل المحتوى المناسب لكل منصة ثم اضغط على المنصة المناسبة أسفل الصفحة
          </p>
        </div>
      </div>
      <ChevronLeft
        size={18}
        className="shrink-0 text-muted-foreground transition-colors duration-200 lg:group-hover:text-brand"
      />
    </a>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 text-sm font-bold text-navy">
      <Icon size={18} className="shrink-0 text-brand" />
      <span className="text-muted-foreground">{label}</span>
      <span className="mr-1">{value}</span>
    </div>
  );
}

async function copyToClipboard(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }
}

function CopyButton({
  value,
  label,
  className,
  showIcon = false,
  successMessage = "تم النسخ إلى الحافظة",
}: {
  value: string;
  label: string;
  className: string;
  showIcon?: boolean;
  successMessage?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const succeeded = await copyToClipboard(value);
    if (!succeeded) return;

    setCopied(true);
    toast.success(successMessage);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button type="button" onClick={() => void handleCopy()} className={className}>
      {showIcon && (copied ? <CheckCircle2 size={14} /> : <Copy size={14} />)}
      {copied ? "تم النسخ" : label}
    </button>
  );
}

function triggerDownload(url: string, filename: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

function ReferralLinkCard({
  title,
  value,
  isDiscount = false,
}: {
  title: string;
  value: string;
  isDiscount?: boolean;
}) {
  if (isDiscount && !value.trim()) {
    return (
      <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <h3 className="text-center text-sm font-black text-navy">{title}</h3>
        <p className="rounded-2xl bg-[#F0F7FF] p-3 text-center text-xs font-bold text-muted-foreground">
          لا يوجد كود خصم لهذا الإعلان
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <h3 className="text-center text-sm font-black text-navy">{title}</h3>
      <div className="flex items-center gap-2 rounded-2xl bg-[#F0F7FF] p-2">
        <input
          aria-label={title}
          dir={isDiscount ? "ltr" : undefined}
          type="text"
          readOnly
          value={value}
          className="min-w-0 flex-1 truncate bg-transparent px-2 text-right text-[11px] font-bold text-navy outline-none sm:text-xs"
        />
        <CopyButton
          value={value}
          label="نسخ"
          showIcon
          successMessage={isDiscount ? "تم نسخ كود الخصم" : "تم النسخ إلى الحافظة"}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#006BFE] px-4 py-2.5 text-xs font-black text-white transition-colors hover:bg-[#0058D4]"
        />
      </div>
    </div>
  );
}

function AdDownloadCard({
  title,
  width,
  height,
  aspectRatio,
  description,
  previewImage,
  fileUrl,
}: {
  title: string;
  width: number;
  height: number;
  aspectRatio: string;
  description: string;
  previewImage: string;
  fileUrl: string;
}) {
  return (
    <div className="flex h-full flex-col gap-3 rounded-3xl border border-border bg-[#F7F8FD] p-4 shadow-sm sm:p-5">
      <div className="flex flex-1 items-start justify-between gap-2">
        <div className="min-w-0 flex-1 text-right">
          <h3 className="text-base font-black text-navy">{title}</h3>
          <p dir="ltr" className="mt-0.5 text-xs font-bold text-muted-foreground">
            ( {width} × {height} )
          </p>
          <p className="mt-2 whitespace-pre-line text-xs font-medium leading-relaxed text-navy">
            {description}
          </p>
        </div>
        <div className="shrink-0 overflow-hidden rounded-xl border border-border bg-muted/20">
          <img
            src={previewImage}
            alt={`معاينة إعلان ${title}`}
            className="size-20 object-cover sm:size-24"
          />
        </div>
      </div>
      <button
        type="button"
        onClick={() => triggerDownload(fileUrl, `ad-${title}-${width}x${height}.jpg`)}
        className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#006BFE] px-4 py-3 text-sm font-black text-white transition-colors hover:bg-[#FF0000]"
      >
        <Download size={16} />
        تحميل الإعلان
      </button>
    </div>
  );
}

function VideoCard({
  title,
  duration,
  width,
  height,
  aspectRatio,
  description,
  previewImage,
  previewVideoUrl,
  fileUrl,
}: {
  title: string;
  duration: string;
  width: number;
  height: number;
  aspectRatio: string;
  description: string;
  previewImage: string;
  previewVideoUrl: string;
  fileUrl: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlayback = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      await video.play();
    } else {
      video.pause();
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-border bg-[#F7F8FD] p-4 shadow-sm sm:p-5">
      <div className="relative shrink-0 overflow-hidden rounded-xl border border-border bg-muted/20">
        <video
          ref={videoRef}
          src={previewVideoUrl}
          poster={previewImage}
          preload="metadata"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          aria-label={`معاينة ${title}`}
          className="aspect-video w-full object-cover"
        />
        <button
          type="button"
          onClick={togglePlayback}
          className={`absolute inset-0 grid place-items-center transition-colors ${isPlaying ? "bg-black/0 opacity-0 hover:bg-black/20 hover:opacity-100" : "bg-black/20 hover:bg-black/30"}`}
          aria-label={isPlaying ? `إيقاف ${title}` : `تشغيل ${title}`}
        >
          <span className="grid size-12 place-items-center rounded-full bg-white/90 text-brand shadow-lg backdrop-blur-sm">
            <Play size={22} fill="currentColor" />
          </span>
        </button>
        <span className="absolute bottom-2 right-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-black text-white">
          {duration}
        </span>
      </div>

      <div className="flex flex-1 flex-col text-right">
        <h3 className="text-base font-black text-navy">{title}</h3>
        <p dir="ltr" className="mt-0.5 text-xs font-bold text-muted-foreground">
          المقاس: {aspectRatio} ( {width} × {height} )
        </p>
        <p className="mt-2 flex-1 whitespace-pre-line text-xs font-medium leading-relaxed text-navy">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => triggerDownload(fileUrl, `video-${title}.mp4`)}
        className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#006BFE] px-4 py-3 text-sm font-black text-white transition-colors hover:bg-[#FF0000]"
      >
        <Download size={16} />
        تحميل الفيديو
      </button>
    </div>
  );
}

function ProSharePage() {
  const ad = professionalShareData;
  const xText = ad.xText;

  return (
    <section className="animate-in fade-in slide-in-from-bottom-2 space-y-5 duration-500">
      {/* العنوان والوصف */}
      <header className="flex flex-wrap items-center gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
          <Share2 size={24} />
        </span>
        <div className="min-w-0 flex-1 text-right">
          <h1 className="truncate text-2xl font-black text-navy sm:text-3xl">
            النشر الاحترافي
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            شارك الإعلان بسهولة عبر مختلف منصات التواصل الاجتماعي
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
            to="/dashboard/quick-share"
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-[#081952] px-3 text-xs font-black text-white transition-all duration-200 hover:bg-[#0773FA] sm:flex-none sm:px-4 sm:text-sm"
          >
            <Rocket size={18} className="shrink-0" />
            <span className="whitespace-nowrap">النشر السريع</span>
          </Link>
        </div>
      </header>

      {/* البطاقة الرئيسية — 3 أعمدة */}
      <div className="overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-card sm:p-5 lg:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
          {/* العمود الأيمن — معلومات الإعلان */}
          <div className="order-1 flex flex-col gap-5 lg:order-1 lg:border-l lg:border-border lg:pl-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1.5 text-sm font-black text-emerald-700">
                <CheckCircle2 size={18} />
                متاح للنشر
              </div>

              <h2 className="text-lg font-black leading-snug text-navy">
                {ad.programName}
              </h2>

              <div className="space-y-3">
                <InfoRow icon={MapPin} label="المدينة" value={ad.location} />
                <InfoRow
                  icon={User}
                  label="الفئة المستهدفة"
                  value={ad.targetAudience}
                />
                <InfoRow
                  icon={Users}
                  label="الفئة العمرية"
                  value={ad.ageRange}
                />
              </div>
            </div>

            {/* بطاقات الرسوم والمكافأة */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-muted/40 p-4 text-center">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                  <Banknote size={14} className="text-brand" />
                  الرسوم كاش
                </div>
                <p className="text-base font-black text-navy sm:text-lg">
                  {ad.cashFee}
                </p>
              </div>
              <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-muted/40 p-4 text-center">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                  <Gift size={14} className="text-brand" />
                  المكافأة لكل تسجيل
                </div>
                <p className="text-base font-black text-red-600 sm:text-lg">
                  {ad.commission}
                </p>
              </div>
            </div>

            {/* بطاقات الإجراءات الثلاث */}
            <div id="referral-section" className="space-y-3">
              <ActionCard
                icon={Link2}
                title="رابط الإحالة"
                description="نسخ رابط الإحالة أو الرابط المختصر"
                targetId="referral-links"
              />
              <ActionCard
                icon={ImageIcon}
                title="تحميل الإعلان"
                description="اختر حجم الإعلان المناسب للمنصة التي ترغب بالنشر عليها"
                targetId="ad-downloads"
              />
              <ActionCard
                icon={Video}
                title="تحميل فيديو"
                description="حمّل فيديو الإعلان واستخدمه في منصات التواصل الاجتماعي"
                targetId="video-downloads"
              />
            </div>
          </div>

          {/* العمود الأوسط — النصوص التسويقية */}
          <div className="order-2 flex flex-col gap-5 lg:order-2 lg:border-l lg:border-border lg:pl-6">
            <div className="flex items-center gap-2 text-lg font-black text-navy">
              <FileText size={22} className="text-brand" />
              النصوص التسويقية
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-navy">نص الإعلان</label>
              <div className="h-[180px] overflow-y-auto rounded-2xl border border-border bg-muted/30 p-4 text-right text-sm leading-7 text-navy break-words lg:h-[220px]">
                {ad.marketingText.split("\n").map((line, i) => (
                  <p key={i} className={line.startsWith("✓") ? "font-bold" : ""}>
                    {line}
                  </p>
                ))}
              </div>
              <div className="flex justify-center">
                <CopyButton
                  value={ad.marketingText}
                  label="نسخ النص"
                  className="inline-flex w-40 items-center justify-center gap-2 rounded-2xl bg-brand px-5 py-3 text-sm font-black text-primary-foreground transition-colors hover:bg-[#FF0000] hover:text-white"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-navy">
                نص خاص بمنصة X
              </label>
              <div className="h-[120px] overflow-y-auto rounded-2xl border border-border bg-muted/30 p-4 text-right text-sm leading-7 text-navy break-words lg:h-[160px]">
                {xText.split("\n").map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <div className="relative flex items-center justify-center">
                <CopyButton
                  value={xText}
                  label="نسخ نص X"
                  className="inline-flex w-40 items-center justify-center gap-2 rounded-2xl bg-brand px-5 py-3 text-sm font-black text-primary-foreground transition-colors hover:bg-[#FF0000] hover:text-white"
                />
                <span
                  dir="ltr"
                  className="absolute left-0 shrink-0 text-xs font-bold text-muted-foreground"
                >
                  124 / 280
                </span>
              </div>
            </div>
          </div>

          {/* العمود الأيسر — صورة الإعلان وبطاقة المشاركة */}
          <div className="order-3 flex flex-col gap-5 lg:order-3">
            <div className="flex justify-center bg-muted/20 p-3">
              <img
                src={ad.mainAdImage}
                alt="إعلان دبلوم إدارة الموارد البشرية"
                width={1080}
                height={1920}
                className="h-auto max-h-[520px] w-auto max-w-full border border-ad-frame-border object-contain sm:max-h-[640px] lg:max-h-[480px]"
              />
            </div>

            {/* بطاقة مشاركة الإعلان */}
            <ShareAdCard />
          </div>
        </div>
      </div>

      {/* قسم روابط الإحالة */}
      <div
        id="referral-links"
        className="scroll-mt-5 overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-card sm:p-5 lg:p-6"
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {referralLinks.map((link) => (
            <ReferralLinkCard
              key={link.id}
              title={link.id === "discount-code" ? "كود الإحالة" : link.title}
              value={link.value}
              isDiscount={link.id === "discount-code"}
            />
          ))}
        </div>
      </div>

      {/* قسم تحميل الإعلان */}
      <div
        id="ad-downloads"
        className="scroll-mt-5 overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-card sm:p-5 lg:p-6"
      >
        <div className="mb-5 flex items-center gap-2 text-lg font-black text-navy">
          <ImageIcon size={22} className="text-brand" />
          تحميل الإعلان
        </div>
        <p className="mb-5 text-sm font-medium text-muted-foreground">
          اختر حجم الإعلان المناسب للمنصة التي ترغب بالنشر عليها
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {adDownloadSizes.map((size) => (
            <AdDownloadCard
              key={size.id}
              title={size.title}
              width={size.width}
              height={size.height}
              aspectRatio={size.aspectRatio}
              description={size.description}
              previewImage={size.previewImage}
              fileUrl={size.fileUrl}
            />
          ))}
        </div>
      </div>

      {/* قسم تحميل الفيديوهات */}
      <div
        id="video-downloads"
        className="scroll-mt-5 overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-card sm:p-5 lg:p-6"
      >
        <div className="mb-5 flex items-center gap-2 text-lg font-black text-navy">
          <Video size={22} className="text-brand" />
          تحميل الفيديوهات
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {videoDownloads.map((video) => (
            <VideoCard
              key={video.id}
              title={video.title}
              duration={video.duration}
              width={video.width}
              height={video.height}
              aspectRatio={video.aspectRatio}
              description={video.description}
              previewImage={video.previewImage}
              previewVideoUrl={video.previewVideoUrl}
              fileUrl={video.fileUrl}
            />
          ))}
        </div>
      </div>

      {/* قسم جاهز للنشر */}
      <div
        id="ready-to-publish"
        className="scroll-mt-5 overflow-hidden rounded-3xl border border-border bg-card p-4 shadow-card sm:p-5 lg:p-6"
      >
        <div className="text-right">
          <h2 className="text-lg font-black text-navy">جاهز للنشر 🚀</h2>
          <p className="mt-1 text-sm font-medium text-muted-foreground">
            اختر المنصة التي تريد النشر عليها، حمّل المحتوى المناسب لكل منصة، انشر الآن وحقق المزيد من الأرباح
          </p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 rounded-3xl bg-[#F7F8FD] p-3 sm:grid-cols-5 sm:p-4 lg:grid-cols-9">
          {proSharePlatforms.map((platform) => (
            <PlatformCard key={platform.id} platform={platform} />
          ))}
        </div>
      </div>
    </section>
  );
}
