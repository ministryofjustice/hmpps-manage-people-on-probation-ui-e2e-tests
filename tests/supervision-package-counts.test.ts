import { test } from "node:test";
import { strict as assert } from "node:assert";
import { Page } from "@playwright/test";
import SupervisionPackagePage from "../src/test/pageObjects/supervision-package.page";

function supervisionPage(
  used: number,
  remaining: number,
  upcoming: number,
  maximum: string | null = "14",
  required?: string,
  total = 14,
) {
  const values: Record<string, string> = {
    Remaining: String(remaining),
    Upcoming: String(upcoming),
  };
  if (maximum !== null) values.Maximum = maximum;
  if (required !== undefined) values.Required = required;
  const page = {
    getByRole: () => ({
      getByText: (label: string | RegExp) => ({
        count: async () => Number(typeof label === "string" && label in values),
        innerText: async () => `${used} of ${total} appointments used`,
        locator: () => ({ innerText: async () => values[label as string] }),
      }),
    }),
  } as unknown as Page;
  return new SupervisionPackagePage(page);
}

test("maximum is used plus remaining, regardless of upcoming", async () => {
  const page = supervisionPage(12, 2, 1);
  await page.checkAppointmentCounts();
  await page.checkAppointmentsUsed();
});

test("booking a future appointment only increases upcoming", async () => {
  const before = supervisionPage(12, 2, 0);
  const after = supervisionPage(12, 2, 1);
  const counts = await before.getAppointmentCounts();
  assert.equal(counts.used, 12);
  await after.checkUpdatedAppointmentCounts(counts);
});

test("incorrect remaining count is rejected", async () => {
  await assert.rejects(supervisionPage(12, 1, 1).checkAppointmentCounts());
});

test("used total matches either maximum or required appointments", async () => {
  await supervisionPage(1, 0, 0, "46", undefined, 46).checkAppointmentTotal();
  await supervisionPage(1, 0, 0, null, "46", 46).checkAppointmentTotal();
  await supervisionPage(1, 0, 0, "50", "46", 46).checkAppointmentTotal();
  await assert.rejects(
    supervisionPage(1, 0, 0, "50", "45", 46).checkAppointmentTotal(),
  );
  await assert.rejects(
    supervisionPage(1, 0, 0, null, undefined, 46).checkAppointmentTotal(),
  );
  const counts = await supervisionPage(
    1,
    45,
    0,
    null,
    "46",
    46,
  ).getAppointmentCounts();
  assert.equal(counts.required, 46);
});
