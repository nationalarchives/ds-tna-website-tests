import { test, expect, Cookie } from "@playwright/test";
import {
  acceptAllCookies,
  declineAllCookies,
  getCookieBanner,
} from "../lib/set-cookie-preferences.ts";

import {
  cookiePreferencesSetKey,
  cookiePreferencesKey,
  cookiePreferencesKeyOld,
  cookiePreferencesSetKeyOld,
} from "../../playwright.config.ts";

test.describe(
  "initial state",
  {
    tag: [
      "@site:www",
      "@service:ds-frontend",
      "@service:ds-request-service-record",
      // "@service:wordpress",
    ],
  },
  () => {
    test.beforeEach(async ({ context }) => {
      await context.clearCookies();
    });

    test("cookie banner shows on all pages", async ({ page }) => {
      await page.goto("/");
      await expect(getCookieBanner(page)).toBeVisible();
      await page.goto("/request-a-military-service-record/");
      await expect(getCookieBanner(page)).toBeVisible();
      // await page.goto("/contact-us/"); // WordPress page
      // await expect(getCookieBanner(page)).toBeVisible();
    });

    test("cookie banner doesn't show on cookies page", async ({ page }) => {
      await page.goto("/cookies/");
      await expect(getCookieBanner(page)).not.toBeVisible();
    });

    test("cookie banner hidden after setting preferences", async ({ page }) => {
      await page.goto("/");
      await expect(getCookieBanner(page)).toBeVisible();

      await page.goto("/cookies/");
      await page.getByRole("button", { name: "Save changes" }).click();

      await page.goto("/");
      await expect(getCookieBanner(page)).not.toBeVisible();
      await page.goto("/request-a-military-service-record/");
      await expect(getCookieBanner(page)).not.toBeVisible();
      // await page.goto("/contact-us/"); // WordPress page
      // await expect(getCookieBanner(page)).not.toBeVisible();
    });
  },
);

test.describe(
  "no cookie policy set",
  { tag: ["@site:www", "@service:ds-frontend"] },
  () => {
    test.beforeEach(async ({ context }) => {
      await context.clearCookies();
    });

    test("setting cookie preferences", async ({
      context,
      page,
      // browserName,
    }) => {
      // test.skip(browserName === "firefox" || browserName === "webkit");

      page.route("**", (route) => route.continue());

      const response = await page.goto("/cookies/");
      await expect(response?.ok()).toBeTruthy();
      let cookies = await context.cookies();

      let cookiePreferencesSet = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesSetKey,
      );
      await expect(cookiePreferencesSet).toBeUndefined();
      let policy = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesKey,
      );
      await expect(policy).not.toBeUndefined();

      let cookiePreferencesSetOld = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesSetKeyOld,
      );
      await expect(cookiePreferencesSetOld).toBeUndefined();
      let policyOld = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesKeyOld,
      );
      await expect(policyOld).toBeUndefined();

      let policyValues = JSON.parse(
        decodeURIComponent(policy ? policy.value : "{}"),
      );
      let policyValuesOld = JSON.parse(
        decodeURIComponent(policyOld ? policyOld.value : "{}"),
      );
      await expect(policyValues).toHaveProperty("essential", true);
      await expect(policyValues).toHaveProperty("settings", false);
      await expect(policyValues).toHaveProperty("usage", false);
      await expect(policyValues).toHaveProperty("marketing", false);
      await expect(policyValuesOld).toEqual({});
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that measure my website use",
          exact: true,
        }),
      ).not.toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that measure my website use",
          exact: true,
        }),
      ).toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that remember my settings on the site",
          exact: true,
        }),
      ).not.toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that remember my settings on the site",
          exact: true,
        }),
      ).toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that help with communications and marketing",
          exact: true,
        }),
      ).not.toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that help with communications and marketing",
          exact: true,
        }),
      ).toBeChecked();

      await page
        .getByRole("radio", {
          name: "Use cookies that measure my website use",
          exact: true,
        })
        .check();
      await page.getByRole("button", { name: "Save changes" }).click();

      cookies = await context.cookies();
      cookiePreferencesSet = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesSetKey,
      );
      await expect(cookiePreferencesSet).not.toBeUndefined();
      if (cookiePreferencesSet) {
        await expect(cookiePreferencesSet.value).toEqual("true");
      }
      cookiePreferencesSetOld = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesSetKeyOld,
      );
      await expect(cookiePreferencesSetOld).not.toBeUndefined();
      if (cookiePreferencesSetOld) {
        await expect(cookiePreferencesSetOld.value).toEqual("true");
      }
      policy = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesKey,
      );
      await expect(policy).not.toBeUndefined();
      policyOld = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesKeyOld,
      );
      await expect(policyOld).not.toBeUndefined();
      policyValues = JSON.parse(
        decodeURIComponent(policy ? policy.value : "{}"),
      );
      policyValuesOld = JSON.parse(
        decodeURIComponent(policyOld ? policyOld.value : "{}"),
      );
      await expect(policyValues).toHaveProperty("essential", true);
      await expect(policyValues).toHaveProperty("settings", false);
      await expect(policyValues).toHaveProperty("usage", true);
      await expect(policyValues).toHaveProperty("marketing", false);
      await expect(policyValuesOld).toHaveProperty("essential", true);
      await expect(policyValuesOld).toHaveProperty("settings", false);
      await expect(policyValuesOld).toHaveProperty("usage", true);
      await expect(policyValuesOld).toHaveProperty("marketing", false);

      await page
        .getByRole("radio", {
          name: "Do not use cookies that measure my website use",
          exact: true,
        })
        .check();
      await page
        .getByRole("radio", {
          name: "Use cookies that remember my settings on the site",
          exact: true,
        })
        .check();
      await page
        .getByRole("radio", {
          name: "Use cookies that help with communications and marketing",
          exact: true,
        })
        .check();
      await page.getByRole("button", { name: "Save changes" }).click();

      cookies = await context.cookies();
      policy = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesKey,
      );
      await expect(policy).not.toBeUndefined();
      policyOld = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesKeyOld,
      );
      await expect(policyOld).not.toBeUndefined();
      policyValues = JSON.parse(
        decodeURIComponent(policy ? policy.value : "{}"),
      );
      policyValuesOld = JSON.parse(
        decodeURIComponent(policyOld ? policyOld.value : "{}"),
      );
      await expect(policyValues).toHaveProperty("essential", true);
      await expect(policyValues).toHaveProperty("settings", true);
      await expect(policyValues).toHaveProperty("usage", false);
      await expect(policyValues).toHaveProperty("marketing", true);
      await expect(policyValuesOld).toHaveProperty("essential", true);
      await expect(policyValuesOld).toHaveProperty("settings", true);
      await expect(policyValuesOld).toHaveProperty("usage", false);
      await expect(policyValuesOld).toHaveProperty("marketing", true);

      await page.goto("/cookies/?1");
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that measure my website use",
          exact: true,
        }),
      ).not.toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that measure my website use",
          exact: true,
        }),
      ).toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that remember my settings on the site",
          exact: true,
        }),
      ).toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that remember my settings on the site",
          exact: true,
        }),
      ).not.toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that help with communications and marketing",
          exact: true,
        }),
      ).toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that help with communications and marketing",
          exact: true,
        }),
      ).not.toBeChecked();
    });
  },
);

test.describe(
  "previously accepted cookies",
  { tag: ["@site:www", "@service:ds-frontend"] },
  () => {
    acceptAllCookies();

    test("cookies landing page", async ({ context, page }) => {
      page.route("**", (route) => route.continue());

      await page.goto("/cookies/?2");
      const cookies = await context.cookies();

      const cookiePreferencesSet = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesSetKey,
      );
      await expect(cookiePreferencesSet).not.toBeUndefined();
      if (cookiePreferencesSet) {
        await expect(cookiePreferencesSet.value).toEqual("true");
      }
      const policy = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesKey,
      );
      await expect(policy).not.toBeUndefined();
      const policyValues = JSON.parse(
        decodeURIComponent(policy ? policy.value : "{}"),
      );
      await expect(policyValues).toHaveProperty("essential", true);
      await expect(policyValues).toHaveProperty("settings", true);
      await expect(policyValues).toHaveProperty("usage", true);
      await expect(policyValues).toHaveProperty("marketing", true);
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that measure my website use",
          exact: true,
        }),
      ).toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that measure my website use",
          exact: true,
        }),
      ).not.toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that remember my settings on the site",
          exact: true,
        }),
      ).toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that remember my settings on the site",
          exact: true,
        }),
      ).not.toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that help with communications and marketing",
          exact: true,
        }),
      ).toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that help with communications and marketing",
          exact: true,
        }),
      ).not.toBeChecked();
    });
  },
);

test.describe(
  "previously declined cookies",
  { tag: ["@site:www", "@service:ds-frontend"] },
  () => {
    declineAllCookies();

    test("cookies landing page", async ({ context, page }) => {
      page.route("**", (route) => route.continue());

      await page.goto("/cookies/?3");
      const cookies = await context.cookies();
      const cookiePreferencesSet = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesSetKey,
      );
      await expect(cookiePreferencesSet).not.toBeUndefined();
      if (cookiePreferencesSet) {
        await expect(cookiePreferencesSet.value).toEqual("true");
      }
      const policy = await cookies.find(
        (cookie: Cookie) => cookie.name === cookiePreferencesKey,
      );
      await expect(policy).not.toBeUndefined();
      const policyValues = JSON.parse(
        decodeURIComponent(policy ? policy.value : "{}"),
      );
      await expect(policyValues).toHaveProperty("essential", true);
      await expect(policyValues).toHaveProperty("settings", false);
      await expect(policyValues).toHaveProperty("usage", false);
      await expect(policyValues).toHaveProperty("marketing", false);
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that measure my website use",
          exact: true,
        }),
      ).not.toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that measure my website use",
          exact: true,
        }),
      ).toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that remember my settings on the site",
          exact: true,
        }),
      ).not.toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that remember my settings on the site",
          exact: true,
        }),
      ).toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Use cookies that help with communications and marketing",
          exact: true,
        }),
      ).not.toBeChecked();
      await expect(
        page.getByRole("radio", {
          name: "Do not use cookies that help with communications and marketing",
          exact: true,
        }),
      ).toBeChecked();
    });
  },
);
