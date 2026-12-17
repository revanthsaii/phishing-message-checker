function analyze(message) {
  const text = message.normalize("NFKC").replace(/[\u200b-\u200f\ufeff]/g, "").replace(/\s+/g, " ");
  const findings = [];
  let score = 0;
  function add(title, detail, points) {
    findings.push({ title, detail });
    score += points;
  }
  const request = /\b(?:send|share|confirm|provide|enter|submit|reply|tell|give|verify|update|re-?enter|need)\b.{0,55}?\b(?:password|passcode|pin|otp|one[- ]time (?:code|password)|(?:security|verification|login|authentication) code|cvv|card (?:number|details)|bank (?:details|account number)|social security number|seed phrase)\b/i;
  const cleaned = text.replace(/\b(?:never|do not|don't|don’t) (?:ever )?(?:send|share|give|provide|enter)\b/gi, "");
  if (request.test(cleaned)) add("Sensitive information requested", "The message asks for a secret or financial detail. Keep passwords and verification codes private.", 5);
  if (/\b(?:urgent(?:ly)?|immediately|asap|act now|right now|final (?:notice|warning)|last chance|expires? (?:today|soon)|within (?:the next )?\d+ (?:mins?|minutes?|hours?|hrs?)|without delay)\b/i.test(text))
    add("Pressure to act quickly", "Urgent wording or a deadline can rush you into a mistake.", 2);
  if (/\b(?:suspend(?:ed)?|disabled|locked|blocked|deactivated|restricted|unauthori[sz]ed|unusual activity|suspicious (?:login|activity)|verify (?:your )?(?:account|identity)|payment failed|delivery failed|on hold)\b/i.test(text))
    add("Account or service warning", "Check the claim independently through the official app or website.", 2);
  if (/\b(?:you(?:'ve| have)? (?:won|win|been selected)|claim (?:your |a )?(?:free |cash )?(?:gift|reward|prize|refund)|lottery winner|free (?:gift|iphone)|unclaimed funds)\b/i.test(text))
    add("Unexpected reward", "An offer of a prize or refund can be used to collect personal details.", 3);
  if (/\b(?:buy|purchase|send|pay with)\b.{0,32}\b(?:gift cards?|bitcoin|crypto(?:currency)?)\b|\b(?:wire|transfer|send) (?:me )?(?:the |some )?(?:money|funds|cash)|\bpay (?:a |the )?(?:small |redelivery |delivery |processing )?fee\b/i.test(text))
    add("Unusual payment request", "Confirm the request directly with the person or company before paying.", 4);
  if (/\b(?:open|download|view|enable)\b.{0,35}\b(?:attachment|attached file|macros?|\.exe|\.zip)\b/i.test(text))
    add("File or macro request", "Unexpected files can contain harmful software.", 2);
  const links = text.match(/\b(?:https?:\/\/|www\.)[^\s<>"]+|(?<![\w@.-])(?:[\w-]+\.)+(?:com|net|org|in|co|io|xyz|top|click|info|online|site|ly|me|example|test|invalid|app|link|biz|uk|us|ru|dev|help|live|shop|cc|gl|to|is)\b(?:\/[^\s<>"]*)?/gi) || [];
  let shortened = false, disguised = false;
  for (const link of links) {
    try {
      const url = new URL(/^https?:/i.test(link) ? link : "https://" + link);
      shortened ||= /(^|\.)(bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy|shorturl\.at)$/i.test(url.hostname);
      disguised ||= !!url.username || /^(?:\d+\.){3}\d+$|^\[|(^|\.)xn--/i.test(url.hostname);
    } catch { disguised = true; }
  }
  if (disguised) add("Unusual link address", "A numeric, encoded or oddly formatted address may hide the destination.", 3);
  if (shortened) add("Shortened link", "The final destination is hidden by a link shortener.", 2);
  if (links.length && !shortened && !disguised)
    add("Link found", "A link alone is common. Its destination has not been verified.", 1);
  if (/\b(?:click (?:here|below|this|the)|tap (?:here|below|this|the)|follow (?:this|the) link|log in (?:here|now))\b/i.test(text))
    add("Prompt to follow a link", "Use your own bookmark or the official app instead.", 1);
  return {level: score >= 5 ? "High" : score >= 2 ? "Medium" : "Low", findings};
}
if (typeof module !== "undefined") module.exports = analyze;
