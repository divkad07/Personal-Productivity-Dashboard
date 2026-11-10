# Daymark · Personal Productivity Dashboard

Daymark is a simple dashboard that helps you plan your day, build good habits, and make steady progress on your personal goals. It runs in your web browser, and everything you enter is saved on your own computer.

**What you can do with it:**

- ✅ **Tasks**: list what you want to get done today, with a time and a priority
- 🌱 **Habits**: track habits, like drinking water or reading, on the days you choose
- 🎯 **Goals**: watch your progress on bigger goals, step by step
- 🔔 **Reminders**: get gentle nudges about tasks, habits, and goals that need attention
- ⏱️ **Focus timer**: a 25-minute timer to help you concentrate

---

## Already set up? Start the app in 3 steps

If you've followed the full setup below before, this is all you need:

1. Open the project folder in **File Explorer**, right-click an empty spot, and choose **Open in Terminal**.
2. Type this and press **Enter**:

   ```powershell
   npm.cmd run dev
   ```

3. Hold **Ctrl** and click the `http://localhost:5173/` link that appears.

When you're finished, click in the terminal window and press **Ctrl + C** to stop the app.

---

## First-time setup (step by step)

Never done this before? No problem. Follow these steps in order. You only need to do steps 1 and 3 once.

### A few words you'll see

| Word         | What it means                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------ |
| **Terminal** | A window where you type instructions for your computer instead of clicking buttons.              |
| **Command**  | One instruction you type in the terminal. You type it, then press **Enter** to run it.          |
| **Node.js**  | A free program the app needs in order to run. It includes a tool called **npm**.                |
| **npm**      | A helper that downloads the app's building blocks and starts the app.                           |
| **localhost**| An address that means "this computer". The app runs at `localhost` so only you can see it.     |

### Step 1: Install Node.js (one time only)

1. Go to [nodejs.org](https://nodejs.org/).
2. Download the version labelled **LTS** (it's the recommended, most stable version).
3. Open the file you downloaded and click through the installer, keeping all the default options.

> **Already have it?** You can check in Step 2 by typing `node -v` in the terminal and pressing Enter. If you see a number like `v22.12.0` or higher, you're all set. (The app needs version 20.19 or newer.)

### Step 2: Open a terminal in the project folder

The terminal needs to be "inside" the project folder, so it knows which app you're talking about.

**On Windows:**

1. Open **File Explorer**.
2. Go to the project folder, `Personal-Productivity-Dashboard`. For example:
   `Documents` → `My-Product-Portfolio` → `Personal-Productivity-Dashboard`
3. Right-click an empty spot inside the folder (not on a file).
4. Choose **Open in Terminal**. (On older Windows, you may need to choose **Show more options** first.)

A window opens with a line ending in `Personal-Productivity-Dashboard>`. That means you're in the right place. 🎉

**On a Mac:** open **Finder**, right-click the `Personal-Productivity-Dashboard` folder, and choose **Services** → **New Terminal at Folder**.

> **Prefer typing?** You can also open any terminal and move into the folder with the `cd` ("change directory") command. Use the folder's *full* location, in quotes:
>
> ```powershell
> cd "$HOME\Documents\My-Product-Portfolio\Personal-Productivity-Dashboard"
> ```
>
> Spelling matters: the folder is **Personal**-Productivity-Dashboard.

### Step 3: Download the app's building blocks (one time only)

The app is built from smaller pieces made by other people. This command downloads them into a folder called `node_modules`.

> **Already have a `node_modules` folder in the project?** Then the building blocks are already downloaded. Skip to Step 4.

Type this and press **Enter**:

**Windows:**

```powershell
npm.cmd install
```

**Mac:**

```bash
npm install
```

You'll see text scroll by for a minute or two. When it stops and you can type again, it's done. A few "warning" messages are normal and nothing to worry about.

> **Why `npm.cmd` on Windows?** Windows sometimes blocks the plain `npm` command for safety reasons. Adding `.cmd` gets around this safely, without changing any settings. It works in every kind of Windows terminal.

### Step 4: Start the app

Type this and press **Enter**:

**Windows:**

```powershell
npm.cmd run dev
```

**Mac:**

```bash
npm run dev
```

After a few seconds, you'll see something like this:

```
  VITE v8.3.5  ready in 1552 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

This means **the app is running**! Here's what each line means:

- **`Local: http://localhost:5173/`**: this is your app's address.
- **`Network: use --host to expose`**: just information. You can ignore it.
- **`press h + enter to show help`**: optional shortcuts. You can ignore this too.

### Step 5: Open the app

Hold **Ctrl** (or **Cmd** on a Mac) and click the `http://localhost:5173/` link. Or copy the address into your web browser (like Chrome, Edge, or Safari) and press Enter.

You should now see the Daymark dashboard. 🌿

> **Keep the terminal window open** while you use the app. The terminal is what keeps it running. If you close it, the app stops (your saved data stays safe).

### Step 6: Stop the app when you're done

1. Click inside the terminal window.
2. Press **Ctrl + C**.
3. If it asks `Terminate batch job (Y/N)?`, type **Y** and press **Enter**.

Next time, you only need Steps 2, 4, and 5.

---

## Something went wrong?

Find the message you see in the terminal, and try the fix next to it.

| If you see this…                                                                 | What it means                                                         | How to fix it                                                                                                                                                                |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cd : Cannot find path ... because it does not exist`                            | The terminal can't find the folder you typed.                        | Check the spelling (**Personal**-Productivity-Dashboard). Or skip typing and use **Open in Terminal** from File Explorer (Step 2).                                          |
| `npm.ps1 cannot be loaded because running scripts is disabled on this system`    | Windows is blocking the plain `npm` command.                          | Type `npm.cmd` instead of `npm`, for example `npm.cmd run dev`.                                                                                                              |
| `The term 'npm' is not recognized` (or `npm.cmd`)                                | Node.js isn't installed yet, or the terminal was open before you installed it. | Install Node.js (Step 1). Then **close the terminal and open a new one**.                                                                                         |
| `The term 'pnpm' is not recognized`                                              | You typed `pnpm`, a different tool that isn't installed.             | Use the `npm.cmd` commands in this guide instead.                                                                                                                           |
| `npm error Cannot read properties of null (reading 'matches')`                   | The `node_modules` folder was made by a different tool, and npm can't read it. | If you have a `node_modules` folder, you can skip `npm.cmd install` and go straight to `npm.cmd run dev`. For a clean start, stop the app, delete the `node_modules` folder, and run `npm.cmd install` again. |
| `Port 5173 is in use, trying another one...`                                     | The app is already running in another terminal window.                | That's OK. Use the new address it shows (like `http://localhost:5174/`), or close the other terminal first.                                                                 |
| The browser says **"This site can't be reached"**                                | The app isn't running.                                                | Make sure the terminal is still open and showing the `Local:` address. If not, run `npm.cmd run dev` again.                                                                 |

---

## Where is my data saved?

Everything you add (tasks, habits, goals) is saved **in your web browser, on your computer**. Nothing is sent over the internet.

This means:

- Your data is still there after you stop and restart the app. ✅
- Use the **same browser** each time, or your data won't show up (each browser keeps its own copy).
- Clearing your browser's history or "site data" for this address will erase it.

**Want to start fresh?** In your browser, press **F12**, open the **Application** tab, click **Storage**, then **Clear site data**. Refresh the page and the example tasks, habits, and goals come back.

---

## For developers

<details>
<summary>Technical details: tech stack, scripts, building, and deploying</summary>

### Tech stack

- [React](https://react.dev/) 19
- [Vite](https://vite.dev/) 8 (needs Node.js 20.19+ or 22.12+)
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) for the web manifest and service worker, so the app can be installed and used offline

Data is stored in `localStorage` under keys starting with `daylight-`.

### Scripts

On Windows PowerShell, use `npm.cmd` in place of `npm`.

| Command           | What it does                                                          |
| ----------------- | --------------------------------------------------------------------- |
| `npm run dev`     | Starts the development server with hot reload at http://localhost:5173 |
| `npm run build`   | Builds an optimized production version into the `dist/` folder       |
| `npm run preview` | Serves the production build locally at http://localhost:4173          |

### Building for production

```bash
npm run build
npm run preview
```

`npm run build` writes the static site, including the service worker and web manifest, to `dist/`. You can host that folder on any static host, such as GitHub Pages, Netlify, or Vercel. The service worker only runs in the production build, so use `build` + `preview` to test offline support and installing the app.

### Deploying to GitHub Pages

If the site is served from a sub-path (for example `https://<user>.github.io/<repo-name>/`), set `VITE_BASE_PATH` when you build.

macOS / Linux / Git Bash:

```bash
VITE_BASE_PATH=/your-repository-name/ npm run build
```

Windows PowerShell:

```powershell
$env:VITE_BASE_PATH="/your-repository-name/"; npm.cmd run build
```

Then publish the contents of `dist/`.

### Installing as an app

Once deployed (or running through `npm run preview`), open it in Chrome, Edge, or Safari:

- **Desktop:** click the install icon in the address bar.
- **iOS Safari:** tap Share, then **Add to Home Screen**.
- **Android Chrome:** open the menu, then tap **Install app**.

### Project structure

```
Personal-Productivity-Dashboard/
├── index.html            # HTML entry point
├── vite.config.js        # Vite and PWA configuration
├── package.json          # Project info and scripts
├── public/               # Static assets (icons, illustrations)
└── src/
    ├── main.jsx          # React entry point
    ├── App.jsx           # Main dashboard UI and state
    ├── greeting.js       # Time-of-day greeting
    ├── progress.js       # Daily task and habit summary
    ├── goalProgress.js   # Goal progress calculations
    ├── reminders.js      # Reminder generation
    ├── styles.css        # Base styles
    └── timeyfi-theme.css # Theme styles
```

</details>
