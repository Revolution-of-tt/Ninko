# Ninkyō — Tech Setup Guide (Mac)
*Nov 7, 2026 · For Tata · about 30–45 minutes, once*

You'll install three things, open the project folder in Claude Code, and run the first milestone. Claude Code writes the code; these tools let the game run on your laptop and keep every version safe.

## What you need
| Tool | Why | Cost |
|---|---|---|
| **Claude desktop app (Code tab)** | Where you talk to Claude Code. You already have the app | Needs a Pro, Max, Team or Enterprise plan |
| **Node.js (LTS)** | Runs the game on your laptop while it's being built | Free |
| **Git** | Saves every version so mistakes can be undone | Free (built into macOS developer tools) |
| GitHub account *(optional now)* | Online backup of the project; later, free hosting to share the game | Free |

## Step 1 · Install Node.js
1. Go to **nodejs.org** and download the version marked **LTS** for macOS.
2. Open the downloaded installer and click through it.
3. Check it: open **Terminal** (Cmd+Space, type "Terminal"), type `node -v` and press Enter. A version number means it worked.

## Step 2 · Make sure Git is installed
1. In Terminal, type `git --version` and press Enter.
2. If macOS asks to install **developer tools**, click **Install** and wait. Then run `git --version` again; a version number means it worked.

## Step 3 · Open the project in Claude Code
The project folder is already prepared: **Desktop › Game design project 4 › ninkyo-game**. It contains `CLAUDE.md`, `data/game-data.json` and `docs/`.

1. Open the Claude desktop app and click the **Code** tab at the top of the sidebar.
2. Under the prompt box, choose the **Local** environment, then **Open folder…** and pick **ninkyo-game**.
3. Pick a model in the model picker.
4. Set the permission mode to **Manual** for the first sessions, so Claude asks before changing files or running commands. Switch to **Accept edits** once you're comfortable.

*Terminal alternative:* install with `curl -fsSL https://claude.ai/install.sh | bash`, then `cd` into the folder and type `claude`. You don't need this if you use the desktop app.

## Step 4 · Run milestone M0
1. Paste the session-start prompt from `docs/build-plan.md`, then the **M0** prompt.
2. Read Claude's plan and reply **OK**.
3. When it's done, ask: *"Start the game so I can see it."* It runs `npm run dev`; the page opens in the app's browser pane, or open the address it prints in Chrome.
4. You should see a page that says **Ninkyō**. Milestone M0 is done.

## Daily routine
1. Open the Code tab → the **ninkyo-game** folder → new session.
2. Paste: *"Read CLAUDE.md and docs/build-plan.md. We're on milestone M__. Show me your plan before changing anything."*
3. Approve or adjust the plan. Let it work.
4. Check the milestone's **"You'll see"** line yourself in the browser.
5. Ask it to commit: *"Tests and build pass? Then commit this milestone."*

## Good habits
- **One milestone per session.** Long sessions get confused; start fresh for the next milestone.
- **When something looks wrong**, describe what you see and what you expected ("The rival bought a block it can't afford in month 3"). Screenshots help.
- **Never let it change numbers silently.** Numbers come from the sheet → `data/game-data.json`. If balance needs a change, update the sheet, re-export, and tell Claude.
- **Undo is safe:** if a change goes badly, ask *"Undo the last change and go back to the last commit."*
- **Save process photos** (screens, bugs, playtests) for your Parsons documentation.

## Later (not needed now)
- **GitHub backup:** ask Claude Code to *"connect this project to a new private GitHub repository and push"* after you create a GitHub account.
- **Share the game online:** free hosting (e.g. Vercel or GitHub Pages) after Stage 1 works.

Sources: [Claude Code quickstart](https://code.claude.com/docs/en/quickstart) · [Desktop app quickstart](https://code.claude.com/docs/en/desktop-quickstart) · [Terminal guide for new users](https://code.claude.com/docs/en/terminal-guide)
