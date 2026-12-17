import { expect, Page } from "@playwright/test";
import * as dotenv from "dotenv";
import { caseNavigation } from "../../util/Navigation";
import CasePage from "./casepage";
import { MpopArrangeAppointment } from "../../util/ArrangeAppointment";
import { DateTime } from "luxon";
import { mpopTime } from "../../util/DateTime";
import UpcomingAppointmentsPage from "../upcoming.page";

dotenv.config({ path: ".env" });
const MPOP_URL = process.env.MANAGE_PEOPLE_ON_PROBATION_URL;

// "1 January" is a substring of "11 January", and "6:10am" is a substring of "16:10am".
const wholeText = (value: string) =>
  new RegExp(`\\b${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);

export default class AppointmentsPage extends CasePage {
  constructor(page: Page, crn?: string) {
    super(page, "Appointments", crn);
  }

  async goTo(crn?: string) {
    await this.page.goto(
      `${MPOP_URL}/case/${(crn ?? this.crn)!}/appointments/`,
    );
  }

  async getNewestAppointment() {
    try {
      await this.clickLink("View all upcoming appointments.");
      const upcomingAppointment = new UpcomingAppointmentsPage(this.page);
      await upcomingAppointment.assertOnPage();
      //sort descending
      await upcomingAppointment.page
        .getByRole("button", { name: "Date" })
        .click();
      await upcomingAppointment.page
        .getByRole("button", { name: "Date" })
        .click();
      await this.getQA("upcomingAppointments")
        .getByRole("link", { name: /Manage/ })
        .first()
        .click();
    } catch {
      await this.getQA("upcomingAppointmentsSection")
        .getByRole("link", { name: /Manage/ })
        .last()
        .click();
    }
  }

  async checkOnPage(): Promise<boolean> {
    try {
      await this.checkQA("appointments-header-label", "Appointments");
      return true;
    } catch {
      return false;
    }
  }

  async startArrangeAppointment() {
    await this.getQA("arrange-appointment-btn").click();
  }

  async viewUpcomingAppointments() {
    await this.clickLink("View all upcoming appointments");
  }

  async viewPastAppointments() {
    await this.clickLink("View all past appointments in the contacts page");
  }

  async selectPastAppointment(id: number) {
    await this.selectAppointment(false, id, true);
  }

  async selectFutureAppointment(id: number) {
    await this.selectAppointment(true, id, true);
  }

  async selectAppointment(
    upcoming: boolean,
    id: number,
    byName: boolean = false,
  ) {
    const tableqa = upcoming
      ? "upcomingAppointmentsSection"
      : "pastAppointmentsSection";
    const table = upcoming ? "upcoming" : "past";
    const column = byName ? "Type" : "Action";
    const cellqa = `${table}Appointment${column}${id}`;
    await this.clickTableLink(tableqa, cellqa);
  }

  async navigateTo(crn?: string) {
    await caseNavigation(this.page, (crn ?? this.crn)!, "appointmentsTab");
  }

  async checkSetupCheckIns() {
    await this.checkQA("online-checkin-btn", "Set up online check ins");
  }

  async clickSetupOnlineCheckInsBtn() {
    const btn = this.getQA("online-checkin-btn");
    await expect(btn).toBeVisible(); // ensure visible
    await btn.click();
  }

  async clickManageOnlineCheckInsBtn() {
    const btn = this.getQA("online-manage-btn");
    await expect(btn).toBeVisible(); // ensure visible
    await btn.click();
  }

  async manageAppointment(appointment: MpopArrangeAppointment) {
    const dateTime = DateTime.fromFormat(appointment.dateTime.date, "d/M/yyyy");
    const date = dateTime.toFormat("d MMMM yyyy");
    const time = mpopTime(
      appointment.dateTime.startTime,
      appointment.dateTime.endTime,
    );
    const row = this.getClass("govuk-table__row")
      .filter({ hasText: wholeText(date) })
      .filter({ hasText: wholeText(time) })
      .filter({ hasText: appointment.appointmentType });
    const open = async () => {
      const manage = row.getByRole("link", { name: "Manage" }).first();
      if (!(await manage.isVisible())) {
        return false;
      }
      await manage.click();
      return true;
    };

    if (await open()) {
      return;
    }
    if (await this.getLink("View all upcoming appointments").isVisible()) {
      await this.viewUpcomingAppointments();
      // Default sort is date ascending, so a later appointment is not on page 1.
      await this.page.getByRole("button", { name: "Date" }).click();
      const seen = new Set<string>();
      while (!seen.has(this.page.url())) {
        seen.add(this.page.url());
        if (await open()) {
          return;
        }
        const next = this.getNavigation("Next");
        if (!(await next.isVisible())) {
          break;
        }
        await next.click();
      }
    }
    throw new Error(`Appointment on ${date} at ${time} was not in the list`);
  }

  async waitForAppointmentInPastAppointments(
    appointment: MpopArrangeAppointment,
    timeout = 80_000,
    interval = 10_000,
  ) {
    const dateTime = DateTime.fromFormat(appointment.dateTime.date, "d/M/yyyy");
    const date = dateTime.toFormat("d MMMM yyyy");
    const time = mpopTime(
      appointment.dateTime.startTime,
      appointment.dateTime.endTime,
    );

    const deadline = Date.now() + timeout;

    while (Date.now() < deadline) {
      await this.page.reload();

      const section = this.page.locator('[data-qa="pastAppointmentsSection"]');

      const row = section
        .locator(".govuk-table__row")
        .filter({ hasText: wholeText(date) })
        .filter({ hasText: wholeText(time) })
        .filter({ hasText: appointment.appointmentType || appointment.type });

      if (await row.getByRole("link", { name: "Manage" }).first().isVisible()) {
        return;
      }

      await this.page.waitForTimeout(interval);
    }

    throw new Error(
      `Appointment did not appear in Past appointments within ${timeout / 1000} seconds.`,
    );
  }
}
