const { test, expect } = require("@playwright/test");

test("experimental model result is displayed separately from WHO", async ({ page }) => {
  await page.goto("/screening");
  await page.getByLabel("Usia (bulan)").fill("12");
  await page.getByLabel("Jenis kelamin").selectOption("female");
  await page.getByLabel("Panjang / tinggi badan (cm)").fill("68");
  await page.getByLabel("Berat badan (kg)").fill("7");
  await page.getByLabel("Berat lahir (kg)").fill("2.8");
  await page.getByLabel("Panjang lahir (cm)").fill("49");
  await page.getByLabel("Riwayat pemberian ASI").selectOption("no");
  await page.getByRole("button", { name: "Klasifikasikan" }).click();
  await expect(page).toHaveURL(/\/result$/);
  await expect(page.getByText(/Kelas dataset: (Yes|No) \(XGBoost\)/)).toBeVisible();
  await expect(page.getByText("Rentang acuan WHO")).toBeVisible();
  await expect(page.getByText("Hasil tidak disimpan ke database.")).toBeVisible();
  await page.screenshot({ path: "test-results/ml-result.png", fullPage: true });
  await page.goto("/screening");
  await page.getByLabel("Usia (bulan)").fill("12");
  await page.getByLabel("Jenis kelamin").selectOption("female");
  await page.getByLabel("Panjang / tinggi badan (cm)").fill("68");
  await page.getByLabel("Berat badan (kg)").fill("7");
  await page.getByLabel("Berat lahir (kg)").fill("2.8");
  await page.getByLabel("Panjang lahir (cm)").fill("49");
  await page.getByLabel("Riwayat pemberian ASI").selectOption("yes");
  await page.getByRole("button", { name: "Klasifikasikan" }).click();
  await expect(page.getByText(/Data berada di luar cakupan pelatihan model/)).toBeVisible();
  await page.screenshot({ path: "test-results/ml-outside-support.png", fullPage: true });
});
