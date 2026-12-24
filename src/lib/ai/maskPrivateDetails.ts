import { findLinks } from "@/lib/checker/links";

/**
 * Hides private details before a message leaves our server. Google may use and
 * review what is sent on the free plan. It can't recognise names, so people
 * are still told not to paste secrets.
 */
export function maskPrivateDetails(text: string) {
  let masked = text
    .normalize("NFKC")
    // Telugu and Hindi digits, so the number patterns below also catch them.
    .replace(/[\u0c66-\u0c6f]/g, (d) => String(d.charCodeAt(0) - 0x0c66))
    .replace(/[\u0966-\u096f]/g, (d) => String(d.charCodeAt(0) - 0x0966));

  // Keep only the site name: the rest of a link can identify the person.
  for (const link of findLinks(masked)) masked = masked.replace(link, siteOnly(link));

  return (
    masked
      .replace(/[\w.+-]+@[\w.-]+/g, "[id]") // email and UPI IDs
      .replace(/\b[a-z]{5}\d{4}[a-z]\b/gi, "[id]") // PAN
      .replace(
        /(password|passcode|పాస్‌?వర్డ్|पासवर्ड)(\s*(?:is|:|=|-)\s*)\S+/gi,
        "$1$2[hidden]",
      )
      // Four or more digits, even when spaced: phones, OTPs, accounts, Aadhaar.
      .replace(/\+?\d(?:[ ,.()-]{0,2}\d){3,}/g, "[number]")
  );
}

function siteOnly(link: string) {
  try {
    const url = new URL(/^https?:/i.test(link) ? link : `https://${link}`);
    return `[link to ${url.hostname}]`;
  } catch {
    return "[link]";
  }
}
