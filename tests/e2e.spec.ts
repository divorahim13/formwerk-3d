import { expect, test } from "@playwright/test";

test.describe("FormWerk 3D E2E Verification", () => {
  test("desktop configurator updates finish, modules, camera & BOM price without errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page.getByText("FormWerk 3D")).toBeVisible();
    await expect(page.getByTestId("three-viewport")).toBeVisible();

    const beforePrice = await page.getByTestId("bom-gross-price").innerText();
    await page.getByTestId("finish-smoked_walnut").click();
    await page.getByTestId("cam-front").click();
    await page.getByTestId("cam-iso").click();
    await page.waitForTimeout(350);

    const afterPrice = await page.getByTestId("bom-gross-price").innerText();
    expect(afterPrice).not.toEqual(beforePrice);

    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/formwerk_desktop_verified.png",
    });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("mobile 390x844 has zero horizontal overflow", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.waitForTimeout(300);

    await page.screenshot({
      path: "C:/Users/MAS DIVO/.gemini/antigravity/brain/b94612c1-252e-4d5e-b181-aa368d0d4f55/formwerk_mobile_verified.png",
    });

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
});
