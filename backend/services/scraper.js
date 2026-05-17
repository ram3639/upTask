const puppeteer = require('puppeteer');

/**
 * Scrape a webpage and extract potential task items.
 * Looks for common patterns: dates, list items, headings, table rows.
 *
 * @param {string} url - The URL to scrape
 * @returns {Promise<Array>} Array of extracted task objects
 */
const scrapeTasksFromUrl = async (url) => {
  let browser = null;

  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();

    // Set a reasonable timeout and viewport
    await page.setDefaultNavigationTimeout(30000);
    await page.setViewport({ width: 1280, height: 800 });

    await page.goto(url, { waitUntil: 'networkidle2' });

    // Extract structured content from the page
    const extracted = await page.evaluate(() => {
      const items = [];

      // Strategy 1: Look for table rows with date-like content
      const tables = document.querySelectorAll('table');
      tables.forEach((table) => {
        const rows = table.querySelectorAll('tr');
        rows.forEach((row) => {
          const cells = row.querySelectorAll('td, th');
          if (cells.length >= 2) {
            const text = Array.from(cells)
              .map((c) => c.textContent.trim())
              .join(' — ');
            if (text.length > 5 && text.length < 500) {
              items.push({ text, type: 'table' });
            }
          }
        });
      });

      // Strategy 2: Look for list items
      const listItems = document.querySelectorAll(
        'ul li, ol li, .assignment, .task-item, [class*="assignment"], [class*="task"]'
      );
      listItems.forEach((li) => {
        const text = li.textContent.trim();
        if (text.length > 5 && text.length < 500) {
          items.push({ text, type: 'list' });
        }
      });

      // Strategy 3: Headings followed by paragraphs
      const headings = document.querySelectorAll('h2, h3, h4');
      headings.forEach((h) => {
        const text = h.textContent.trim();
        const nextEl = h.nextElementSibling;
        const detail = nextEl ? nextEl.textContent.trim().slice(0, 200) : '';
        if (text.length > 3) {
          items.push({
            text: detail ? `${text}: ${detail}` : text,
            type: 'heading',
          });
        }
      });

      return items;
    });

    return extracted;
  } catch (error) {
    console.error('Scraper error:', error.message);
    throw new Error(`Failed to scrape URL: ${error.message}`);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

module.exports = { scrapeTasksFromUrl };
