// Tiny “citation engine”: match user question to reputable sources.
export type Source = { title: string; url: string };

const bankSecurity: Source[] = [
  { title: "RBI: Cyber Security & Phishing Advisory", url: "https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx" },
  { title: "FTC: How to Recognize & Avoid Phishing Scams", url: "https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams" },
  { title: "CISA: Multi-Factor Authentication", url: "https://www.cisa.gov/mfa" }
];

const glossary: Record<string, Source[]> = {
  "phishing": bankSecurity,
  "phishing scam": bankSecurity,
  "2fa": [{ title: "NIST: Digital Identity Guidelines (MFA)", url: "https://pages.nist.gov/800-63-3/" }, ...bankSecurity],
  "multi factor": [{ title: "CISA: Multi-Factor Authentication", url: "https://www.cisa.gov/mfa" }],
  "credit default swap": [
    { title: "Investopedia: Credit Default Swap (CDS)", url: "https://www.investopedia.com/terms/c/creditdefaultswap.asp" },
    { title: "BIS: Credit Derivatives—Definitions & Uses", url: "https://www.bis.org/" }
  ],
  "loan": [
    { title: "RBI: Fair Practices Code for Lenders", url: "https://rbi.org.in" },
    { title: "Investopedia: Loan Basics", url: "https://www.investopedia.com/terms/l/loan.asp" }
  ],
  "credit score": [
    { title: "TransUnion CIBIL: Credit Score Basics", url: "https://www.cibil.com/" },
    { title: "RBI: Credit Information Companies", url: "https://www.rbi.org.in/Scripts/FAQView.aspx?Id=79" }
  ]
};

export function findSources(question: string): Source[] {
  const q = question.toLowerCase();
  const hits = new Map<string, Source>();
  for (const [key, list] of Object.entries(glossary)) {
    if (q.includes(key)) list.forEach(s => hits.set(s.url, s));
  }
  // Fallback generic sources to always show at least one reputable link
  if (hits.size === 0) {
    hits.set("https://www.investopedia.com/financial-term-dictionary-4769738", {
      title: "Investopedia: Financial Terms",
      url: "https://www.investopedia.com/financial-term-dictionary-4769738"
    });
  }
  return Array.from(hits.values()).slice(0, 3);
}
