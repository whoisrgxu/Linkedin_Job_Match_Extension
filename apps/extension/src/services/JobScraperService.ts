import type { JobPosting } from "@career-assistant/shared";

export class JobScraperService {
  private readonly descriptionSelectors = [
    ".jobs-description__content .jobs-box__html-content",
    ".jobs-description-content__text",
    ".show-more-less-html__markup"
  ];

  private readonly titleSelectors = [
    ".job-details-jobs-unified-top-card__job-title",
    ".top-card-layout__title"
  ];

  private readonly companySelectors = [
    ".job-details-jobs-unified-top-card__company-name",
    ".topcard__org-name-link"
  ];

  private readonly locationSelectors = [
    ".job-details-jobs-unified-top-card__tertiary-description-container span",
    ".topcard__flavor--bullet"
  ];

  scrape(documentRef: Document): JobPosting {
    const description = this.readText(documentRef, this.descriptionSelectors);

    if (!description) {
      throw new Error("A LinkedIn job description was not found on the active page.");
    }

    return {
      title: this.readText(documentRef, this.titleSelectors) ?? "Unknown title",
      company: this.readText(documentRef, this.companySelectors) ?? "Unknown company",
      location: this.readText(documentRef, this.locationSelectors) ?? "Unknown location",
      description,
      skills: this.extractSkills(description),
      sourceUrl: documentRef.location.href
    };
  }

  private readText(documentRef: Document, selectors: string[]) {
    for (const selector of selectors) {
      const value = documentRef.querySelector(selector)?.textContent?.trim();
      if (value) {
        return value.replace(/\s+/g, " ");
      }
    }

    return undefined;
  }

  private extractSkills(description: string) {
    const matchedSkills = description.match(/\b[A-Z][A-Za-z0-9+#/. -]{1,24}\b/g) ?? [];
    return [...new Set(matchedSkills)].slice(0, 15);
  }
}

