import { firefox } from "playwright";

console.log("🎬 Launching Test...");
try {
  const browser = await firefox.launch({ 
    headless: true, 
    args: ['--no-sandbox', '--disable-gpu'],
    timeout: 60000,
  });
  const page = await browser.newPage();
  console.log("🌍 Navigating...");
  await page.goto("https://example.com");
  const title = await page.title();
  console.log(`✅ Success! Page title: ${title}`);
  await browser.close();
} catch (e) {
  console.error("❌ Still failing:", e);
}