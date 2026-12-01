import { test, expect } from "@playwright/test";
import { SpotCheck } from "../../lib/types";

const urlsToTest: SpotCheck[] = [
  {
    url: "/",
    tags: ["@service:ds-frontend"],
  },
  // {
  //   url: "/request-a-military-service-record/",
  //   tags: ["@service:ds-request-service-record"],
  // },
  // {
  //   url: "/merlin/",
  //   tags: ["@service:ds-bulk-download"],
  // },
];

const metaNames = [
  "tna.app.container-image",
  "tna.app.build-version",
  "tna.app.tna-frontend",
  "tna.app.tna-frontend-jinja",
];

urlsToTest.forEach(({ url, tags }) => {
  test.describe(`Meta data for ${url}`, () => {
    metaNames.forEach((name) => {
      test(name, { tag: tags }, async ({ request }) => {
        const response = await request.get(url);
        const html = await response.text();
        const regex = new RegExp(
          `<meta\\s+name=["']${name}["']\\s+content=["']([^"']*)["']`,
          "i",
        );
        const match = html.match(regex);
        expect(match).not.toBeNull();
        expect(match![1]).not.toBe("");
      });
    });
  });
});
