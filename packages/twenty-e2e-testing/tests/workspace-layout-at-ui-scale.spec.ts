import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1280, height: 742 } });

test('The workspace fills the viewport at 110% interface scale', async ({
  page,
}) => {
  const scalePicker = page.getByText(
    /^(Workspace default|Smaller|Large|Larger) · (90|100|110|125)%$/,
  );
  const largeScale = page.getByRole('option', { name: /^Large\b/ });

  await page.goto('/settings/experience');
  const previousScale = (await scalePicker.innerText()).trim().split(' · ')[0];

  try {
    await scalePicker.click();
    await largeScale.click();
    await expect(scalePicker).toContainText('110%');

    await page.getByRole('button', { name: 'Close settings' }).click();
    await page.getByRole('link', { name: 'Companies', exact: true }).click();
    await expect(
      page.getByText('All Companies', { exact: true }),
    ).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const bottomElement = document.elementFromPoint(
            window.innerWidth / 2,
            window.innerHeight - 1,
          );
          const appRoot = document.querySelector('#root');

          return bottomElement !== appRoot && appRoot?.contains(bottomElement);
        }),
      )
      .toBe(true);

    await page
      .getByRole('button', { name: 'Calculate', exact: true })
      .first()
      .click();
    await expect(page.getByText('Count all', { exact: true })).toBeVisible();
  } finally {
    await page.goto('/settings/experience');
    await scalePicker.click();
    await page
      .getByRole('option')
      .filter({ has: page.getByText(previousScale, { exact: true }) })
      .click();
  }
});
