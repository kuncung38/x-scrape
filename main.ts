import { chromium } from "playwright";
import { promises as fs } from 'fs';

const COOKIES_PATH = "cookies.json";

// 1. Parse the cookie strings from your JSON
async function getParsedCookies() {
  const rawCookies = JSON.parse(await fs.readFile(COOKIES_PATH, 'utf-8'));
  return rawCookies.map((cookieStr: string) => {
    const parts = cookieStr.split(';').map(p => p.trim());
    const [name, value] = parts[0].split('=');
    const cookieObj = { name, value, domain: ".x.com", path: "/", secure: true, httpOnly: true };
    parts.forEach(part => {
      if (part.toLowerCase() === 'secure') cookieObj.secure = true;
      if (part.toLowerCase() === 'httponly') cookieObj.httpOnly = true;
      if (part.startsWith('Domain=')) cookieObj.domain = part.split('=')[1];
    });
    return cookieObj;
  });
}

// Modular function to scrape tweets
export async function scrapeTweets(searchUrl: string, filename: string, targetCount: number = 100) {
  console.log("🌐 Launching browser...");
  const browser = await chromium.launch({
    headless: true,
    args: [
      '--disable-gpu',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-extensions',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding'
    ],
    timeout: 10000 // If it doesn't open in 10s, fail early
  });
  
  const context = await browser.newContext();
  const parsed = await getParsedCookies();
  await context.addCookies(parsed);

  const page = await context.newPage();
  await page.goto(searchUrl);

  const capturedTweets = new Map();
  let emptyScrollCount = 0;

  console.log(`🚀 Starting scrape for ${targetCount} tweets...`);

  while (capturedTweets.size < targetCount) {
    try {
      await page.waitForSelector('[data-testid="tweet"]', { timeout: 10000 });
    } catch (e) {
      console.log("⚠️ Feed loading slowly...");
    }

    const tweetElements = page.locator('article[data-testid="tweet"]');
    const count = await tweetElements.count();
    const initialSize = capturedTweets.size;

    for (let i = 0; i < count; i++) {
      const data = await tweetElements.nth(i).evaluate((node) => {
        const text = (node.querySelector('[data-testid="tweetText"]') as HTMLElement)?.innerText || "";
        const images = Array.from(node.querySelectorAll('img[src^="https://pbs.twimg.com/media"]'))
          .map(img => (img as HTMLImageElement).src).join('; ');

        const linkElement = node.querySelector('time')?.closest('a');
        const tweetUrl = linkElement ? `https://x.com${linkElement.getAttribute('href')}` : "";
        const tweetId = tweetUrl.split('/').pop() || "";

        const getMetric = (id: string) => {
          const btn = node.querySelector(`button[data-testid="${id}"]`);
          return btn ? (btn as HTMLElement).innerText.trim() : "0";
        };

        return {
          tweetId, tweetUrl, text: text.replace(/"/g, '""').replace(/\n/g, " "),
          replies: getMetric("reply"), retweets: getMetric("retweet"), likes: getMetric("like"),
          images
        };
      });

      if (data.tweetId && !capturedTweets.has(data.tweetId)) {
        capturedTweets.set(data.tweetId, data);
      }
      if (capturedTweets.size >= targetCount) break;
    }

    // Check for rate limits
    if (capturedTweets.size === initialSize) {
      emptyScrollCount++;
    } else {
      emptyScrollCount = 0;
    }

    if (emptyScrollCount >= 3) {
      console.log("🛑 Waiting 60s for rate limit...");
      await page.waitForTimeout(60000);
      emptyScrollCount = 0;
      await page.reload();
    }

    console.log(`📊 Collected: ${capturedTweets.size}/${targetCount}`);
    await page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });
    await page.waitForTimeout(2500);
  }

  // Generate CSV
  const header = "TWEET_ID,URL,CONTENT,REPLIES,RETWEETS,LIKES,IMAGE_URLS\n";
  const rows = Array.from(capturedTweets.values()).map(t =>
    `"${t.tweetId}","${t.tweetUrl}","${t.text}","${t.replies}","${t.retweets}","${t.likes}","${t.images}"`
  ).join("\n");

  await fs.writeFile(filename, header + rows);
  console.log(`✅ Finished! File saved: ${filename}`);

  await browser.close();
  return capturedTweets.size;
}

// Example usage
async function main() {
  const SEARCH_URL_AFTER = "https://x.com/search?q=filter%3Aimages%20(%23georgefloyd)%20until%3A2020-06-25%20since%3A2020-05-25%20filter%3Alinks%20-filter%3Areplies&src=typed_query";
  const FILENAME = "after_floyd_100.csv";
  const TARGET_COUNT = 100;
  
  await scrapeTweets(SEARCH_URL_AFTER, FILENAME, TARGET_COUNT);
}

main().catch(console.error);