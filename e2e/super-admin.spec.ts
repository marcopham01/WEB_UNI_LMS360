import { test, expect, type Page } from "@playwright/test";

/**
 * E2E full luồng Super Admin (SaaS multi-tenant):
 *   đăng nhập super_admin → xem danh sách tenant → tạo → sửa (đổi trạng thái) → xoá.
 * Test TỰ DỌN: tenant tạo ra sẽ bị xoá ở cuối (kể cả khi assert trước đó pass).
 *
 * Cần backend (DB VPS qua tunnel) + frontend :3000 đang chạy và biến E2E_PASSWORD.
 */

const USERNAME = process.env.E2E_USERNAME || "superadmin";
const PASSWORD = process.env.E2E_PASSWORD || "";

// Mã trường duy nhất theo thời điểm chạy để tránh đụng dữ liệu.
const CODE = `E2E${Date.now().toString().slice(-8)}`;
const NAME = `E2E Tenant ${CODE}`;

async function login(page: Page) {
  await page.goto("/login");
  await page.getByRole("textbox", { name: "Tên đăng nhập" }).fill(USERNAME);
  await page.getByRole("textbox", { name: "Mật khẩu" }).fill(PASSWORD);
  await page.getByRole("button", { name: "Đăng nhập" }).click();
  // Đăng nhập xong rời khỏi trang /login.
  await expect(page).not.toHaveURL(/\/login/, { timeout: 15_000 });
}

async function openRowMenu(page: Page, code: string) {
  const row = page.getByRole("row", { name: new RegExp(code) });
  await expect(row).toBeVisible();
  await row.getByRole("button").last().click();
}

test.describe("Super Admin — quản lý tenant SaaS", () => {
  test.skip(!PASSWORD, "Cần đặt biến môi trường E2E_PASSWORD");

  test("full CRUD: login → list → create → edit → delete", async ({ page }) => {
    await login(page);

    // --- Danh sách tenant ---
    await page.goto("/super-admin");
    await expect(
      page.getByRole("heading", { name: "Quản lý Hệ thống SaaS" }),
    ).toBeVisible();

    // --- Tạo tenant ---
    await page.getByRole("button", { name: "Thêm trường" }).click();
    const createDialog = page.getByRole("dialog");
    await createDialog.getByRole("textbox", { name: "Tên trường" }).fill(NAME);
    await createDialog.getByRole("textbox", { name: "Mã trường" }).fill(CODE);
    await createDialog.getByRole("textbox", { name: "Gói thuê bao" }).fill("basic");
    await createDialog
      .getByRole("spinbutton", { name: "Số user tối đa" })
      .fill("100");
    await createDialog.getByRole("button", { name: "Lưu" }).click();

    // Tenant mới xuất hiện trong bảng.
    const newRow = page.getByRole("row", { name: new RegExp(CODE) });
    await expect(newRow).toBeVisible();
    await expect(newRow).toContainText("basic");
    await expect(newRow).toContainText("100");

    // --- Sửa: đổi trạng thái sang Tạm khoá ---
    await openRowMenu(page, CODE);
    await page.getByRole("menuitem", { name: "Sửa" }).click();
    const editDialog = page.getByRole("dialog");
    // mở dropdown trạng thái (hiện đang là Dùng thử mặc định khi tạo)
    await editDialog
      .getByRole("button", { name: /Dùng thử|Đang hoạt động|Tạm khoá/ })
      .first()
      .click();
    await page.getByRole("button", { name: "Tạm khoá" }).click();
    await editDialog.getByRole("button", { name: "Lưu" }).click();
    await expect(
      page.getByRole("row", { name: new RegExp(CODE) }),
    ).toContainText("Tạm khoá");

    // --- Xoá: dọn tenant test ---
    await openRowMenu(page, CODE);
    await page.getByRole("menuitem", { name: "Xóa" }).click();
    await page.getByRole("button", { name: "Xác nhận" }).click();
    await expect(
      page.getByRole("row", { name: new RegExp(CODE) }),
    ).toHaveCount(0, { timeout: 15_000 });
  });
});
