import { useState, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Mail, Send, Upload, X, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard/contact")({
  head: () => ({
    meta: [
      { title: "تواصل معنا | لوحة تحكم مكافآتي" },
      { name: "description", content: "تواصل مع فريق دعم مكافآتي." },
      { property: "og:title", content: "تواصل معنا | لوحة تحكم مكافآتي" },
      { property: "og:description", content: "تواصل مع فريق دعم مكافآتي." },
    ],
  }),
  component: ContactPage,
});

const inquiryOptions = [
  "استفسار عام",
  "استفسار عن المكافآت",
  "استفسار عن العملاء",
  "استفسار عن البرامج",
  "مشكلة تقنية",
  "اقتراح أو شكوى",
];

type FormState = {
  name: string;
  membershipNumber: string;
  email: string;
  phone: string;
  inquiryType: string;
  subject: string;
  message: string;
  file: File | null;
};

const initialForm: FormState = {
  name: "",
  membershipNumber: "",
  email: "",
  phone: "",
  inquiryType: "",
  subject: "",
  message: "",
  file: null,
};

type ValidatedField = "name" | "email" | "phone" | "inquiryType" | "subject" | "message";
type FieldErrors = Partial<Record<ValidatedField | "file", string | undefined>>;

const validatedFields: ValidatedField[] = [
  "name",
  "email",
  "phone",
  "inquiryType",
  "subject",
  "message",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedExtensions = ["pdf", "png", "jpg", "jpeg"];

function validateField(field: ValidatedField, form: FormState): string | undefined {
  const value = form[field].trim();
  switch (field) {
    case "name":
      return value ? undefined : "يرجى إدخال الاسم الكامل";
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? undefined : "يرجى إدخال بريد إلكتروني صحيح";
    case "phone":
      return /^05[0-9]{8}$/.test(value) ? undefined : "يرجى إدخال رقم جوال صحيح";
    case "inquiryType":
      return value ? undefined : "يرجى اختيار نوع الاستفسار";
    case "subject":
      return value ? undefined : "يرجى إدخال موضوع الرسالة";
    case "message":
      return value ? undefined : "يرجى كتابة الرسالة";
  }
}

function validateFile(file: File): string | undefined {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!allowedExtensions.includes(extension))
    return "نوع الملف غير مدعوم. يرجى اختيار ملف PDF أو PNG أو JPG";
  if (file.size > MAX_FILE_SIZE) return "حجم الملف يتجاوز 5 ميغابايت. يرجى اختيار ملف أصغر";
  return undefined;
}

function FieldError({ id, message }: { id: string; message?: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} dir="rtl" role="alert" className="text-right text-xs font-bold text-destructive">
      {message}
    </p>
  );
}

function ContactPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateField = <K extends ValidatedField>(field: K, value: FormState[K]) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, next) }));
    }
  };

  const handleFileChange = (file: File | null) => {
    const fileError = file ? validateFile(file) : undefined;
    if (fileError) {
      setErrors((prev) => ({ ...prev, file: fileError }));
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setErrors((prev) => ({ ...prev, file: undefined }));
    setForm((prev) => ({ ...prev, file }));
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    handleFileChange(file);
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FieldErrors = { file: errors.file };
    for (const field of validatedFields) nextErrors[field] = validateField(field, form);
    setErrors(nextErrors);
    const firstInvalid = validatedFields.find((field) => nextErrors[field]);
    if (firstInvalid) document.getElementById(firstInvalid)?.focus();
  };

  const removeFile = () => {
    setForm((prev) => ({ ...prev, file: null }));
    setErrors((prev) => ({ ...prev, file: undefined }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <section className="animate-in fade-in slide-in-from-bottom-2 space-y-5 duration-500">
      <div className="flex items-center gap-3 text-right">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-primary-foreground">
          <Mail size={22} />
        </span>
        <div>
          <h1 className="text-2xl font-black text-navy sm:text-3xl">تواصل معنا</h1>
          <p className="mt-1 text-sm text-muted-foreground">تواصل مع فريق دعم مكافأتي.</p>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-card p-4 shadow-card sm:p-6 lg:p-8">
        <div className="mb-6 text-right">
          <h2 className="text-xl font-black text-navy sm:text-2xl">أرسل لنا رسالة</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            يرجى تعبئة النموذج وسيتم الرد عليك في أقرب وقت.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2 text-right">
              <Label htmlFor="name" className="text-sm font-bold text-navy">
                الاسم <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="أدخل اسمك الكامل"
                className="h-11 rounded-xl border-border bg-background text-right text-sm font-medium text-navy placeholder:text-muted-foreground focus-visible:ring-brand"
              />
              <FieldError id="name-error" message={errors.name} />
            </div>

            <div className="space-y-2 text-right">
              <Label htmlFor="membershipNumber" className="text-sm font-bold text-navy">
                رقم العضوية <span className="text-muted-foreground font-normal">(اختياري)</span>
              </Label>
              <Input
                id="membershipNumber"
                value={form.membershipNumber}
                onChange={(e) => setForm((prev) => ({ ...prev, membershipNumber: e.target.value }))}
                placeholder="أدخل رقم العضوية"
                className="h-11 rounded-xl border-border bg-background text-right text-sm font-medium text-navy placeholder:text-muted-foreground focus-visible:ring-brand"
              />
            </div>

            <div className="space-y-2 text-right">
              <Label htmlFor="email" className="text-sm font-bold text-navy">
                البريد الإلكتروني <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="أدخل بريدك الإلكتروني"
                className="h-11 rounded-xl border-border bg-background text-right text-sm font-medium text-navy placeholder:text-muted-foreground focus-visible:ring-brand"
              />
              <FieldError id="email-error" message={errors.email} />
            </div>

            <div className="space-y-2 text-right">
              <Label htmlFor="phone" className="text-sm font-bold text-navy">
                رقم الجوال <span className="text-destructive">*</span>
              </Label>
              <Input
                id="phone"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "phone-error" : undefined}
                type="tel"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="05XXXXXXXX"
                className="h-11 rounded-xl border-border bg-background text-right text-sm font-medium text-navy placeholder:text-muted-foreground focus-visible:ring-brand"
              />
              <FieldError id="phone-error" message={errors.phone} />
            </div>

            <div className="space-y-2 text-right sm:col-span-2 lg:col-span-2">
              <Label htmlFor="inquiryType" className="text-sm font-bold text-navy">
                نوع الاستفسار <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <select
                  id="inquiryType"
                  aria-invalid={Boolean(errors.inquiryType)}
                  aria-describedby={errors.inquiryType ? "inquiryType-error" : undefined}
                  value={form.inquiryType}
                  onChange={(e) => updateField("inquiryType", e.target.value)}
                  className="flex h-11 w-full appearance-none rounded-xl border border-border bg-background px-3 py-2 text-right text-sm font-medium text-navy outline-none transition-colors focus:border-brand focus:ring-1 focus:ring-brand"
                >
                  <option value="" disabled>
                    اختر نوع الاستفسار
                  </option>
                  {inquiryOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
              </div>
              <FieldError id="inquiryType-error" message={errors.inquiryType} />
            </div>
          </div>

          <div className="space-y-2 text-right">
            <Label htmlFor="subject" className="text-sm font-bold text-navy">
              موضوع الرسالة <span className="text-destructive">*</span>
            </Label>
            <Input
              id="subject"
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={errors.subject ? "subject-error" : undefined}
              value={form.subject}
              onChange={(e) => updateField("subject", e.target.value)}
              placeholder="أدخل موضوع الرسالة"
              className="h-11 rounded-xl border-border bg-background text-right text-sm font-medium text-navy placeholder:text-muted-foreground focus-visible:ring-brand"
            />
            <FieldError id="subject-error" message={errors.subject} />
          </div>

          <div className="space-y-2 text-right">
            <Label htmlFor="message" className="text-sm font-bold text-navy">
              الرسالة <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="message"
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "message-error" : undefined}
              value={form.message}
              onChange={(e) => updateField("message", e.target.value)}
              placeholder="اكتب رسالتك هنا بالتفصيل..."
              rows={5}
              className="min-h-[140px] rounded-xl border-border bg-background text-right text-sm font-medium text-navy placeholder:text-muted-foreground focus-visible:ring-brand"
            />
            <FieldError id="message-error" message={errors.message} />
          </div>

          <div className="flex flex-col items-stretch justify-between gap-4 lg:flex-row lg:items-end">
            <div className="flex-1 space-y-2 text-right">
              <Label className="text-sm font-bold text-navy">
                إرفاق ملف <span className="text-muted-foreground font-normal">(اختياري)</span>
              </Label>
              <div
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                  isDragging
                    ? "border-brand bg-brand-soft/50"
                    : "border-border bg-background hover:border-brand/50 hover:bg-brand-soft/30"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-2">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <Upload size={20} />
                  </span>
                  <p className="text-sm font-bold text-navy">انقر لإرفاق ملف أو اسحب الملف هنا</p>
                  <p className="text-xs text-muted-foreground">
                    الملفات المسموحة: PDF, PNG, JPG (الحد الأقصى 5MB)
                  </p>
                </div>
              </div>

              <FieldError id="file-error" message={errors.file} />

              {form.file && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-border bg-brand-soft/30 px-4 py-2.5 animate-in fade-in duration-200">
                  <span className="min-w-0 truncate text-sm font-bold text-navy">
                    {form.file.name}
                  </span>
                  <button
                    type="button"
                    onClick={removeFile}
                    className="shrink-0 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    aria-label="إزالة الملف"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>

            <div className="flex shrink-0 justify-start lg:justify-end">
              <Button
                type="submit"
                className="h-12 gap-2 rounded-2xl bg-navy-deep px-8 text-sm font-bold text-primary-foreground transition-colors hover:bg-navy"
              >
                <Send size={18} />
                إرسال الرسالة
              </Button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
