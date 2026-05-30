import { NextRequest, NextResponse } from "next/server";
import { chromium } from "playwright";

export async function POST(req: NextRequest) {
  let browser = null;

  try {
    let { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: "Invalid Skool URL" }, { status: 400 });
    }

    // Normalize URL - add https:// if missing (Playwright requires protocol)
    url = url.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    if (!url.includes("skool.com")) {
      return NextResponse.json({ error: "Invalid Skool URL" }, { status: 400 });
    }

    // Launch a real browser (YOLO mode for reliable scraping)
    browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
      ],
    });

    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      viewport: { width: 1920, height: 1080 },
      locale: 'en-US',
    });

    const page = await context.newPage();

    // Go to the Skool page and wait for it to actually render
    await page.goto(url, { 
      waitUntil: 'networkidle', 
      timeout: 30000 
    });

    // Give it a moment for any late-loading content
    await page.waitForTimeout(1500);

    // Extract data using multiple strategies (Skool changes their DOM often)
    const data = await page.evaluate(() => {
      // Try to find community name
      const nameSelectors = [
        'h1',
        '[data-testid="community-name"]',
        'header h1',
        '.community-header h1',
        'title'
      ];
      
      let name = "Unknown Skool Group";
      for (const selector of nameSelectors) {
        const el = document.querySelector(selector);
        if (el?.textContent?.trim()) {
          name = el.textContent.trim();
          break;
        }
      }

      // Try to find description
      let description = "A thriving community on Skool.";
      const descSelectors = [
        'meta[name="description"]',
        '[data-testid="community-description"]',
        '.community-description',
        'main p',
        '.about-section p'
      ];
      
      for (const selector of descSelectors) {
        if (selector.startsWith('meta')) {
          const meta = document.querySelector(selector) as HTMLMetaElement;
          if (meta?.content) {
            description = meta.content;
            break;
          }
        } else {
          const el = document.querySelector(selector);
          const text = el?.textContent?.trim();
          if (text && text.length > 20) {
            description = text;
            break;
          }
        }
      }

      // Try to find member count (very common patterns on Skool)
      let memberCount = "1k+ members";
      const bodyText = document.body.innerText;
      const memberMatch = bodyText.match(/(\d[\d,.]*[kKmM]?)\s*(members?|students?|joined)/i);
      if (memberMatch) {
        memberCount = memberMatch[0];
      }

      // Try to find cover/logo image
      let image: string | undefined;
      const ogImage = document.querySelector('meta[property="og:image"]') as HTMLMetaElement;
      if (ogImage?.content) {
        image = ogImage.content;
      } else {
        const img = document.querySelector('header img, .community-header img, img[alt*="logo" i], img[alt*="cover" i]');
        if (img) image = (img as HTMLImageElement).src;
      }

      return {
        name: name.substring(0, 80),
        description: description.substring(0, 300),
        memberCount,
        image,
      };
    });

    await browser.close();
    browser = null;

    return NextResponse.json(data);

  } catch (error) {
    console.error("Playwright scraping error:", error);
    if (browser) await browser.close().catch(() => {});
    
    return NextResponse.json(
      { error: "Could not extract group info automatically" },
      { status: 500 }
    );
  }
}
