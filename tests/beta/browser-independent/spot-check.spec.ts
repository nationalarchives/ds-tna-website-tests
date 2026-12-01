import spotCheck from "../../lib/spot-check";
import { AccessibilityValiditySpotCheck } from "../../lib/types";

const urlsToTest: AccessibilityValiditySpotCheck[] = [
  {
    url: "/catalogue/",
    tags: ["@service:ds-catalogue"],
  },
  {
    url: "/search/",
    tags: ["@service:ds-sitemap-search", "@wip"],
  },
  {
    url: "/search/?q=ufo",
    tags: ["@service:ds-sitemap-search", "@wip"],
  },
];

const devUrlsToTest: AccessibilityValiditySpotCheck[] = [
  {
    url: "/catalogue/search/",
    tags: ["@service:ds-catalogue"],
    additionalHtmlvalidateRules: {
      "form-dup-name": "off",
    },
  },
  {
    url: "/catalogue/search/?q=ufos",
    tags: ["@service:ds-catalogue"],
    additionalHtmlvalidateRules: {
      "form-dup-name": "off",
    },
  },
  {
    url: "/catalogue/search/?filter_list=longSubject",
    tags: ["@service:ds-catalogue"],
  },
  {
    url: "/catalogue/id/C4/",
    tags: ["@service:ds-catalogue"],
  },
];

spotCheck(urlsToTest, devUrlsToTest, ["@site:beta"]);
