const { test, expect } = require("@playwright/test");
const { LESSONS } = require("../../js/book-lessons.js");

test("la routine ouvre et reprend la leçon sur la même page", async ({ page }) => {
  await page.goto("/index.html", { waitUntil: "domcontentloaded" });
  await page.locator("#btn-daily-routine").click();
  const frame = page.frameLocator("#routine-lesson-frame iframe");
  await expect(frame.locator("#lesson-title")).toBeVisible();
  const url = page.url();
  const source = await page.locator("#routine-lesson-frame iframe").getAttribute("src");
  const id = new URL(source, "http://localhost/").searchParams.get("lesson");
  const lesson = LESSONS.find(item => item.id === id);
  expect(lesson).toBeTruthy();
  await frame.getByRole("button", { name: lesson.choices.find(choice => choice.correct).text, exact: true }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("supachess.routine-lesson-checkpoint.v1") || "null"))).toMatchObject({ id, principleAnswered: true });
  await frame.locator("#embedded-lesson-return").click();
  await expect(page.locator("#routine-lesson-host")).toBeHidden();
  await page.locator('[data-routine-action="lesson-open"]').click();
  await expect(frame.locator("#lesson-feedback")).toContainText("Oui.", { timeout: 20000 });
  expect(page.url()).toBe(url);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator("#btn-daily-routine").click();
  await expect(frame.locator("#lesson-feedback")).toContainText("Oui.", { timeout: 20000 });
});

test("le plateau tient dans la fenêtre et le pied de page reste accessible", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/index.html");
  await expect.poll(async () => {
    const box = await page.locator("#board").boundingBox();
    return box ? box.y + box.height : Infinity;
  }).toBeLessThanOrEqual(900);
  await page.locator(".site-footer").scrollIntoViewIfNeeded();
  await expect(page.locator(".site-footer")).toBeInViewport();
});

test("une leçon commencée reste prioritaire à la prochaine routine", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("supachess.routine-lesson-checkpoint.v1", JSON.stringify({
      id: "curriculum-first-plan", count: 0, principleAnswered: false
    }));
  });
  await page.goto("/index.html");
  await page.locator("#btn-daily-routine").click();
  await expect(page.locator("#routine-lesson-frame iframe")).toHaveAttribute("src", /lesson=curriculum-first-plan/);
  await expect(page.frameLocator("#routine-lesson-frame iframe").locator("#lesson-principle")).toBeVisible();
});
