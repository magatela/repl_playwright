# REPL Playwright

This project is a lightweight interactive environment (REPL) for **Playwright**, designed to dynamically execute TypeScript code snippets in an active, persistent browser instance. This avoids having to start and close the browser for each test, facilitating rapid development and visual debugging.

---

## Main Features

*   **Persistent Browser**: The browser remains open between script executions thanks to [PageManager](./src/repl/pageManager.ts#L9).
*   **Real-time Transpilation**: Translates TypeScript code to JavaScript on the fly using the `typescript` library.
*   **Automatic Dependency Injection**: Provides global variables such as `page` (the active browser page) and common utilities directly within the script's execution scope.

---

## Installation & Configuration

Follow these steps to prepare the environment before starting the REPL:

1.  **Install NPM dependencies**:
    ```powershell
    npm install
    ```
2.  **Install the Chromium browser**:
    The page administrator [PageManager]( ./src/repl/pageManager.ts#L9) is configured to use a specific Chromium path within your Windows user's Playwright directory. Download it by running:
    ```powershell
    npx playwright install chromium
    ```

---

## How to Run the REPL

To start the interactive REPL console, run:

```powershell
npm start
```

This will open a Chromium instance (non-headless so you can observe the interactions) and display a prompt in your console:
```text
--- REPL Playwright ---
Schreiben Sie den Pfad der .ts Datei ('exit' zu Beenden):
LOG## Datei > 
```

Type the path (relative or absolute) of the TypeScript file you want to execute (for example: `src/snippets/snapshot.ts`) and press **Enter**. The REPL will execute it, and you can continue sending more files without the browser closing. Type `exit` to quit and close the browser.

---

## Key Concepts

### 1. The `#NBELPH69` Delimiter

When writing a code snippet to test in the browser, you will want autocomplete and IntelliSense support in your editor (such as VS Code). To achieve this, you need to import types or declare variables at the beginning of the file.

However, at runtime, the REPL already provides these variables in the execution environment, so re-importing or re-declaring them would cause errors.

To solve this, the comment delimiter `#NBELPH69` is used:
*   **Before `#NBELPH69`**: Place the `import` statements and global declarations (such as `declare const page: Page;`) that your editor needs to compile/autocomplete without errors.
*   **After `#NBELPH69`**: Write the actual code that interacts with the browser page.

The [Executor]( ./src/repl/repl.ts#L18) will read the file, discard all code preceding the `#NBELPH69` line, and start execution from that line.

**Snippet Example (`src/snippets/snapshot.ts`):**
```typescript
import type { Page } from "playwright";
import { promises as fs } from "fs";
declare const page: Page;
// The above imports are only for IDE autocompletion.
// To dynamically remove these imports during execution, it is important to include this marker:
// #NBELPH69

// Execution starts here in the REPL:
const snapshot = await page.locator('//body').ariaSnapshot();
fs.writeFile('aria.txt', snapshot, { encoding: 'utf-8' });
console.log('aria saved');
```

---

### 2. Context Injection: `STATIC_UTILS` and `POM_REGISTRY`

The [Executor]( ./src/repl/repl.ts#L18) automatically exposes certain objects within your snippets so you can use them directly without importing them. This is defined in [src/repl/repl.ts]( ./src/repl/repl.ts):

#### `STATIC_UTILS`
Contains static objects and utilities injected into the execution context. For example:
```typescript
const STATIC_UTILS = {
    fs: fsy, // Node.js fs promises
}
```
Any property added to `STATIC_UTILS` will be available in your snippet as a global variable (e.g., you can use `fs.writeFile(...)` directly without writing `import fs from 'fs'`).

#### `POM_REGISTRY`
Contains the classes of your **Page Object Models** (POM). The REPL automatically instantiates each of these classes by passing the active Playwright page and injects them into the scope of your snippet using their respective key.
```typescript
const POM_REGISTRY = {
    // Example:
    // navigation: NavigationPage,
}
```
If you register your POM class in the registry, you can refer to the pre-initialized instance in your snippet by its key name (e.g., `await navigation.goToDashboard()`), without having to manually execute `new NavigationPage(page)`.

---

### 3. `chromePath` Configuration and Usage

In [src/repl/pageManager.ts]( ./src/repl/pageManager.ts), the `chromePath` constant points directly to the Chromium executable managed by Playwright:

```typescript
const chromePath = path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright', 'chromium-1228', 'chrome-win64', 'chrome.exe');
```

#### How is it used?
It is used when launching the browser in the static `getBrowser()` method of [PageManager]( ./src/repl/pageManager.ts#L9):
```typescript
this.browser = await chromium.launch({ executablePath: chromePath, headless: false, args: ['--start-maximized'] });
```
By passing the `executablePath` property, Playwright will not attempt to locate the browser in the system's default paths or via global variables, but will instead launch the binary found at that specific path.

#### How to keep it updated?
The name of the browser revision directory (e.g., `'chromium-1228'`) depends on the exact version of Playwright you have installed.
*   **If you update Playwright**: The revision folder name may change (e.g., to `'chromium-1234'`).
*   **What to do**: If the REPL throws an error indicating that it cannot find the browser, open `%USERPROFILE%\AppData\Local\ms-playwright\` (equivalent to `C:\Users\<your-user>\AppData\Local\ms-playwright\`) in Windows Explorer, check the Chromium folder name, and correct that segment in the `chromePath` variable in [src/repl/pageManager.ts]( ./src/repl/pageManager.ts#L7).

---

## Project Structure

*   [src/repl/repl.ts]( ./src/repl/repl.ts): Main CLI and interactive REPL code.
*   [src/repl/pageManager.ts]( ./src/repl/pageManager.ts): Manages the Playwright Chromium browser lifecycle and API requests (e.g., Jira).
*   `src/snippets/`: Recommended directory to store your temporary scripts and code snippets for browser testing.
