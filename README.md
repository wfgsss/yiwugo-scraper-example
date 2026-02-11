# Yiwugo Scraper Example

Example code for using the [Yiwugo.com Scraper](https://apify.com/jungle_intertwining/yiwugo-scraper) on Apify.

**Built on the [Apify platform](https://apify.com)** - the web scraping and automation platform trusted by developers worldwide.

## What is Yiwugo.com?

Yiwugo.com (义乌购) is China's largest B2B wholesale marketplace, featuring millions of products from Yiwu - the world's largest small commodity market. This scraper helps you extract product data including prices, suppliers, specifications, and images.

## Quick Start

### Using the Apify Console

1. Visit the [Yiwugo Scraper](https://apify.com/jungle_intertwining/yiwugo-scraper) on Apify Store
2. Click "Try for free"
3. Configure your input (see examples below)
4. Run the scraper and download results

### Using the Apify API

```javascript
const { ApifyClient } = require('apify-client');

const client = new ApifyClient({
    token: 'YOUR_APIFY_TOKEN',
});

const input = {
    "startUrls": [
        { "url": "https://www.yiwugo.com/search/p-1.html?keywords=backpack" }
    ],
    "maxItems": 50,
    "proxyConfiguration": {
        "useApifyProxy": true
    }
};

const run = await client.actor("jungle_intertwining/yiwugo-scraper").call(input);
const { items } = await client.dataset(run.defaultDatasetId).listItems();

console.log(items);
```

### Using Python

```python
from apify_client import ApifyClient

client = ApifyClient("YOUR_APIFY_TOKEN")

run_input = {
    "startUrls": [
        {"url": "https://www.yiwugo.com/search/p-1.html?keywords=backpack"}
    ],
    "maxItems": 50,
    "proxyConfiguration": {"useApifyProxy": True},
}

run = client.actor("jungle_intertwining/yiwugo-scraper").call(run_input=run_input)

for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print(f"{item['title']} - {item['price']}")
```

## Example Use Cases

### 1. Search Products by Keyword

Extract products from search results:

```json
{
  "startUrls": [
    { "url": "https://www.yiwugo.com/search/p-1.html?keywords=backpack" }
  ],
  "maxItems": 100
}
```

### 2. Scrape Specific Product Details

Get detailed information for specific products:

```json
{
  "startUrls": [
    { "url": "https://www.yiwugo.com/offer/123456.html" }
  ]
}
```

### 3. Monitor Category Products

Track products in a specific category:

```json
{
  "startUrls": [
    { "url": "https://www.yiwugo.com/category/bags/" }
  ],
  "maxItems": 200
}
```

### 4. Price Monitoring

Track price changes over time by running the scraper on a schedule. Save results to a database or spreadsheet and compare across runs:

```javascript
const { ApifyClient } = require('apify-client');
const fs = require('fs');

const client = new ApifyClient({ token: 'YOUR_APIFY_TOKEN' });

async function monitorPrices() {
    const input = {
        startUrls: [
            { url: "https://www.yiwugo.com/search/p-1.html?keywords=led+lights" }
        ],
        maxItems: 200,
        proxyConfiguration: { useApifyProxy: true },
    };

    const run = await client.actor("jungle_intertwining/yiwugo-scraper").call(input);
    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    const snapshot = {
        date: new Date().toISOString().split('T')[0],
        products: items.map(item => ({
            title: item.title,
            price: item.price,
            supplier: item.supplier,
            url: item.url,
        })),
    };

    // Append to price history file
    const historyFile = 'price-history.json';
    const history = fs.existsSync(historyFile)
        ? JSON.parse(fs.readFileSync(historyFile, 'utf8'))
        : [];
    history.push(snapshot);
    fs.writeFileSync(historyFile, JSON.stringify(history, null, 2));

    // Detect price changes
    if (history.length >= 2) {
        const prev = history[history.length - 2];
        const prevMap = Object.fromEntries(prev.products.map(p => [p.url, p.price]));
        for (const product of snapshot.products) {
            const oldPrice = prevMap[product.url];
            if (oldPrice && oldPrice !== product.price) {
                console.log(`Price changed: ${product.title}`);
                console.log(`  ${oldPrice} → ${product.price}`);
            }
        }
    }

    console.log(`Saved ${items.length} products (${snapshot.date})`);
}

monitorPrices();
```

**Tip:** Use [Apify Schedules](https://docs.apify.com/platform/schedules) to run this daily or weekly without any server.

### 5. Supplier Comparison

Compare products across multiple suppliers to find the best deals:

```python
from apify_client import ApifyClient
import json

client = ApifyClient("YOUR_APIFY_TOKEN")

keywords = ["bluetooth speaker", "bluetooth earphone", "wireless charger"]
all_products = []

for kw in keywords:
    run_input = {
        "startUrls": [
            {"url": f"https://www.yiwugo.com/search/p-1.html?keywords={kw.replace(' ', '+')}"}
        ],
        "maxItems": 50,
        "proxyConfiguration": {"useApifyProxy": True},
    }
    run = client.actor("jungle_intertwining/yiwugo-scraper").call(run_input=run_input)
    for item in client.dataset(run["defaultDatasetId"]).iterate_items():
        item["search_keyword"] = kw
        all_products.append(item)

# Group by supplier
suppliers = {}
for p in all_products:
    name = p.get("supplier", "Unknown")
    suppliers.setdefault(name, []).append(p)

# Rank suppliers by product count
ranked = sorted(suppliers.items(), key=lambda x: len(x[1]), reverse=True)
print("Top suppliers by product variety:")
for name, products in ranked[:10]:
    print(f"  {name}: {len(products)} products")

# Save full results
with open("supplier-comparison.json", "w", encoding="utf-8") as f:
    json.dump(all_products, f, ensure_ascii=False, indent=2)
```

### 6. Bulk Data Export to CSV

Export scraped data to CSV for use in Excel or Google Sheets:

```python
from apify_client import ApifyClient
import csv

client = ApifyClient("YOUR_APIFY_TOKEN")

run_input = {
    "startUrls": [
        {"url": "https://www.yiwugo.com/search/p-1.html?keywords=toys"}
    ],
    "maxItems": 500,
    "proxyConfiguration": {"useApifyProxy": True},
}

run = client.actor("jungle_intertwining/yiwugo-scraper").call(run_input=run_input)
items = list(client.dataset(run["defaultDatasetId"]).iterate_items())

if items:
    fields = ["title", "price", "minOrder", "supplier", "location", "url"]
    with open("yiwugo-products.csv", "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(items)
    print(f"Exported {len(items)} products to yiwugo-products.csv")
```

## Output Format

The scraper returns structured data in JSON format:

```json
{
  "title": "Fashion Backpack",
  "price": "¥25.00",
  "minOrder": "100 pieces",
  "supplier": "Yiwu Fashion Bags Co., Ltd.",
  "location": "Yiwu, Zhejiang",
  "images": ["https://..."],
  "specifications": {...},
  "url": "https://www.yiwugo.com/offer/123456.html"
}
```

## Example Scripts

The `examples/` directory contains ready-to-run scripts:

- **[price-monitor.js](examples/price-monitor.js)** — Track product prices over time and detect changes. Run daily/weekly via cron or [Apify Schedules](https://docs.apify.com/platform/schedules).

```bash
APIFY_TOKEN=your_token node examples/price-monitor.js "led lights" 100
```

## Resources

- [Yiwugo Scraper on Apify Store](https://apify.com/jungle_intertwining/yiwugo-scraper)
- [Apify Documentation](https://docs.apify.com)
- [Apify API Reference](https://docs.apify.com/api/v2)
- [Apify Python Client](https://docs.apify.com/api/client/python)

## Related Articles

- [How to Find Cheap Wholesale Suppliers on Yiwugo.com Using Data](https://dev.to/wfgsss/how-to-find-cheap-wholesale-suppliers-on-yiwugocom-using-data-4h1b)
- [Yiwugo.com Product Data API: A Developer's Guide](https://wangfuguihashnodedev.hashnode.dev/yiwugocom-product-data-api-a-developers-guide)
- [Best China Wholesale Data Scrapers 2026](https://dev.to/wfgsss/best-china-wholesale-data-scrapers-2026-a-practical-comparison-1i77)

## Support

For issues or questions about the scraper, please visit the [Apify Store page](https://apify.com/jungle_intertwining/yiwugo-scraper) and leave a comment.

## License

MIT

---

Powered by [@apify](https://apify.com)
