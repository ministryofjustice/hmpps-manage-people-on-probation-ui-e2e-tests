import { expect, Page } from "@playwright/test";
import MPopPage from "./page";
import { AppointmentCounts } from "../features/Fixtures";

export default class SupervisionPackagePage extends MPopPage {
  constructor(page: Page) {
    super(page, "Supervision package");
  }

  private get supervisionPackage() {
    return this.page.getByRole("region", {
      name: "Supervision package",
    });
  }

  async checkSupervisionPackage() {
    await expect(
      this.supervisionPackage.getByRole("heading", {
        name: /Supervision package:/i,
      }),
    ).toHaveText(
      /^Supervision package:\s*(custodial|community|extended determinate) sentence$/i,
    );
  }
  // Supervision package details

  async getSupervisionPackageType() {
    return this.supervisionPackage
      .getByRole("heading", { name: /Supervision package:/i })
      .innerText();
  }

  async getTier() {
    return this.supervisionPackage.locator(".app-tier-header h4").innerText();
  }

  async getCreationDate() {
    return this.supervisionPackage
      .getByText(/The supervision package was created on/i)
      .innerText();
  }

  async selectTierChangeHistory() {
    await this.supervisionPackage
      .locator('[data-ai-id="supervisionPackageTierHistoryLink"]')
      .click();
  }

  // Next appointment

  async getNextAppointment() {
    return this.supervisionPackage
      .getByRole("heading", { name: "Next appointment" })
      .locator("xpath=following-sibling::p[1]")
      .innerText();
  }

  // Early engagement stage

  async getEngagementStage() {
    return this.supervisionPackage
      .getByRole("heading", { name: "Early engagement stage" })
      .innerText();
  }

  async getAppointmentFrequency() {
    return this.supervisionPackage
      .getByText(/You should see .* every week/i)
      .innerText();
  }

  async getEarlyEngagementEndDate() {
    return this.supervisionPackage
      .getByText(/Early engagement is expected to end on/i)
      .innerText();
  }

  async getMaximumAppointments() {
    return this.supervisionPackage
      .getByText(/maximum of .* supervision appointments/i)
      .innerText();
  }

  async getFinalThirdEligibility() {
    return this.supervisionPackage
      .getByText(/eligible for the final third stage/i)
      .innerText();
  }

  // Appointment progress

  async getAppointmentsUsed() {
    return this.supervisionPackage
      .getByText(/\d+ of \d+ appointments used/i)
      .innerText();
  }

  async getProgressPercentage() {
    const progress = await this.supervisionPackage
      .locator(".appointment-progress + .govuk-visually-hidden")
      .textContent();

    return progress?.trim() ?? "";
  }

  // Appointment counts

  async getRequiredAppointments() {
    const maximum = this.supervisionPackage.getByText("Maximum", {
      exact: true,
    });
    return this.getAppointmentCount(
      (await maximum.count()) ? "Maximum" : "Required",
    );
  }

  async getRemainingAppointments() {
    return this.getAppointmentCount("Remaining");
  }

  async getUpcomingAppointments() {
    return this.getAppointmentCount("Upcoming");
  }

  // Actions

  async selectViewAllAppointments() {
    await this.supervisionPackage
      .getByRole("link", { name: "View all appointments", exact: true })
      .click();
  }

  async selectArrangeAppointment() {
    await this.supervisionPackage
      .locator('[data-ai-id="supervisionPackageArrangeAppointmentLink"]')
      .click();
  }

  async selectUpdateRiskFlags() {
    await this.supervisionPackage
      .locator('[data-ai-id="supervisionPackageUpdateRiskFlagsLink"]')
      .click();
  }

  // Validations

  async checkSupervisionPackageDisplayed() {
    await expect(this.supervisionPackage).toBeVisible();
  }

  async checkTier(expectedTier: string) {
    expect(await this.getTier()).toBe(expectedTier);
  }

  async checkNextAppointment(expectedStatus: string) {
    expect(await this.getNextAppointment()).toBe(expectedStatus);
  }

  async checkAppointmentCounts() {
    const required = await this.getRequiredAppointments();
    const { used } = await this.getUsedAppointmentCounts();
    const remaining = await this.getRemainingAppointments();

    expect(
      required,
      `Appointment count mismatch: Maximum (${required}) should equal Used (${used}) + Remaining (${remaining})`,
    ).toBe(used + remaining);
  }

  async checkAppointmentsUsed() {
    const { used, total } = await this.getUsedAppointmentCounts();
    const required = await this.getRequiredAppointments();

    expect(total).toBe(required);
    expect(used).toBeGreaterThanOrEqual(0);
    expect(used).toBeLessThanOrEqual(total);
  }

  async checkAppointmentTotal() {
    const { total } = await this.getUsedAppointmentCounts();
    const counts: number[] = [];
    for (const label of ["Maximum", "Required"]) {
      if (
        await this.supervisionPackage.getByText(label, { exact: true }).count()
      ) {
        counts.push(await this.getAppointmentCount(label));
      }
    }
    expect(
      counts,
      `Appointment total ${total} must match Maximum or Required`,
    ).toContain(total);
  }

  private async getUsedAppointmentCounts() {
    const text = await this.page
      .getByRole("region", { name: "Supervision package" })
      .getByText(/^\d+ of \d+ appointments used$/)
      .innerText();

    const match = text.match(/^(\d+) of (\d+) appointments used$/);

    expect(match, `Invalid appointments used text: ${text}`).not.toBeNull();

    return { used: Number(match![1]), total: Number(match![2]) };
  }

  async checkProgressPercentage(expected: string) {
    expect(await this.getProgressPercentage()).toContain(expected);
  }

  private async getAppointmentCount(label: string): Promise<number> {
    const count = await this.page
      .getByRole("region", { name: "Supervision package" })
      .getByText(label, { exact: true })
      .locator("xpath=following-sibling::p[1]")
      .innerText();

    const value = Number(count.trim());

    expect(
      Number.isInteger(value) && value >= 0,
      `Invalid ${label} appointment count: ${count}`,
    ).toBe(true);

    return value;
  }
  async getAppointmentCounts(): Promise<AppointmentCounts> {
    return {
      required: await this.getRequiredAppointments(),
      used: (await this.getUsedAppointmentCounts()).used,
      remaining: await this.getRemainingAppointments(),
      upcoming: await this.getUpcomingAppointments(),
    };
  }

  async checkUpdatedAppointmentCounts(
    previousCounts: AppointmentCounts,
    appointmentsScheduled: number = 1,
  ) {
    await expect
      .poll(() => this.getAppointmentCounts(), { timeout: 10000 })
      .toEqual({
        required: previousCounts.required,
        used: previousCounts.used,
        remaining: previousCounts.remaining,
        upcoming: previousCounts.upcoming + appointmentsScheduled,
      });
  }
}
