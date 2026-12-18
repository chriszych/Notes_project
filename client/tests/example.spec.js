import { test, expect } from "@playwright/test";
import crypto from "node:crypto";

const currentYear = new Date().getFullYear();

// test.describe("Login page", () => {
//   test("should have correct metadata and elements", async ({ page }) => {
//     await page.goto("/");
//     await expect(page).toHaveTitle("Keeper App");
//     await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
//     await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
//     await expect(page.getByRole("button", { name: "Register" })).toBeVisible();
//     await expect(page.getByPlaceholder("e-mail")).toBeVisible();
//     await expect(page.getByPlaceholder("password")).toBeVisible();
//     await expect(page.getByText(`Copyright ⓒ ${currentYear}`)).toBeVisible();
//   });

//   test("should redirect to register page on button click", async ({ page }) => {
//     await page.goto("/");
//     await page.getByRole("button", { name: "Register" }).click();
//     await expect(page).toHaveURL(/\/register/);
//     await expect(page.getByRole("heading", { name: "User registration" })).toBeVisible();
//   });

//   test("should display login errors on button click", async ({ page }) => {
//     await page.goto("/");
//     await page.getByRole("button", { name: "Login" }).click();
//     const emailError = page.getByText("Email address is invalid");
//     await expect(emailError).toBeVisible();
//     await expect(emailError).toHaveCSS("color", "rgb(255, 0, 0)");
//     const passwordError = page.getByText("Password is required");
//     await expect(passwordError).toBeVisible();
//     await expect(passwordError).toHaveCSS("color", "rgb(255, 0, 0)");
//   });

// });

// test.describe("Register page", () => {
//   test("should have correct metadata and elements", async ({ page }) => {
//     await page.goto("/register");
//     await expect(page).toHaveTitle("Keeper App");
//     await expect(page.getByRole("heading", { name: "User registration" })).toBeVisible();
//     await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
//     await expect(page.getByRole("button", { name: "Register" })).toBeVisible();
//     await expect(page.getByPlaceholder("e-mail")).toBeVisible();
//     await expect(page.getByPlaceholder("password")).toBeVisible();
//     await expect(page.getByText(`Copyright ⓒ ${currentYear}`)).toBeVisible();
//   });

//   test("should redirect to main (login) page on button click", async ({ page }) => {
//     await page.goto("/register");
//     await page.getByRole("button", { name: "Login" }).click();
//     await expect(page).toHaveURL('/');
//     await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
//   });
// });

test("should register user, login, create a note, delete it and delete user account", async ({ page }) => {
  // const email = process.env.TEST_EMAIL;
  // const password = process.env.TEST_PASSWORD;

  // if (!email || !password) {
  // throw new Error("No TEST_EMAIL or TEST_PASSWORD in .env file");
  const password = process.env.TEST_PASSWORD;
  if (!password) {
    throw new Error("No TEST_PASSWORD in .env file");
  }

  const email = `test-${Date.now()}-${crypto.randomUUID().slice(0, 8)}@test.pl`;

  //register new user
  await page.goto("/register");
  await page.getByPlaceholder('e-mail').fill(email);
  await page.getByPlaceholder("password").fill(password);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByText("Account created!")).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();

  //await page.goto("/");
  await page.getByPlaceholder("e-mail").fill(email);
  await page.getByPlaceholder("password").fill(password);
  await page.getByRole("button", { name: "Login" }).click();
  await expect(page).toHaveURL(/\/notes/);
  await expect(page.getByTitle("Logout")).toBeVisible();
  await expect(page.getByText("You don't have your notes yet.")).toBeVisible();

  const title = `Test Note Title ${Date.now()}`;
  const content = `Test Note Content ${Date.now()}`;

  //await page.goto("/notes");
  await page.getByPlaceholder("Take a note...").click();
  await page.getByPlaceholder("Title").fill(title);
  await page.getByPlaceholder("Take a note...").fill(content);
  // await page.getByRole("button", { name: "Add" }).click();
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(page.getByText(title)).toBeVisible();
  await expect(page.getByText(content)).toBeVisible();

  // 1. Zarejestruj obsługę window.confirm ZANIM klikniesz przycisk usuwania
page.once("dialog", async (dialog) => {
  expect(dialog.message()).toBe("Are you sure to delete this note?");
  await dialog.accept(); // klika "OK" (gdybyś chciał "Cancel", użyj dialog.dismiss())
});

// 2. Kliknij przycisk usuwania w konkretnej notatce
const noteCard = page.locator(".note", { hasText: title }); // dopasuj klasę karty z komponentu Note
await noteCard.getByRole("button", { name: /delete/i }).click();

// 3. Sprawdź, czy notatka zniknęła i wrócił komunikat pustej listy
await expect(page.getByText(title)).toBeHidden();
await expect(page.getByText("You don't have your notes yet.")).toBeVisible();

//user delete
await page.getByRole("button", { name: "Toggle Settings/Notes" }).click();
await expect(page).toHaveURL(/\/settings/);

// page.once("dialog", async (dialog) => {
//   expect(dialog.message()).toBe(`Are you sure you want to delete ${email} account?`);
//   await dialog.accept(); // klika "OK" (gdybyś chciał "Cancel", użyj dialog.dismiss())
// });
// page.once("dialog", async (dialog) => {
//   expect(dialog.message()).toBe(`Your account: ${email} was successfully deleted.`);
//   await dialog.accept(); // klika "OK" (gdybyś chciał "Cancel", użyj dialog.dismiss())
// });
// await page.getByRole("button", { name: "Delete Account" }).click();
// await expect(page).toHaveURL(/\/$/);
const dialogs = [];

const onDialog = async (dialog) => {
  dialogs.push({ type: dialog.type(), message: dialog.message() });
  await dialog.accept();
};

page.on("dialog", onDialog);
await page.getByRole("button", { name: "Delete Account" }).click();
await expect(page).toHaveURL(/\/$/);
page.off("dialog", onDialog);

expect(dialogs).toEqual([
  { type: "confirm", message: `Are you sure you want to delete ${email} account?` },
  { type: "alert", message: `Your account: ${email} was successfully deleted.` },
]);



});

// test("should add new note", async ({ page }) => {
//   const title = "Test Note Title";
//   const content = "Test Note Content";

//   await page.goto("/notes");
//   await page.getByPlaceholder("Title").fill(title);
//   await page.getByPlaceholder("Take a note...").fill(content);
//   await page.getByRole("button", { name: "Add" }).click();
//   await expect(page.getByText(title)).toBeVisible();
//   await expect(page.getByText(content)).toBeVisible();
// } );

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
