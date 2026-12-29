const { test, expect } = require("@playwright/test");

// Membutuhkan backend/model/best_stunting_model_dhs.joblib (tidak ikut Git).
test("DHS model decides the risk category", async ({ page }) => {
  await page.goto("/screening");
  await page.getByLabel("Usia (bulan)").fill("12");
  await page.getByLabel("Jenis kelamin").selectOption("female");
  await page.getByLabel("Panjang / tinggi badan (cm)").fill("68");
  await page.getByLabel("Berat badan (kg)").fill("9");
  await page.getByLabel("Status menyusu (ASI)").selectOption("still");
  await page.getByRole("button", { name: "Klasifikasikan" }).click();
  await expect(page).toHaveURL(/\/result$/);
  await expect(page.getByText("Model XGBoost: terindikasi stunting")).toBeVisible();
  await expect(page.getByText("Risiko sedang")).toBeVisible();
});
