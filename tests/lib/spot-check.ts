import { test, expect } from "@playwright/test";
import validateHtml from "./validate-html";
import { AccessibilityValiditySpotCheck } from "./types";
import checkAccessibility from "./check-accessibility";

const spotCheck: (
  urls: AccessibilityValiditySpotCheck[],
  devUrls: AccessibilityValiditySpotCheck[],
  globalTags: string[],
) => void = async (urls, devUrls, globalTags = []) => {
  test.describe("html validity and axe accessibility check", () => {
    urls.forEach((url) => {
      test(
        url.url,
        { tag: [...globalTags, ...(url.tags || [])] },
        async ({ page }) => {
          const response = await page.goto(url.url);
          await expect(response?.ok()).toBeTruthy();
          await validateHtml(page, url.additionalHtmlvalidateRules || {});
          await checkAccessibility(
            page,
            url.disableAccessibilityCheckRules || [],
          );
        },
      );
    });

    devUrls.forEach((url) => {
      test(
        url.url,
        { tag: [...globalTags, ...(url.tags || []), "@wip"] },
        async ({ page }) => {
          const response = await page.goto(url.url);
          await expect(response?.ok()).toBeTruthy();
          await validateHtml(page, url.additionalHtmlvalidateRules || {});
          await checkAccessibility(
            page,
            url.disableAccessibilityCheckRules || [],
          );
        },
      );
    });
  });

  await test.describe("html validity and axe accessibility check without js or css", async () => {
    // test.use({ javaScriptEnabled: false });

    urls.forEach((url) => {
      test(
        `${url.url}`,
        { tag: [...globalTags, ...(url.tags || [])] },
        async ({ page, context }) => {
          await context.route("**", (route) => {
            return ["script", "stylesheet", "xhr"].includes(
              route.request().resourceType(),
            )
              ? route.abort()
              : route.continue();
          });
          const response = await page.goto(url.url);
          await expect(response?.ok()).toBeTruthy();
          await validateHtml(page, url.additionalHtmlvalidateRules || {});
          await checkAccessibility(
            page,
            url.disableAccessibilityCheckRules || [],
          );
        },
      );
    });

    devUrls.forEach((url) => {
      test(
        `${url.url}`,
        { tag: [...globalTags, ...(url.tags || []), "@wip"] },
        async ({ page, context }) => {
          await context.route("**", (route) => {
            return ["script", "stylesheet", "xhr"].includes(
              route.request().resourceType(),
            )
              ? route.abort()
              : route.continue();
          });
          const response = await page.goto(url.url);
          await expect(response?.ok()).toBeTruthy();
          await validateHtml(page, url.additionalHtmlvalidateRules || {});
          await checkAccessibility(
            page,
            url.disableAccessibilityCheckRules || [],
          );
        },
      );
    });
  });

  await test.describe("check for missing resources", async () => {
    urls.forEach((url) => {
      test(
        `${url.url}`,
        { tag: [...globalTags, ...(url.tags || [])] },
        async ({ page, context }) => {
          await context.route("**", async (route) => {
            route
              .request()
              .response()
              .then(async (response) => {
                const ok = await response?.ok();
                if (!ok) {
                  console.error(
                    `Resource: ${route.request().url()} - Status: ${response?.status()}`,
                  );
                }
                await expect(ok).toBeTruthy();
              });
            route.continue();
          });
          const response = await page.goto(url.url);
        },
      );
    });

    devUrls.forEach((url) => {
      test(
        `${url.url}`,
        { tag: [...globalTags, ...(url.tags || []), "@wip"] },
        async ({ page, context }) => {
          await context.route("**", async (route) => {
            route
              .request()
              .response()
              .then(async (response) => {
                const ok = await response?.ok();
                if (!ok) {
                  console.error(
                    `Resource: ${route.request().url()} - Status: ${response?.status()}`,
                  );
                }
                await expect(ok).toBeTruthy();
              });
            route.continue();
          });
          const response = await page.goto(url.url);
        },
      );
    });
  });
};

export default spotCheck;
