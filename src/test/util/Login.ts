import { expect, Page } from "@playwright/test";
import HomePage from "../pageObjects/home.page";

// nginx sometimes answers the post-login redirect with 406/502/503/504.
const gatewayError =
  /406|502|503|504|not acceptable|bad gateway|service unavailable|gateway time-out/i;

export const login = async (page: Page) => {
  let retries = 2;
  while (true) {
    await page.goto(process.env.MANAGE_PEOPLE_ON_PROBATION_URL!);
    if (/Manage people on probation/.test(await page.title())) {
      break;
    }
    await expect(page).toHaveTitle(/HMPPS Digital Services - Sign in/);
    await page.locator("#sign-in-other").click();
    await page.locator("#username").waitFor();
    await page.fill("#username", process.env.DELIUS_USERNAME!);
    await page.fill("#password", process.env.DELIUS_PASSWORD!);
    await page.click("#submit");
    try {
      await expect(page).toHaveTitle(/Manage people on probation/);
      break;
    } catch (error) {
      if (retries === 0 || !gatewayError.test(await page.title())) {
        throw error;
      }
      retries -= 1;
    }
  }
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /Manage people on probation/i,
    }),
  ).toBeVisible({ timeout: 15000 });
};

export const loginIfNotAlready = async (page: Page) => {
  try {
    await login(page);
  } catch {
    const homePage = new HomePage(page);
    await homePage.assertOnPage();
  }
};
