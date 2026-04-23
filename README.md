# Northline Coffee Desktop Demo

Northline Coffee is a fictional specialty roastery storefront. The app is intentionally designed as a polished shop landing page, but its real purpose is to demonstrate an automated PR-review workflow that can post review comments to GitHub pull requests.

## What this demo shows

- A business-facing UI (shop and product highlights)
- A built-in automation console for PR analysis notes
- Generation of review findings from change context
- Publishing a PR review comment to GitHub using the REST API

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set a GitHub token in your shell (needs repo scope for private repos):

   ```bash
   export GITHUB_TOKEN=your_token
   ```

3. Run in development mode:

   ```bash
   npm run dev
   ```

4. Build renderer assets:

   ```bash
   npm run build
   ```

5. Run packaged renderer in Electron:

   ```bash
   npm run start
   ```

## GitHub review posting

The Electron main process exposes a secure IPC method through `preload` and posts a pull request review with event `COMMENT` to:

`POST /repos/{owner}/{repo}/pulls/{pull_number}/reviews`

The review body contains a summary and generated findings.