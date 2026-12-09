import { expect, Page } from "@playwright/test";
import HomePage from "../pageObjects/home.page";

export const login = async (page: Page) => {
  await page.goto(process.env.MANAGE_PEOPLE_ON_PROBATION_SIGN_IN_URL!);
  await expect(page).toHaveTitle(/HMPPS Digital Services - Sign in/);
  await page.locator("#sign-in-other").click();
  await page.locator("#username").waitFor();
  await page.fill("#username", process.env.DELIUS_USERNAME!);
  await page.fill("#password", process.env.DELIUS_PASSWORD!);

  await page.click("#submit");
  await expect(page).toHaveTitle(/HMPPS Digital Services - Home/);
  await expect(
    page.getByRole("link", {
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
