import { Page } from "@playwright/test";
import HomePage from "../pageObjects/home.page";
import SearchPage from "../pageObjects/search.page";
import OverviewPage from "../pageObjects/Case/overview.page";

export const baseNavigation = async (page: Page, target: string) => {
  const homePage = new HomePage(page);
  await homePage.goTo();
  await homePage.usePrimaryNavigation(target);
};

export const caseNavigation = async (
  page: Page,
  crn: string,
  target: string,
  direct: boolean = true,
) => {
  const overviewPage = new OverviewPage(page, crn);
  if (direct) {
    await overviewPage.goTo(crn);
  } else {
    await navigateToCase(page, crn);
  }
  await reloadIfServiceError(page, crn);
  await overviewPage.useSubNavigation(target);
};

const reloadIfServiceError = async (page: Page, crn: string) => {
  const error = page.getByRole("heading", {
    name: "Sorry, there is a problem with the service",
  });
  let retries = 2;
  while (retries > 0 && (await error.isVisible())) {
    retries -= 1;
    await page.reload();
    await page.waitForLoadState("domcontentloaded");
  }
  if (await error.isVisible()) {
    throw new Error(`Case ${crn} returned a service error`);
  }
};

export const navigateToCase = async (page: Page, crn: string) => {
  const searchPage = new SearchPage(page);
  await searchPage.navigateTo(page);
  await searchPage.searchCases(crn);
  await searchPage.selectCaseByID(1);
};
