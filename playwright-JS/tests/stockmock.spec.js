import { test, expect } from '@playwright/test';
import XLSX from 'xlsx';
const path = require('path');

test('Process SPL/SPH events from Excel after login', async ({ page }) => {
  await page.goto('https://www.stockmock.in/#!/login');
  await page.getByRole('textbox', { name: '_ _ _ _ _ _ _ _ _ _' }).fill('8300902016');
  await page.getByRole('textbox', { name: '*********' }).fill('123123x');
  await page.getByRole('button', { name: 'LogIn' }).click();
  await page.getByRole('button', { name: '×' }).nth(1).click();
  await page.getByRole('button', { name: '×' }).click();
  await page.getByRole('link', { name: 'Simulator', exact: true }).click();
  await page.waitForLoadState('domcontentloaded');

  // Load Excel data and extract events
  const workbook = XLSX.readFile('data/Book1.xlsx');
  const sheetName = workbook.SheetNames[0];
  const worksheet = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
  const results = [];
  worksheet.forEach(obj => {
    const rowString = Object.values(obj)[0];
    if (rowString) {
      const datetime = (rowString.trim().split(/\s+/)).find(p => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(p));
      if (rowString.includes('SPH formed')) {
        results.push({ type: 'SPH', datetime });
      } else if (rowString.toLowerCase().includes('spl formed')) {
        results.push({ type: 'SPL', datetime });
      }
    }
  });

  console.log('📌 Extracted Events:', results);

  if (results.length === 0) {
    console.log('No SPL or SPH events found in Excel. Test ends.');
    return;
  }

  const allRows = [];

  for (let i = 0; i < results.length; i++) {
    const event = results[i];
    console.log(`➡️ Processing event: ${JSON.stringify(event)}`);
    try {
      // Date/Time setup for this event + 15 min
      const dateObj = new Date(event.datetime);
      dateObj.setMinutes(dateObj.getMinutes() + 15);

      const month = dateObj.toLocaleDateString('en-US', { month: 'short' });
      const day = dateObj.getDate().toString();
      const year = dateObj.getFullYear().toString();
      let hour = dateObj.getHours().toString();
      let minute = dateObj.getMinutes().toString();

      // Open and set calendar
      await page.locator('div.button.current-date').click();
      await page.waitForTimeout(300);

      await page.getByRole('button', { name: year }).nth(1).click();
      await page.locator(`button.month:has(div.number:has-text("${month}"))`).click();

      // Select correct day in current month (enabled)
      const candidateDates = await page.locator('button.day:not(.other-scope):not([disabled])').elementHandles();
      let found = false;
      for (const btn of candidateDates) {
        const dayNumber = await btn.$eval('.number', el => el.textContent.trim());
        if (dayNumber === day) {
          await btn.click();
          found = true;
          break;
        }
      }
      if (!found) {
        console.error(`❌ Could not find clickable day "${day}" for event:`, event);
        continue;
      }
      await page.waitForTimeout(200); // Allow time for time-picker to update

      // Handle HOUR and MINUTE: match formatting with dropdown options
      const hourDropdown = page.getByRole('combobox').first();
      const minuteDropdown = page.getByRole('combobox').nth(1);
      // Get all available options from dropdown (some may not have leading zeros)
      const hourOptions = await hourDropdown.locator('option').allTextContents();
      const minuteOptions = await minuteDropdown.locator('option').allTextContents();

      // Ensure selected values match one of the options
      if (!hourOptions.includes(hour)) {
        // Try zero-padded or plain if not found
        hour = hour.padStart(2, '0');
        if (!hourOptions.includes(hour)) {
          hour = hour.replace(/^0+/, '');
        }
      }
      if (!minuteOptions.includes(minute)) {
        minute = minute.padStart(2, '0');
        if (!minuteOptions.includes(minute)) {
          minute = minute.replace(/^0+/, '');
        }
      }
      // Fallback to first if still missing (shouldn't be needed)
      if (!hourOptions.includes(hour)) hour = hourOptions[0];
      if (!minuteOptions.includes(minute)) minute = minuteOptions[0];

      console.log(`⌚ Selecting hour: "${hour}" minute: "${minute}" for event: ${event.datetime}`);

      await hourDropdown.selectOption(hour);
      await minuteDropdown.selectOption(minute);

      // Main workflow per event
      const buyButtons = page.locator('.highlight_atm > td > .action_button > .buy_button');
      if (event.type === 'SPL') {
        await buyButtons.first().click();
      } else {
        await buyButtons.nth(1).click();
      }
      await page.waitForLoadState('networkidle').catch(() => {});
      if (event.type === 'SPL') {
        for (let j = 0; j < 3; j++) {
          await page.getByRole('button', { name: '-', exact: true }).nth(1).click();
        }
      } else {
        for (let j = 0; j < 3; j++) {
          await page.getByRole('button', { name: '+', exact: true }).nth(1).click();
        }
        await page.waitForLoadState('networkidle').catch(() => { });
      }
      await page.getByRole('button', { name: 'Add Alert' }).click();
      await page.getByRole('cell', { name: 'SL %' }).getByRole('combobox').selectOption('slpn');
      await page.getByRole('cell', { name: 'TP %' }).getByRole('combobox').selectOption('tppn');
      await page.getByRole('cell', { name: 'SL pt' }).getByPlaceholder('0').fill('15');
      await page.getByRole('cell', { name: 'TP pt' }).getByPlaceholder('0').fill('30');
      await page.getByRole('button', { name: 'Save Alert' }).click();
      await page.waitForTimeout(1000);
      await page.waitForLoadState('domcontentloaded').catch(() => { });
      await page.getByRole('button', { name: 'Auto Run' }).click();
      await page.getByRole('button').filter({ hasText: /^$/ }).first().click();
      await page.locator("div.auto_run_dropdown div[data-toggle='dropdown']").nth(1).waitFor({
        state: "hidden",
        timeout: 2800000
      });

      const pnlText = await page.locator("div.eod__message.row.simulator__stats > div:nth-child(2) > div:nth-child(2) span").first().textContent();
      const pnlNumber = parseFloat(pnlText?.replace(/[₹,\s]/g, '').trim());
      const entryArr = await page.locator('.entry_input').evaluateAll(nodes => nodes.map(n => n.value));
      const exitArr = await page.locator('.exit_input').evaluateAll(nodes => nodes.map(n => n.value));
      const entryValue = entryArr[0] ?? '';
      const exitValue = exitArr[0] ?? '';

      if (pnlNumber > 0) {
        await expect(page.locator('tr.parent_position.exited__TP')).toBeVisible();
        const TPvalues = await page.locator('tr.parent_position.exited__TP td span').allTextContents();
        console.log('✅ TP:', TPvalues);
        allRows.push({ event, type: 'TP', EntryValue: entryValue, ExitValue: exitValue, values: TPvalues });
      } else if (pnlNumber < 0) {
        await expect(page.locator('tr.parent_position.exited__SL')).toBeVisible();
        const SLValues = await page.locator('tr.parent_position.exited__SL td span').allTextContents();
        console.log('✅ SL:', SLValues);
        allRows.push({ event, type: 'SL', EntryValue: entryValue, ExitValue: exitValue, values: SLValues });
      } else {
        console.warn(`⚠️ Unknown or zero P&L for event:`, event);
      }

      await expect(page.locator('.bi.bi-trash')).toBeVisible();
      await page.locator('.bi.bi-trash').click();
      await page.waitForTimeout(300);

    } catch (error) {
      console.error(`❌ Error processing event ${i + 1}:`, event, error);
    }
  }

  console.log('✅ ALL ITERATION ROW VALUES:', allRows);

  if (allRows.length > 0) {
    const maxVals = Math.max(...allRows.map(row => row.values.length));
    const headers = ["Type", "EventType", "EventDateTime", "EntryValue", "ExitValue"];
    for (let col = 1; col <= maxVals; col++) headers.push(`Value${col}`);
    const exportRows = [
      headers,
      ...allRows.map(row => [
        row.type,
        row.event.type,
        row.event.datetime,
        row.EntryValue,
        row.ExitValue,
        ...(row.values || [])
      ])
    ];
    const ws = XLSX.utils.aoa_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Results');
    const now = new Date();
    const formatted = now.toISOString().replace(/[:]/g, '-').slice(0, 19);
    const filename = path.join(process.cwd(), `stockmock_results_${formatted}.xlsx`);
    XLSX.writeFile(wb, filename);
    console.log('✅ Results exported to Excel:', filename);
  } else {
    console.log('⚠️ No results to export.');
  }
});
