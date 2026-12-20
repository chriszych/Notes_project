import { test, expect } from "@playwright/test";
import crypto from "node:crypto";

const currentYear = new Date().getFullYear();

// login page - elements, navigation, errors
test.describe("Login page", () => {
  test("should have correct metadata and elements", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Keeper App");
    await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Register" })).toBeVisible();
    await expect(page.getByPlaceholder("e-mail")).toBeVisible();
    await expect(page.getByPlaceholder("password")).toBeVisible();
    await expect(page.getByText(`Copyright ⓒ ${currentYear}`)).toBeVisible();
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
  });
});

// registration page - elements, navigation
test.describe("Register page", () => {
  test("should have correct metadata and elements", async ({ page }) => {
    await page.goto("/register");
    await expect(page).toHaveTitle("Keeper App");
    await expect(
      page.getByRole("heading", { name: "User registration" })
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Register" })).toBeVisible();
    await expect(page.getByPlaceholder("e-mail")).toBeVisible();
    await expect(page.getByPlaceholder("password")).toBeVisible();
    await expect(page.getByText(`Copyright ⓒ ${currentYear}`)).toBeVisible();
  });

  test("should redirect to main (login) page on button click", async ({
    page,
  }) => {
    await page.goto("/register");
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();
  });
});


test("should register user, login, create a note, edit and delete it, edit and delete user account", async ({
  page,
}) => {

  const password = process.env.TEST_PASSWORD;
  if (!password) {
    throw new Error("No TEST_PASSWORD in .env file");
  }

  const email = `test-${Date.now()}-${crypto.randomUUID().slice(0, 8)}@test.pl`;

  // register user
  await page.goto("/register");
  await page.getByPlaceholder("e-mail").fill(email);
  await page.getByPlaceholder("password").fill(password);
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByText("Account created!")).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Login" })).toBeVisible();

  // login user
  await page.getByPlaceholder("e-mail").fill(email);
  await page.getByPlaceholder("password").fill(password);
  await page.getByRole("button", { name: "Login" }).click();
  await expect(page).toHaveURL(/\/notes/);
  await expect(page.getByTitle("Logout")).toBeVisible();
  await expect(page.getByText("You don't have your notes yet.")).toBeVisible();

  // create note
  const title = `Test Note Title ${Date.now()}`;
  const content = `Test Note Content ${Date.now()}`;

  await page.getByPlaceholder("Take a note...").click();
  await page.getByPlaceholder("Title").fill(title);
  await page.getByPlaceholder("Take a note...").fill(content);
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(page.getByText(title)).toBeVisible();
  await expect(page.getByText(content)).toBeVisible();

  page.once("dialog", async (dialog) => {
    expect(dialog.message()).toBe("Are you sure to delete this note?");
    await dialog.accept();
  });

  // edit note
  const noteCard = page.locator(".note", { hasText: title });
  await noteCard.getByRole("button", { name: /edit/i }).click();

  const titleInput = page.getByRole("textbox", { name: "title", exact: true });
  const contentInput = page.getByRole("textbox", {
    name: "content",
    exact: true,
  });

  await expect(titleInput).toHaveValue(title);
  await expect(contentInput).toHaveValue(content);

  const updatedContent = `Changed: ${content}`;
  await contentInput.fill(updatedContent);
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page.getByText(updatedContent)).toBeVisible();

  // delete note
  const updatedCard = page.locator(".note", { hasText: updatedContent });
  await updatedCard.getByRole("button", { name: /delete/i }).click();

  await expect(page.getByText(title)).toBeHidden();
  await expect(page.getByText("You don't have your notes yet.")).toBeVisible();

  // navigate to settings and change user email
  await page.getByRole("button", { name: "Toggle Settings/Notes" }).click();
  await expect(page).toHaveURL(/\/settings/);

  const newEmail = `changed-${Date.now()}-${crypto
    .randomUUID()
    .slice(0, 8)}@test.pl`;
  await page.getByLabel("new-email").fill(newEmail);
  await page.getByLabel("pass-confirm").fill(password);

  const [emailDialog] = await Promise.all([
    page.waitForEvent("dialog"),
    page.getByRole("button", { name: "Change Email" }).click(),
  ]);

  expect(emailDialog.type()).toBe("alert");
  expect(emailDialog.message()).toBe("Email changed successfully!");
  await emailDialog.accept();

  await expect(page.getByText(newEmail)).toBeVisible();

  // delete user account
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
    {
      type: "confirm",
      message: `Are you sure you want to delete ${newEmail} account?`,
    },
    {
      type: "alert",
      message: `Your account: ${newEmail} was successfully deleted.`,
    },
  ]);
});