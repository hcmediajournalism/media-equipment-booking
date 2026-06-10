# 🚀 Deploying to GitHub Pages — Harlow College Media Equip Booking

This guide explains how to export, host, and publish your **Harlow College Media Equip Booking** system to GitHub Pages so that both staff and students can access it under a clean, public URL.

---

## 📋 Prerequisites & Preparation

Because your application builds entirely as a **Client-Side SPA (Single Page Application)** with client-side state storage (`localStorage`), it is 100% compatible with GitHub Pages' free hosting!

We have pre-configured `vite.config.ts` to output relative assets (`base: "./"`), meaning it will run perfectly whether hosted on a subfolder of your GitHub account (e.g. `https://<username>.github.io/harlow-booking/`) or on a custom domain (e.g. `https://booking.harlow-college.ac.uk/`).

---

## 🛠️ Step-by-Step Deployment Guide

Follow these steps to upload the code to GitHub and set up automated deploys.

### Step 1: Export your Application Code
1. In **Google AI Studio**, open the settings menu (the gear/three dots icon at the top right of your workspace).
2. Click **Export to ZIP** to download the completed source files to your local computer.
3. Extract the downloaded ZIP file to a fresh directory on your computer.

### Step 2: Create a GitHub Repository
1. Log in to [GitHub](https://github.com) (or sign up if you don't have an account).
2. Click the **+** (New) icon in the top right corner and select **New repository**.
3. Fill out the repository form:
   - **Repository name**: e.g., `harlow-media-booking`
   - **Public/Private**: Select **Public** (required for free GitHub Pages hosting).
   - *Leave "Initialize this repository with..." options unchecked.*
4. Click **Create repository**.

### Step 3: Push your Code to GitHub
Open a terminal (or command prompt) inside the folder where you extracted the ZIP files and run the following commands:

```bash
# Initialize a local Git repository
git init

# Add all files
git add .

# Set up your initial commit
git commit -m "Initial commit for Harlow College Media Equip Booking"

# Rename branch to main
git branch -M main

# Link to your new GitHub repository (replace with your repository's URL)
git remote add origin https://github.com/<your-username>/harlow-media-booking.git

# Push your code to GitHub
git push -u origin main
```

*(Alternatively, you can drag-and-drop the files directly on the GitHub website template page if you do not use the terminal).*

---

## ⚡ Automated Deploys via GitHub Actions (Recommended)

Using GitHub Actions is the easiest way to host standard Vite SPAs. It will automatically build and publish the portal every time you update your code.

1. Inside your repository on the GitHub website, click the **Settings** tab.
2. In the left-hand sidebar, under the "Code and automation" section, click on **Pages**.
3. Under the **Build and deployment** section, locate **Source** and switch it from *Deploy from a branch* to **GitHub Actions**.
4. GitHub will suggest templates. Click **Configure** under the **Static HTML / Vite** template, or copy the configuration below into a new file on GitHub at `.github/workflows/deploy.yml`:

```yaml
name: Deploy Static Content to Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-size: 20
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build Application
        run: npm run build

      - name: Setup Pages
        uses: actions/configure-pages@v4

      - name: Upload Artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: './dist'

      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

5. Commit this file and push it. GitHub Actions will automatically start building and publishing the application. This takes about 60 seconds!
6. Once completed, your live URL will appear at the top of the **Settings** -> **Pages** screen.

---

## 🔒 Custom Domain Setup (Optional)

If your IT department wishes to host the site under a Harlow College subfolder or custom subdomain (e.g. `booking.harlow-college.ac.uk`):

1. Go to your repository **Settings** -> **Pages**.
2. Scroll to **Custom domain**, enter your desired domain (e.g., `booking.harlow-college.ac.uk`), and click **Save**.
3. Create a **CNAME** record in your college DNS account pointing to your `<username>.github.io` address.
