import { test, expect } from "./fixtures";

test("Career Studio persists each activity and keeps accounts isolated", async ({
  page,
  browser,
}) => {
  async function register(target: typeof page, name: string) {
    await target.goto("/");
    await target
      .getByRole("button", { name: "Start your first project", exact: true })
      .click();
    await target.getByLabel("Your name").fill(name);
    await target
      .getByLabel("Organisation", { exact: true })
      .fill("Career Studio test");
    await target
      .getByLabel("Email address")
      .fill(`career-${crypto.randomUUID()}@example.com`);
    await target
      .getByLabel("Password", { exact: true })
      .fill("Correct horse battery 123!");
    await target.getByRole("button", { name: "Create your workspace" }).click();
    await target
      .getByRole("button", { name: "Career Studio", exact: true })
      .click();
  }

  await register(page, "Ada Okafor");
  await page
    .getByRole("radio", { name: /Trace the affected dependencies/ })
    .check();
  await page.getByRole("button", { name: "Submit decision" }).click();
  await expect(page.getByText("Decision 2 of 2")).toBeVisible();
  await expect(page.getByText("Decision feedback")).toBeVisible();

  await page.getByRole("button", { name: "Skills Dashboard" }).click();
  await page.getByLabel(/^Schedule planning/).selectOption("3");
  await page.getByRole("button", { name: "Save self-assessment" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Saved to your account." }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Portfolio Builder" }).click();
  await page.getByRole("button", { name: "New case study" }).click();
  await page.getByLabel("Project title").fill("Clinic launch");
  await page.getByLabel("Your role").fill("Project coordinator");
  await page.getByLabel("Challenge").fill("Equipment delivery slipped.");
  await page
    .getByLabel("What you did")
    .fill("I rescheduled classroom training.");
  await page.getByLabel("Outcome").fill("The clinic opened on time.");
  await page.getByRole("button", { name: "Save case study" }).click();
  await expect(
    page.getByRole("heading", { name: "Clinic launch" }),
  ).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download portfolio" }).click();
  expect((await download).suggestedFilename()).toBe("next-mile-portfolio.txt");

  await page.getByRole("button", { name: "Interview Demo" }).click();
  await page.getByLabel("Situation").fill("Equipment arrived late.");
  await page.getByLabel("Task").fill("Protect the clinic opening.");
  await page.getByLabel("Action").fill("I split staff training.");
  await page.getByLabel("Result").fill("The clinic opened on time.");
  await page.getByRole("button", { name: "Save answer and continue" }).click();
  await expect(page.getByText("Question 2 of 3")).toBeVisible();

  await page.reload();
  await page
    .getByRole("button", { name: "Career Studio", exact: true })
    .click();
  await expect(page.getByText("Decision 2 of 2")).toBeVisible();
  await page.getByRole("button", { name: "Skills Dashboard" }).click();
  await expect(page.getByLabel(/^Schedule planning/)).toHaveValue("3");
  await page.getByRole("button", { name: "Portfolio Builder" }).click();
  await expect(
    page.getByRole("heading", { name: "Clinic launch" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Interview Demo" }).click();
  await page.getByRole("button", { name: "Review answer 1" }).click();
  await expect(page.getByLabel("Action")).toHaveValue(
    "I split staff training.",
  );

  const second = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  try {
    const other = await second.newPage();
    await other.goto("/");
    // Register at desktop width so the shared helper can use the workspace sidebar.
    await other.setViewportSize({ width: 1280, height: 800 });
    await register(other, "Chidi Okafor");
    await expect(other.getByText("Decision 1 of 2")).toBeVisible();
    await other.getByRole("button", { name: "Portfolio Builder" }).click();
    await expect(
      other.getByRole("button", { name: "Download portfolio" }),
    ).toBeDisabled();
    await other.setViewportSize({ width: 390, height: 844 });
    await expect(
      other.getByRole("button", { name: "New case study" }),
    ).toBeVisible();
    expect(
      await other.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
  } finally {
    await second.close();
  }
});
