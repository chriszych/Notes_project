// @ts-check
import { test, expect } from "@playwright/test";

test.describe("Login page", () => {
  // tutaj testy strony głównej
  test("should have correct metadata and elements", async ({ page }) => {
    await page.goto("https://localhost:5173");
    await expect(page).toHaveTitle("Keeper App");
    await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Register" })).toBeVisible();
    // await expect(page.getByRole('textbox', { name: 'e-mail' })).toBeVisible();
    // await expect(page.getByRole('textbox', { name: 'password' })).toBeVisible();
    await expect(page.getByPlaceholder("e-mail")).toBeVisible();
    await expect(page.getByPlaceholder("password")).toBeVisible();
    await expect(page.getByText("Copyright ⓒ 2026")).toBeVisible();
    // await expect(page.getByRole('link', { name: 'Form' })).toBeVisible();
  });

  test("should redirect to register page on button click", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Register" }).click();
    await expect(page).toHaveURL(/\/register/);
    await expect(
      page.getByRole("heading", { name: "User registration" })
    ).toBeVisible();
  });

  test("should display login errors on button click", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Login" }).click();

    const emailError = page.getByText("Email address is invalid");
    await expect(emailError).toBeVisible();
    await expect(emailError).toHaveCSS("color", "rgb(255, 0, 0)");

    const passwordError = page.getByText("Password is required");
    await expect(passwordError).toBeVisible();
    await expect(passwordError).toHaveCSS("color", "rgb(255, 0, 0)");

    // await expect(page.getByText("Email address is invalid")).toBeVisible();
    // await expect(page.getByText("Password is required")).toBeVisible();
  });

});

test.describe("Register page", () => {
  // tutaj testy strony głównej
  test("should have correct metadata and elements", async ({ page }) => {
    await page.goto("/register");
    await expect(page).toHaveTitle("Keeper App");
    await expect(page.getByRole("heading", { name: "User registration" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Register" })).toBeVisible();
    // await expect(page.getByRole('textbox', { name: 'e-mail' })).toBeVisible();
    // await expect(page.getByRole('textbox', { name: 'password' })).toBeVisible();
    await expect(page.getByPlaceholder("e-mail")).toBeVisible();
    await expect(page.getByPlaceholder("password")).toBeVisible();
    await expect(page.getByText("Copyright ⓒ 2026")).toBeVisible();
    // await expect(page.getByRole('link', { name: 'Form' })).toBeVisible();
  });

  test("should redirect to register page on button click", async ({ page }) => {
    await page.goto("/register");
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page).toHaveURL('/');
    await expect(
      page.getByRole("heading", { name: "Login" })
    ).toBeVisible();
  });
});

// ORG - samples
// test('has title', async ({ page }) => {
//   await page.goto('https://playwright.dev/');

//   // Expect a title "to contain" a substring.
//   await expect(page).toHaveTitle(/Playwright/);
// });

// test('get started link', async ({ page }) => {
//   await page.goto('https://playwright.dev/');

//   // Click the get started link.
//   await page.getByRole('link', { name: 'Get started' }).click();

//   // Expects page to have a heading with the name of Installation.
//   await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
// });
