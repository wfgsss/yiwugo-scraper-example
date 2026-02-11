/**
 * Yiwugo Price Monitor
 *
 * Tracks product prices over time and detects changes.
 * Run on a schedule (daily/weekly) via cron, Apify Schedules, or GitHub Actions.
 *
 * Usage:
 *   APIFY_TOKEN=your_token node examples/price-monitor.js [keyword] [maxItems]
 *
 * Examples:
 *   node examples/price-monitor.js "led lights" 100
 *   node examples/price-monitor.js backpack
 */

const { ApifyClient } = require('apify-client');
const fs = require('fs');
const path = require('path');

const HISTORY_DIR = path.join(__dirname, '..', 'data');
const HISTORY_FILE = path.join(HISTORY_DIR, 'price-history.json');

async function run() {
    const token = process.env.APIFY_TOKEN;
    if (!token) {
        console.error('Error: Set APIFY_TOKEN environment variable');
        process.exit(1);
    }

    const keyword = process.argv[2] || 'backpack';
    const maxItems = parseInt(process.argv[3], 10) || 100;
    const today = new Date().toISOString().split('T')[0];

    console.log(`[${today}] Scraping "${keyword}" (max ${maxItems} items)...`);

    const client = new ApifyClient({ token });

    const run = await client.actor('jungle_intertwining/yiwugo-scraper').call({
        startUrls: [
            { url: `https://www.yiwugo.com/search/p-1.html?keywords=${encodeURIComponent(keyword)}` },
        ],
        maxItems,
        proxyConfiguration: { useApifyProxy: true },
    });

    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    console.log(`Fetched ${items.length} products.`);

    // Build today's snapshot
    const snapshot = {
        date: today,
        keyword,
        products: items.map((item) => ({
            title: item.title,
            price: item.price,
            supplier: item.supplier,
            url: item.url,
        })),
    };

    // Load history
    if (!fs.existsSync(HISTORY_DIR)) fs.mkdirSync(HISTORY_DIR, { recursive: true });
    const history = fs.existsSync(HISTORY_FILE)
        ? JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'))
        : [];

    // Detect price changes against last run with the same keyword
    const prev = [...history].reverse().find((h) => h.keyword === keyword);
    if (prev) {
        const prevMap = Object.fromEntries(prev.products.map((p) => [p.url, p.price]));
        const changes = [];
        for (const product of snapshot.products) {
            const oldPrice = prevMap[product.url];
            if (oldPrice && oldPrice !== product.price) {
                changes.push({ title: product.title, from: oldPrice, to: product.price, url: product.url });
            }
        }
        if (changes.length) {
            console.log(`\n🔔 ${changes.length} price change(s) since ${prev.date}:\n`);
            for (const c of changes) {
                console.log(`  ${c.title}`);
                console.log(`    ${c.from} → ${c.to}`);
                console.log(`    ${c.url}\n`);
            }
        } else {
            console.log(`\nNo price changes since ${prev.date}.`);
        }
    } else {
        console.log('\nFirst run for this keyword — no comparison available yet.');
    }

    // Save snapshot
    history.push(snapshot);
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));
    console.log(`History saved (${history.length} total snapshots).`);
}

run().catch((err) => {
    console.error('Error:', err.message);
    process.exit(1);
});
