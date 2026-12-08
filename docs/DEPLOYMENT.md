# Deployment guide

This guide is for the site owner. Everything here is done by clicking in the GitHub website or GitHub Desktop. You never need a terminal.

## How deployment works

Every time something is pushed to the `main` branch, GitHub Actions automatically builds the site and publishes it to GitHub Pages. The live address is:

```
https://babatundeawo.github.io/memory-card-game/
```

## One-time setup: turn on GitHub Pages

1. Open https://github.com/babatundeawo/memory-card-game in your browser.
2. Click **Settings** (the tab with a gear, near the top right of the repository).
3. In the left menu, click **Pages**.
4. Under **Build and deployment**, find **Source** and choose **GitHub Actions** from the dropdown.
5. You should see the setting save automatically. If you do not see **GitHub Actions** in the list, make sure the repository is **Public** (Settings, scroll to the bottom, Danger Zone, Change visibility). GitHub Pages on the free plan needs a public repository.
6. Click the **Actions** tab, click the latest run named **Deploy to GitHub Pages**, then click **Re-run all jobs** if it shows a red cross. Wait about one minute.
7. A green tick means the site is live. Open the link above to see it.

## Check a deployment

1. Click the **Actions** tab on the repository.
2. The newest run is at the top. A yellow dot means it is running, a green tick means success, and a red cross means failure.
3. Click the run, then click the red step to read the error. The message says what went wrong.

## Update the game later

Using GitHub Desktop:

1. Open GitHub Desktop and click **Fetch origin**, then **Pull origin** if it appears.
2. Click **Repository**, then **Show in Explorer** and edit the files in the `src` folder.
3. Return to GitHub Desktop, type a short summary, and click **Commit to main**.
4. Click **Push origin**. The site updates in about a minute.

Using the GitHub website: open a file, click the pencil icon, edit, then click **Commit changes**.

## Roll back a bad update

1. On the repository page, click **Commits** (the clock icon with a number).
2. Find the last good commit and the bad one after it. Click the bad commit.
3. Click the three dots at the top right of the commit page and choose **Revert**.
4. Click **Create pull request**, then **Merge pull request**, then **Confirm merge**. The site rebuilds with the old version.

## Use a custom domain (optional)

1. Buy a domain from any registrar.
2. In the repository, click **Settings**, then **Pages**, and type the domain under **Custom domain**. Click **Save**.
3. At your registrar, add the DNS records that GitHub shows in its Pages documentation for your domain type.
4. Tick **Enforce HTTPS** when it becomes available.
5. Update the web address inside `src/index.html`, `src/sitemap.xml` and `src/robots.txt` to the new domain.

## Security settings to switch on

1. Click **Settings**, then **Code security**.
2. Turn on **Dependabot alerts** and **Dependabot security updates**.
3. Turn on **Secret scanning** and **Push protection** if they are offered for your repository.

## Honest limits of GitHub Pages

- Pages cannot set HTTP security headers. The game uses a Content Security Policy and referrer policy in `<meta>` tags instead, which covers most protections but not framing rules.
- Pages cannot send real 301 redirects.
- Pages does not preview pull requests. Download the built site from the workflow run if you want to inspect it first.
