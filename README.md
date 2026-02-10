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

## Code Examples

See the [examples](./examples) directory for more detailed code samples:

- `basic-search.js` - Simple product search
- `bulk-scraping.js` - Scrape multiple categories
- `data-processing.js` - Process and analyze scraped data

## Resources

- [Yiwugo Scraper on Apify Store](https://apify.com/jungle_intertwining/yiwugo-scraper)
- [Apify Documentation](https://docs.apify.com)
- [Apify API Reference](https://docs.apify.com/api/v2)

## Support

For issues or questions about the scraper, please visit the [Apify Store page](https://apify.com/jungle_intertwining/yiwugo-scraper) and leave a comment.

## License

MIT

---

Powered by [@apify](https://apify.com)
