import { expect, test } from '@playwright/test';

const visualCases = [
  { name: 'desktop-1440x900.png', width: 1440, height: 900 },
  { name: 'tablet-768x1024.png', width: 768, height: 1024 },
  { name: 'mobile-390x844.png', width: 390, height: 844 },
];

test.beforeEach(async ({ browser }) => {
  expect(browser.version()).toBe('151.0.7922.169');
});

for (const viewport of visualCases) {
  test(`matches the pre-migration ${viewport.width}x${viewport.height} reference`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot(viewport.name, {
      animations: 'disabled',
      caret: 'hide',
      maxDiffPixelRatio: 0.01,
      scale: 'css',
      stylePath: 'tests/visual/screenshot.css',
      threshold: 0.18,
    });
  });
}
