import { createFileRoute } from "@tanstack/react-router";
import { TempLoginForm } from "@/components/auth/TempLoginForm";

export const Route = createFileRoute("/protect")({
  head: () => ({
    meta: [
      { title: "تسجيل الدخول | مكافآتي" },
      { name: "description", content: "صفحة تسجيل الدخول إلى منصة مكافآتي للتسويق بالعمولة." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "تسجيل الدخول | مكافآتي" },
      { property: "og:description", content: "صفحة تسجيل الدخول إلى منصة مكافآتي للتسويق بالعمولة." },
    ],
  }),
  component: TempLoginForm,
});
