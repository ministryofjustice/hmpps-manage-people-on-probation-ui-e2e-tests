import { expect, Page } from "@playwright/test";
import * as dotenv from "dotenv";
import CasePage from "./casepage";
import { navigateToCase } from "../../util/Navigation";
import getUserFriendlyString, {
  MPoPCheckinDetails,
} from "../../util/SetupOnlineCheckins";
import { dateWithoutDayAndWithYear, yesterday } from "../../util/DateTime";
import { DateTime } from "luxon";
import { FrequencyOptions } from "./Contacts/Checkins/date-frequency.page";
import { Preference } from "./Contacts/Checkins/contact-preference.page";
import AppointmentsPage from "./appointments.page";
import ContactPage from "./Contacts/Contacts/contact.page";
import ManageCheckInsPage from "./Contacts/Checkins/manage.page";
import PersonalDetailsPage from "./personal-details.page";
import RiskPage from "./risk.page";
import CaseSentencePage from "./sentence.page";
import ActivityLogPage from "./activity-log.page";
import EligibilityPage from "./Contacts/Checkins/SetUp/eligibility-check.page";
import SupervisionPackagePage from "../supervision-package.page";

dotenv.config({ path: ".env" });
const MPOP_URL = process.env.MANAGE_PEOPLE_ON_PROBATION_URL;

export default class OverviewPage extends CasePage {
  constructor(page: Page, crn?: string) {
    super(page, "Overview", crn);
  }

  async goTo(crn?: string) {
    await this.page.goto(`${MPOP_URL}/case/${(crn ?? this.crn)!}/`);
  }

  async checkOnlineCheckInsSetup(): Promise<boolean> {
    try {
      await expect(this.getQA("checkinCard").getByRole("link")).toHaveText(
        "Manage online check ins",
        { timeout: 1000 },
      );
      return true;
    } catch {
      return false;
    }
  }

  async checkAppointmentsSection() {
    await new SupervisionPackagePage(
      this.page,
    ).checkSupervisionPackageDisplayed();
  }
  async checkOnlineCheckInsSection() {
    await this.getQA("checkinCard").isVisible();
  }
  async checkPersonalDetailsSection() {
    await this.getQA("personalDetailsCard").isVisible();
  }
  async checkRiskSection() {
    await this.getQA("riskCard").isVisible();
  }
  async checkActivityAndComplianceSection() {
    await this.getQA("activityAndComplianceCard").isVisible();
  }
  async checkSentences(ids: number[]) {
    for (let i = 0; i < ids.length; i++) {
      await this.getQA(`sentence${ids[i]}Card`).isVisible();
    }
  }

  async checkAppointmentsLink() {
    await new SupervisionPackagePage(this.page).selectViewAllAppointments();
    const appointmentsPage = new AppointmentsPage(this.page);
    await appointmentsPage.assertOnPage();
    await appointmentsPage.useBreadcrumbs(1);
  }
  async checkOnlineCheckInsLink(back: boolean = true) {
    const setup = await this.checkOnlineCheckInsSetup();
    if (setup) {
      await this.checkLink(
        "checkinCard",
        "Manage online check ins",
        new ManageCheckInsPage(this.page),
        back,
      );
    } else {
      await this.checkLink(
        "checkinCard",
        "Set up online check ins",
        new EligibilityPage(this.page),
        back,
      );
    }
  }
  async checkPersonalDetailsLink() {
    await this.checkLink(
      "personalDetailsCard",
      "View all personal details",
      new PersonalDetailsPage(this.page),
    );
  }
  async checkRiskLink() {
    await this.checkLink(
      "riskCard",
      "View all risk details",
      new RiskPage(this.page),
    );
  }
  async checkSentenceLinks(ids: number[]) {
    for (let i = 0; i < ids.length; i++) {
      await this.checkLink(
        `sentence${ids[i]}Card`,
        "View all sentence details",
        new CaseSentencePage(this.page),
      );
    }
  }
  async checkContactsLink() {
    await this.checkLink(
      "activityAndComplianceCard",
      "View all contacts details",
      new ActivityLogPage(this.page),
    );
  }
  async checkLink(
    qa: string,
    link: string,
    page: CasePage,
    back: boolean = true,
  ) {
    await this.getQA(qa).getByRole("link", { name: link }).click();
    await page.assertOnPage();
    if (back) {
      if (page instanceof ContactPage) {
        await page.clickBackLink();
      } else {
        await page.useBreadcrumbs(1);
      }
    }
  }
  async checkLinks() {
    await this.checkAppointmentsLink();
    await this.checkOnlineCheckInsLink();
    await this.checkPersonalDetailsLink();
    await this.checkRiskLink();
    await this.checkContactsLink();
  }

  async NotMadeToday(): Promise<boolean> {
    const dateStr = await (
      await this.getSummaryRowValue(
        await this.getSummaryRowByKey("First check in"),
      )
    ).allTextContents();
    const string = dateStr[0].trim() + " 2026";
    const date = DateTime.fromFormat(string, "cccc d MMMM y");
    if (date <= yesterday) {
      return true;
    }
    return false;
  }

  async navigateTo(crn?: string) {
    await navigateToCase(this.page, (crn ?? this.crn)!);
  }

  async verifyCheckinDetails(details: MPoPCheckinDetails) {
    await this.getQA("checkinCard").isVisible();
    await this.checkSummaryRowValue(
      await this.getSummaryRowByKey("Next check in due"),
      dateWithoutDayAndWithYear(details.date),
    );
    await this.checkSummaryRowValue(
      await this.getSummaryRowByKey("Frequency"),
      getUserFriendlyString(FrequencyOptions[details.frequency]),
    );
    await this.checkSummaryRowValue(
      await this.getSummaryRowByKey("Contact preferences"),
      getUserFriendlyString(Preference[details.preference]),
    );
  }

  async checkSupervisionPackageSection() {
    const superVisionPage = new SupervisionPackagePage(this.page);
    await superVisionPage.checkSupervisionPackage();
    expect(await superVisionPage.getTier()).toMatch(/\bTier\s+\S+/i);
  }

  async checkSections() {
    await this.checkAppointmentsSection();
    await this.checkOnlineCheckInsSection();
    await this.checkPersonalDetailsSection();
    await this.checkRiskSection();
    await this.checkActivityAndComplianceSection();
    await this.checkSupervisionPackageSection();
  }
}
