import { expect, test } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

type AccessibilityBaseline = {
  browser: string;
  issues: Array<{
    id: string;
    impact: string | null;
    help: string;
    targets: string[];
  }>;
};

const sectionIds = ['home', 'skills', 'projects', 'experience', 'certifications', 'contact'];
const accessibilityBaseline = JSON.parse(
  await readFile('tests/accessibility/baseline.json', 'utf8'),
) as AccessibilityBaseline;

test('loads the portfolio without browser errors and preserves its sections', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/');
  await expect(page).toHaveTitle('Abhijith Senthilkumar');

  for (const sectionId of sectionIds) {
    await expect(page.locator(`main section#${sectionId}`)).toHaveCount(1);
  }

  expect(pageErrors).toEqual([]);
});

test('desktop navigation follows each existing section anchor', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');

  const navigation = page.locator('#primary-navigation');
  await expect(navigation).toBeVisible();
  await expect(navigation.locator('a')).toHaveCount(sectionIds.length);

  for (const sectionId of sectionIds) {
    const link = navigation.locator(`a[href="#${sectionId}"]`);
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(new RegExp(`#${sectionId}$`));
  }
});

test('mobile navigation opens, closes on Escape, and closes after anchor navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const toggle = page.locator('.menu-toggle');
  const navigation = page.locator('#primary-navigation');
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAccessibleName('Open navigation menu');
  await expect(navigation).toHaveCSS('opacity', '0');
  await expect(navigation).toHaveCSS('pointer-events', 'none');

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveAccessibleName('Close navigation menu');
  await expect(navigation).toHaveCSS('opacity', '1');
  await expect(navigation).toHaveCSS('pointer-events', 'auto');

  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toHaveAccessibleName('Open navigation menu');
  await expect(navigation).toHaveCSS('opacity', '0');
  await expect(navigation).toHaveCSS('pointer-events', 'none');

  await toggle.click();
  await navigation.getByRole('link', { name: 'Projects', exact: true }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toHaveAccessibleName('Open navigation menu');
});

test('project cards keep their accessible expandable behavior', async ({ page }) => {
  await page.goto('/');

  const firstProject = page.locator('[data-project-card]').first();
  const toggle = firstProject.getByRole('button', { name: 'Click to view more details' });
  const details = firstProject.locator('[data-project-details]');

  await expect(page.locator('[data-project-card]')).toHaveCount(4);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(firstProject.getByRole('button', { name: 'Hide details' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(details).toBeVisible();
  await firstProject.getByRole('button', { name: 'Hide details' }).click();
  await expect(details).not.toBeVisible();
});

test('retains resume, professional, project, and certification link targets', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('a[download="Abhijith_Senthilkumar_Resume.pdf"]')).toHaveAttribute(
    'href',
    'resume.pdf',
  );
  await expect(page.locator('a[href="mailto:abhijith.unilu@gmail.com"]')).toHaveCount(2);
  await expect(
    page.locator('a[href="https://www.linkedin.com/in/abhijith-senthilkumar/"]'),
  ).toHaveCount(2);
  await expect(page.locator('a[href="https://github.com/abhi-jith23"]')).toHaveCount(2);
  await expect(page.locator('a[href^="https://github.com/abhi-jith23/"]')).toHaveCount(4);
  await expect(page.locator('a[href^="https://drive.google.com/file/d/"]')).toHaveCount(2);

  const resumeResponse = await page.request.get('/resume.pdf');
  expect(resumeResponse.status()).toBe(200);
  expect(resumeResponse.headers()['content-type']).toMatch(/^application\/pdf/);
});

test('loads local images and fonts and has no mobile horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  const assetState = await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('400 16px Inter'),
      document.fonts.load('400 16px "Archivo Black"'),
      document.fonts.load('400 16px "Instrument Serif"'),
    ]);
    return {
      imageCount: document.images.length,
      allImagesLoaded: Array.from(document.images).every(
        (image) => image.complete && image.naturalWidth > 0,
      ),
      interLoaded: document.fonts.check('400 16px Inter'),
      archivoLoaded: document.fonts.check('400 16px "Archivo Black"'),
      instrumentSerifLoaded: document.fonts.check('400 16px "Instrument Serif"'),
      viewportWidth: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
    };
  });

  expect(assetState.imageCount).toBeGreaterThan(0);
  expect(assetState.allImagesLoaded).toBe(true);
  expect(assetState.interLoaded).toBe(true);
  expect(assetState.archivoLoaded).toBe(true);
  expect(assetState.instrumentSerifLoaded).toBe(true);
  expect(assetState.documentWidth).toBeLessThanOrEqual(assetState.viewportWidth);
});

test('axe reports baseline accessibility issues and fails on new serious regressions', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  const results = await new AxeBuilder({ page }).analyze();
  const baselineKeys = new Set(
    accessibilityBaseline.issues.flatMap((issue) =>
      issue.targets.map((target) => `${issue.id}|${issue.impact}|${target}`),
    ),
  );
  const seriousImpacts = new Set(['serious', 'critical']);
  const newSeriousIssues = results.violations.flatMap((violation) =>
    violation.nodes
      .map((node) => ({ violation, target: node.target.join(',') }))
      .filter(
        ({ violation, target }) =>
          seriousImpacts.has(violation.impact ?? '') &&
          !baselineKeys.has(`${violation.id}|${violation.impact}|${target}`),
      ),
  );

  const currentIssues = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    targets: violation.nodes.map((node) => node.target.join(',')),
  }));
  console.info(
    `Axe scan (${accessibilityBaseline.browser} baseline): ${JSON.stringify({ currentIssues, newSeriousIssues: newSeriousIssues.length })}`,
  );
  expect(newSeriousIssues).toEqual([]);
});
