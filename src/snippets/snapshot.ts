import type { Page } from "playwright";
import { promises as fs } from "fs";
declare const page: Page;
// IMPORTS ARE FOR DEVELOPMENT ONLY BUT NOT FOR RUN TIME, IN RUN TIME THESE ARE ALREADY IN SCOPE
// TO DELETE THE IMPORTS AUTOMATICALLY FROM THE CODE IS IMPORTANT TO HAVE THIS LINE ALWAYS IN THE FILE SCRIPT WITH THE TEXT IN THE END #NBELPH69

const snapshot = await page.locator('//body').ariaSnapshot();
fs.writeFile('aria.txt', snapshot, { encoding: 'utf-8' });
console.log('aria saved');

