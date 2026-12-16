import { ManageAppointmentsPage } from "../pageObjects/Case/Contacts/Appointments/manage-appointment.page";
import MPopPage from "../pageObjects/page";

export const searchForAppointment = async (
  initialPage: MPopPage,
  targetPage: ManageAppointmentsPage,
  type: string | RegExp,
  sensitive?: boolean,
) => {
  let id = 0;
  while (true) {
    await initialPage.assertOnPage();
    const link = initialPage.page.getByRole("link", { name: type }).nth(id);
    if (!(await link.isVisible())) {
      const next = initialPage.getNavigation("Next");
      if (await next.isVisible()) {
        await next.click();
        id = 0;
        continue;
      }
      let description = "appointment";
      if (sensitive === true) {
        description = "sensitive appointment";
      } else if (sensitive === false) {
        description = "non-sensitive appointment";
      }
      throw new Error(`No ${description} link matching ${type} found`);
    }
    await link.click();
    const restricted = await targetPage.assertOnPage();
    if (restricted === "restricted") {
      id += 1;
      continue;
    }
    const isSensitive = (await targetPage.getQA("sensitiveTag").count()) > 0;
    if (sensitive === undefined || isSensitive === sensitive) {
      break;
    }
    await targetPage.clickBackLink();
    id += 1;
  }
};
