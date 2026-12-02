export function getErrorMessage(error: unknown): string {
  if (!error || typeof error !== "object") return "عملیات انجام نشد. دوباره تلاش کنید.";
  const value = error as { data?: { message?: unknown }; message?: unknown };
  return typeof value.data?.message === "string" ? value.data.message :
    typeof value.message === "string" ? value.message : "عملیات انجام نشد. دوباره تلاش کنید.";
}
