import { request, chromium } from "playwright";
import type { APIRequestContext } from "playwright/test";
import type { Browser, Page } from "playwright";
import path from "path";
import os from 'os';

const chromePath = path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright', 'chromium-1228', 'chrome-win64', 'chrome.exe');

class PageManager {
    private static browser: Browser;
    private static page: Page;

    constructor() {
    }

    static async getBrowser(): Promise<Browser> {
        if (!this.browser) {
            this.browser = await chromium.launch({ executablePath: chromePath, headless: false, args: ['--start-maximized'] });
        }
        return this.browser;
    }

    static async getPage(): Promise<Page> {
        if (!this.page) {
            const browser = await (await this.getBrowser()).newContext({ viewport: null });
            browser.setDefaultTimeout(10000);
            console.log(chromePath)
            this.page = await browser.newPage();
        }
        return this.page;
    }

    static async close() {
        await this.browser.close();
    }

    private async getApiContext(): Promise<APIRequestContext> {
        const user = ''
        const password = ''
        const auth = `${user}:${password}`
        const apiCtx = await request.newContext({
            baseURL: '',
            extraHTTPHeaders: {
                'Accept': 'application/json',
                'Content-Type': 'application/json; charset=UTF-8',
                'X-Atlassian-Token': 'no-check',
                'Authorization': `Basic ${Buffer.from(auth).toString('base64')}`
            },
            proxy: {
                server: 'http://proxy-user:8080'
            },
            ignoreHTTPSErrors: true
        });
        return apiCtx;
    }

    async getJiraInfo(issue_id: string) {
        const apiContext = await this.getApiContext();
        const response = await apiContext.get(`rest/api/2/issue/${issue_id}`);
        return await response.json();
    }
}

export default PageManager;
