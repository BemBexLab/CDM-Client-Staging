const { chromium } = require("playwright");
const path = require("path");

const sizes = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
];

async function main() {
  const browser = await chromium.launch({ headless: true });

  for (const size of sizes) {
    const page = await browser.newPage({ viewport: size });
    await page.addInitScript(() => {
      window.localStorage.setItem("site_unlocked", "true");
      window.localStorage.setItem("cookie_consent_v1", "{}");
    });
    await page.goto("http://localhost:3000", {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
    await page.waitForTimeout(1500);
    const sectionHeading = page.getByText("Estimate Your Budget", { exact: true }).nth(0);
    await sectionHeading.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const section = sectionHeading.locator("xpath=ancestor::section[1]");
    await section.screenshot({
      path: path.join(process.cwd(), `tmp-estimatebudget2-${size.name}.png`),
    });
    await page.close();
  }

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
