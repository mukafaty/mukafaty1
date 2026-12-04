import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function MarketerField({
  label,
  value,
  type = "text",
  options,
  required = false,
  locked = false,
  dir,
  idKey,
}: {
  label: string;
  value: string;
  type?: string;
  options?: readonly string[];
  required?: boolean;
  locked?: boolean;
  dir?: "ltr" | "rtl";
  idKey?: string;
}) {
  const id = `marketer-${idKey ?? label}`;
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-xs font-bold">
        {label} {required && <span className="text-admin-red">*</span>}
      </label>
      {options ? (
        <Select value={value} disabled>
          <SelectTrigger
            id={id}
            dir="rtl"
            className="h-10 w-full rounded-lg bg-admin-canvas disabled:opacity-100"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent dir="rtl">
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          id={id}
          type={type}
          value={value}
          readOnly
          dir={dir}
          autoComplete="off"
          className={`h-10 rounded-lg ${locked ? "bg-muted" : "bg-admin-canvas"} border-admin-navy/5`}
        />
      )}
    </div>
  );
}
