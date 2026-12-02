import { readFile } from "node:fs/promises";

export function inspectCalendar(html) {
  return {
    persian: (html.match(/class="persian-date-trigger(?:\s|\")/g) || []).length,
    native: (html.match(/<input\b[^>]*\btype=["']date["']/g) || []).length,
  };
}

const [mode, target] = process.argv.slice(2);
if (mode) {
  try {
    let html;
    if (mode === "--file" && target) html = await readFile(target, "utf8");
    else if (mode === "--url" && target) {
      const response = await fetch(target, { cache: "no-store", signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error(`Homepage returned HTTP ${response.status}`);
      html = await response.text();
    } else throw new Error("Usage: node scripts/verify-persian-calendar.mjs --file PATH | --url URL");
    const result = inspectCalendar(html);
    if (result.persian < 2 || result.native !== 0) {
      throw new Error(`Wrong calendar build: Persian controls=${result.persian}, native date inputs=${result.native}`);
    }
    console.log(`CALENDAR_CHECK PASSED: ${result.persian} Persian controls, no native Gregorian date inputs.`);
  } catch (error) {
    console.error(`CALENDAR_CHECK FAILED: ${error.message}`);
    process.exitCode = 1;
  }
}
