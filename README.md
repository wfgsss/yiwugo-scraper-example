# Yiwugo Scraper Example

[![CI](https://github.com/wfgsss/yiwugo-scraper-example/actions/workflows/ci.yml/badge.svg)](https://github.com/wfgsss/yiwugo-scraper-example/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Apify Store](https://img.shields.io/badge/Apify-Store-00C853?logo=apify)](https://apify.com/jungle_intertwining/yiwugo-scraper)
[![Node.js](https://img.shields.io/badge/Node.js-18%20%7C%2020%20%7C%2022-339933?logo=node.js)](https://nodejs.org)

Example code and scripts for the [Yiwugo.com Scraper](https://apify.com/jungle_intertwining/yiwugo-scraper) on Apify — extract product data from China's largest B2B wholesale marketplace.

## What is Yiwugo.com?

[Yiwugo.com](https://www.yiwugo.com) (义乌购) is China's largest B2B wholesale marketplace, featuring millions of products from Yiwu — the world's largest small commodity market. This scraper extracts product data including prices, suppliers, specifications, and images.

## Quick Start

### Option 1: No Code (Apify Console)

1. Go to [Yiwugo Scraper](https://apify.com/jungle_intertwining/yiwugo-scraper) on Apify Store
2. Click **"Try for free"**
3. Enter a search URL or product URL
4. Hit **Start** → download results as JSON/CSV/Excel

### Option 2: JavaScript

```javascript
const { ApifyClient } = require('apify-client');

const client = new ApifyClient({ token: 'YOUR_APIFY_TOKEN' });

const run = await client.actor("jungle_intertwining/yiwugo-scraper").call({
    startUrls: [{ url: "https://www.yiwugo.com/search/p-1.html?keywords=backpack" }],
    maxItems: 50,
    proxyConfiguration: { useApifyProxy: true },
});

const { items } = await client.dataset(run.defaultDatasetId).listItems();
console.log(`Got ${items.length} products`);
```

### Option 3: Python

```python
from apify_client import ApifyClient

client = ApifyClient("YOUR_APIFY_TOKEN")

run = client.actor("jungle_intertwining/yiwugo-scraper").call(run_input={
    "startUrls": [{"url": "https://www.yiwugo.com/search/p-1.html?keywords=backpack"}],
    "maxItems": 50,
    "proxyConfiguration": {"useApifyProxy": True},
})

for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print(f"{item['title']} - {item['price']}")
```

## Sample Output

Each product is returned as a structured JSON object:

```json
{
  "title": "2026新款时尚双肩包 大容量旅行背包",
  "price": "¥25.00 - ¥38.00",
  "minOrder": "100 pieces",
  "supplier": "义乌市锦程箱包有限公司",
  "location": "Yiwu, Zhejiang",
  "category": "Bags & Luggage > Backpacks",
  "images": [
    "https://img.yiwugo.com/img/product/2026/01/backpack-001.jpg",
    "https://img.yiwugo.com/img/product/2026/01/backpack-002.jpg"
  ],
  "specifications": {
    "Material": "Oxford cloth",
    "Size": "30×15×45cm",
    "Weight": "0.6kg",
    "Color": "Black, Navy, Grey"
  },
  "url": "https://www.yiwugo.com/offer/123456.html",
  "scrapedAt": "2026-02-12T10:30:00.000Z"
}
```

## Input Examples

**Search by keyword:**
```json
{
  "startUrls": [{ "url": "https://www.yiwugo.com/search/p-1.html?keywords=led+lights" }],
  "maxItems": 100
}
```

**Scrape a specific product:**
```json
{
  "startUrls": [{ "url": "https://www.yiwugo.com/offer/123456.html" }]
}
```

**Browse a category:**
```json
{
  "startUrls": [{ "url": "https://www.yiwugo.com/category/bags/" }],
  "maxItems": 200
}
```

## Use Cases

### Price Monitoring

Track wholesale price changes over time. Run on a schedule and compare snapshots:

```javascript
const { ApifyClient } = require('apify-client');
const fs = require('fs');

const client = new ApifyClient({ token: 'YOUR_APIFY_TOKEN' });

async function monitorPrices() {
    const run = await client.actor("jungle_intertwining/yiwugo-scraper").call({
        startUrls: [{ url: "https://www.yiwugo.com/search/p-1.html?keywords=led+lights" }],
        maxItems: 200,
        proxyConfiguration: { useApifyProxy: true },
    });

    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    const snapshot = {
        date: new Date().toISOString().split('T')[0],
        products: items.map(({ title, price, supplier, url }) => ({ title, price, supplier, url })),
    };

    // Load history and detect changes
    const historyFile = 'price-history.json';
    const history = fs.existsSync(historyFile) ? JSON.parse(fs.readFileSync(historyFile, 'utf8')) : [];
    
    if (history.length > 0) {
        const prevMap = Object.fromEntries(history.at(-1).products.map(p => [p.url, p.price]));
        for (const p of snapshot.products) {
            if (prevMap[p.url] && prevMap[p.url] !== p.price) {
                console.log(`💰 ${p.title}: ${prevMap[p.url]} → ${p.price}`);
            }
        }
    }

    history.push(snapshot);
    fs.writeFileSync(historyFile, JSON.stringify(history, null, 2));
    console.log(`Saved ${items.length} products (${snapshot.date})`);
}

monitorPrices();
```

> **Tip:** Use [Apify Schedules](https://docs.apify.com/platform/schedules) to run daily/weekly without a server.

### Supplier Comparison

Find the best suppliers across multiple product categories:

```python
from apify_client import ApifyClient
import json

client = ApifyClient("YOUR_APIFY_TOKEN")
keywords = ["bluetooth speaker", "bluetooth earphone", "wireless charger"]
all_products = []

for kw in keywords:
    run = client.actor("jungle_intertwining/yiwugo-scraper").call(run_input={
        "startUrls": [{"url": f"https://www.yiwugo.com/search/p-1.html?keywords={kw.replace(' ', '+')}"}],
        "maxItems": 50,
        "proxyConfiguration": {"useApifyProxy": True},
    })
    for item in client.dataset(run["defaultDatasetId"]).iterate_items():
        item["search_keyword"] = kw
        all_products.append(item)

# Rank suppliers by product variety
suppliers = {}
for p in all_products:
    suppliers.setdefault(p.get("supplier", "Unknown"), []).append(p)

for name, products in sorted(suppliers.items(), key=lambda x: -len(x[1]))[:10]:
    print(f"  {name}: {len(products)} products")
```

### Export to CSV

```python
from apify_client import ApifyClient
import csv

client = ApifyClient("YOUR_APIFY_TOKEN")

run = client.actor("jungle_intertwining/yiwugo-scraper").call(run_input={
    "startUrls": [{"url": "https://www.yiwugo.com/search/p-1.html?keywords=toys"}],
    "maxItems": 500,
    "proxyConfiguration": {"useApifyProxy": True},
})

items = list(client.dataset(run["defaultDatasetId"]).iterate_items())
if items:
    with open("yiwugo-products.csv", "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=["title", "price", "minOrder", "supplier", "location", "url"], extrasaction="ignore")
        writer.writeheader()
        writer.writerows(items)
    print(f"Exported {len(items)} products")
```

## Scripts

The [`examples/`](examples/) directory contains ready-to-run scripts:

| Script | Description | Usage |
|--------|-------------|-------|
| [price-monitor.js](examples/price-monitor.js) | Track prices over time, detect changes | `APIFY_TOKEN=xxx node examples/price-monitor.js "led lights" 100` |

## Resources

- 🏪 [Yiwugo Scraper on Apify Store](https://apify.com/jungle_intertwining/yiwugo-scraper)
- 📖 [Apify Documentation](https://docs.apify.com)
- 🐍 [Apify Python Client](https://docs.apify.com/api/client/python)
- 🔗 [Apify API Reference](https://docs.apify.com/api/v2)

## Related Articles

- [How to Scrape Yiwugo.com for Wholesale Product Data](https://dev.to/wfgsss/how-to-scrape-yiwugocom-for-wholesale-product-data-4hn)
- [How to Find Cheap Wholesale Suppliers on Yiwugo.com Using Data](https://dev.to/wfgsss/how-to-find-cheap-wholesale-suppliers-on-yiwugocom-using-data-4h1b)
- [Best China Wholesale Data Scrapers 2026](https://dev.to/wfgsss/best-china-wholesale-data-scrapers-2026-a-practical-comparison-1i77)
- [Scraping Chinese E-commerce Sites: Challenges and Solutions](https://dev.to/wfgsss/scraping-chinese-e-commerce-sites-challenges-and-solutions-51bj)
- [How to Monitor Yiwugo Product Prices Automatically](https://dev.to/wfgsss/how-to-monitor-yiwugo-product-prices-automatically-4gch)

## Support

Questions or issues? Visit the [Apify Store page](https://apify.com/jungle_intertwining/yiwugo-scraper) or [open an issue](https://github.com/wfgsss/yiwugo-scraper-example/issues).

## License

[MIT](LICENSE)

---

Built with ❤️ on the [Apify platform](https://apify.com)
