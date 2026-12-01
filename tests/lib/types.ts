export type SpotCheck = {
  url: string;
  tags?: string[];
};

export type AccessibilityValiditySpotCheck = SpotCheck & {
  additionalHtmlvalidateRules?: Record<string, string>;
  disableAccessibilityCheckRules?: string[];
};
