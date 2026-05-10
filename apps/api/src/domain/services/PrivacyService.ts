export class PrivacyService {
  scrubResumeText(resumeText: string) {
    let scrubbed = resumeText;

    // These patterns target the highest-value PII leaks in resumes first:
    // direct contact channels, public profile URLs, and postal-like address lines.
    // The replacements preserve enough semantic structure for analysis while
    // removing the data that should not leave the client in raw form.
    const rules: Array<[RegExp, string]> = [
      [/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[redacted-email]"],
      [
        /\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/g,
        "[redacted-phone]"
      ],
      [/\bhttps?:\/\/[^\s]+/gi, "[redacted-url]"],
      [/\b(?:linkedin\.com\/in|github\.com\/)[^\s]+/gi, "[redacted-profile]"],
      [
        /\b\d{1,5}\s+[A-Za-z0-9.'-]+(?:\s+[A-Za-z0-9.'-]+){1,4}\s(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr)\b/gi,
        "[redacted-address]"
      ]
    ];

    for (const [pattern, replacement] of rules) {
      scrubbed = scrubbed.replace(pattern, replacement);
    }

    return scrubbed.replace(/\s+/g, " ").trim();
  }
}

