import { test, expect } from "@playwright/test";
import { checkResponseIsMarkdown } from "../../lib/content-negotiation";

test(
  "home page markdown",
  { tag: ["@site:www", "@service:ds-frontend"] },
  async ({ page }) => {
    const response = await page.goto("/md/");
    await expect(response?.ok()).toBeTruthy();
    await checkResponseIsMarkdown(response, false);
  },
);

test(
  "home page markdown (index.md)",
  { tag: ["@site:www", "@service:ds-frontend"] },
  async ({ page }) => {
    const response = await page.goto("/index.md");
    await expect(response?.ok()).toBeTruthy();
    await checkResponseIsMarkdown(response, false);
  },
);

test(
  "Wagtail page markdown",
  { tag: ["@site:www", "@service:ds-frontend"] },
  async ({ page }) => {
    const response = await page.goto("/md/explore-the-collection/");
    await expect(response?.ok()).toBeTruthy();
    await checkResponseIsMarkdown(response, false);
  },
);

test(
  "Wagtail page markdown (index.md)",
  { tag: ["@site:www", "@service:ds-frontend"] },
  async ({ page }) => {
    const response = await page.goto("/explore-the-collection/index.md");
    await expect(response?.ok()).toBeTruthy();
    await checkResponseIsMarkdown(response, false);
  },
);

test(
  "non-existent page markdown",
  { tag: ["@site:www", "@service:ds-frontend"] },
  async ({ page }) => {
    const response = await page.goto("/md/explore-the-collection/foobar/");
    await expect(response?.status()).toBe(404);
  },
);

test(
  "non-existent page markdown (index.md)",
  { tag: ["@site:www", "@service:ds-frontend"] },
  async ({ page }) => {
    const response = await page.goto("/explore-the-collection/foobar/index.md");
    await expect(response?.status()).toBe(404);
  },
);
