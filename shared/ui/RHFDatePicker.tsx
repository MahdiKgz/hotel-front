"use client";
import { Controller, type FieldValues, type RegisterOptions } from "react-hook-form";
import PersianDatePicker from "./PersianDatePicker";

export default function RHFDatePicker({ name, rules, placeholder = "انتخاب تاریخ شمسی" }: {
  name: string; rules?: RegisterOptions<FieldValues, string>; placeholder?: string;
}) {
  return <Controller name={name} rules={rules} render={({ field, fieldState }) => <div className="w-full flex flex-col items-start gap-1.5">
    <PersianDatePicker value={typeof field.value === "string" ? field.value.replaceAll("/", "-") : ""} onChange={field.onChange} onBlur={field.onBlur} placeholder={placeholder} label={placeholder} invalid={!!fieldState.error} />
    {fieldState.error && <p className="text-sm text-red-500" role="alert">{fieldState.error.message}</p>}
  </div>} />;
}
