# X-Scrape 🐦

A powerful Twitter/X scraper built with Playwright that extracts tweet data including text, metrics, and media URLs.

## Features

- 🚀 **Automated Scraping**: Scrapes tweets from any X.com search URL
- 📊 **Rich Data Extraction**: Captures tweet text, replies, retweets, likes, and image URLs
- 🔄 **Rate Limit Handling**: Automatically detects and waits for rate limits
- 🍪 **Cookie Authentication**: Uses browser cookies for authenticated access
- 📁 **CSV Export**: Exports data to structured CSV format
- ⚡ **Performance Optimized**: Headless browser with optimized settings

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Valid X.com cookies (see setup)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/x-scrape.git
cd x-scrape
```

2. Install dependencies:
```bash
npm install
```

## Setup

### 1. Get X.com Cookies

1. Log in to X.com in your browser
2. Open Developer Tools (F12)
3. Go to Application/Storage → Cookies → https://x.com
4. Copy all cookie values or export them
5. Create a `cookies.json` file in the project root with the following format:

```json
[
  "auth_token=your_auth_token_here; Domain=.x.com; Path=/; Secure; HttpOnly",
  "ct0=your_csrf_token_here; Domain=.x.com; Path=/; Secure; HttpOnly"
]
```

### 2. Environment Variables (Optional)

Create a `.env` file for any additional configuration:

```env
# Optional: Add any environment variables here
```

## Usage

### Basic Usage

```bash
npm start
```

This will run the example configuration in `main.ts`.

### Custom Scraping

Modify the `main()` function in `main.ts` with your desired parameters:

```typescript
async function main() {
  const SEARCH_URL = "https://x.com/search?q=your_search_query";
  const FILENAME = "output.csv";
  const TARGET_COUNT = 100;
  
  await scrapeTweets(SEARCH_URL, FILENAME, TARGET_COUNT);
}
```

### Search URL Examples

- **Recent tweets with hashtag**: `https://x.com/search?q=%23hashtag&src=typed_query`
- **Tweets from specific date range**: `https://x.com/search?q=since%3A2024-01-01%20until%3A2024-01-31&src=typed_query`
- **Tweets with images**: `https://x.com/search?q=filter%3Aimages%20%23hashtag&src=typed_query`
- **Tweets with links**: `https://x.com/search?q=filter%3Alinks%20%23hashtag&src=typed_query`

## API Reference

### `scrapeTweets(searchUrl, filename, targetCount)`

Scrapes tweets from a given X.com search URL.

**Parameters:**
- `searchUrl` (string): The X.com search URL to scrape
- `filename` (string): Output CSV filename
- `targetCount` (number): Number of tweets to collect (default: 100)

**Returns:**
- `Promise<number>`: Number of tweets successfully scraped

### Output Format

The scraper generates a CSV file with the following columns:

| Column | Description |
|--------|-------------|
| TWEET_ID | Unique tweet identifier |
| URL | Direct link to the tweet |
| CONTENT | Tweet text content |
| REPLIES | Number of replies |
| RETWEETS | Number of retweets |
| LIKES | Number of likes |
| IMAGE_URLS | Semicolon-separated image URLs |

## Rate Limiting

The scraper automatically handles rate limits by:
- Detecting when no new tweets are found after scrolling
- Waiting 60 seconds when rate limits are detected
- Reloading the page to reset the session

## Development

### Scripts

- `npm start`: Run the main scraper
- `npm test`: Run Playwright tests (if configured)

### Project Structure

```
x-scrape/
├── main.ts              # Main scraper logic
├── test.ts              # Test files
├── playwright.config.ts # Playwright configuration
├── package.json         # Dependencies and scripts
├── cookies.json         # X.com authentication cookies
└── .gitignore          # Git ignore rules
```

## Dependencies

- **playwright**: Browser automation framework
- **@the-convocation/twitter-scraper**: Twitter scraping utilities
- **cycletls**: HTTP client with advanced features
- **typescript**: TypeScript compiler
- **ts-node**: TypeScript execution runtime

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Ensure your `cookies.json` contains valid, up-to-date cookies
   - Check that cookies include `auth_token` and `ct0`

2. **Rate Limiting**
   - The scraper automatically handles rate limits
   - For large scraping jobs, consider increasing wait times

3. **Browser Launch Issues**
   - Ensure you have sufficient system resources
   - Try running with `headless: false` for debugging

### Debug Mode

To run with visible browser for debugging:

```typescript
const browser = await chromium.launch({
  headless: false,
  // ... other options
});
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Disclaimer

This tool is for educational and research purposes only. Please respect Twitter's Terms of Service and use responsibly. The authors are not responsible for any misuse of this software.

## Support

If you encounter any issues or have questions, please open an issue on GitHub.
