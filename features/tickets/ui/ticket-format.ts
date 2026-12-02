export const ticketNumber = new Intl.NumberFormat("fa-IR");
export const ticketDate = (value: string) => new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
export function ticketError(error: unknown) {
  const candidate = error as { status?: number; data?: { message?: string } };
  if (candidate?.status === 401) return "نشست شما پایان یافته است. دوباره وارد حساب شوید.";
  return candidate?.data?.message || "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.";
}
