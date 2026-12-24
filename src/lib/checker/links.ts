/**
 * A link to one of these sites isn't a warning sign by itself. Only add sites
 * where strangers can't create pages (so no Google Forms, no link shorteners).
 */
const knownSites = [
  "gov.in",
  "nic.in",
  "bank.in",
  "onlinesbi.sbi",
  "sbi.co.in",
  "hdfcbank.com",
  "icicibank.com",
  "axisbank.com",
  "amazon.in",
  "flipkart.com",
  "bluedart.com",
  "delhivery.com",
  "irctc.co.in",
  "youtube.com",
  "youtu.be",
];

const linkPattern =
  /https?:\/\/\S+|(?<![@\w.-])(?:[a-z0-9-]+\.)+(?:com|in|net|org|info|biz|co|io|me|ly|xyz|top|site|online|shop|store|live|link|click|club|vip|app|icu|cc|dev|page|example)(?![\w-])(?:\/\S*)?|(?<![@\w.-])(?:[a-z0-9-]+\.)+[a-z]{2,}\/\S+/gi;

export function findLinks(text: string) {
  return text.match(linkPattern) ?? [];
}

export function isKnownSite(link: string) {
  try {
    // Reading the real host defeats sbi.co.in.evil.xyz and sbi.co.in@evil.xyz.
    const url = new URL(/^https?:/i.test(link) ? link : `https://${link}`);
    const host = url.hostname.replace(/\.$/, "");
    return knownSites.some((site) => host === site || host.endsWith(`.${site}`));
  } catch {
    return false;
  }
}
