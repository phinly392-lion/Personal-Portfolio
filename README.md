# Ly Phin: Portfolio Website

A responsive dark/light portfolio built with plain HTML, CSS and JavaScript (no frameworks).

```
portfolio/
├── index.html
├── css/style.css
├── js/script.js
├── assets/
│   ├── images/ (profile.jpg, project-1.jpg, project-2.jpg, project-3.jpg)
│   └── documents/Ly-Phin-CV.pdf
└── README.md
```

## Run locally (VS Code)
1. Install VS Code and the **Live Server** extension.
2. Open the `portfolio` folder (File > Open Folder).
3. Right-click `index.html` and choose **Open with Live Server**.
   (You can also just double-click `index.html`; everything works except that some browsers restrict `localStorage` on `file://`.)

## Customise
- **Links and email:** edit the `CONFIG` block at the top of `js/script.js`. Every GitHub/Telegram/email link on the page updates from there. Until a link is filled in, clicking it shows a short message instead of opening a dead page.
- **Project buttons:** in `CONFIG.projects` (same file), add each project's `github` and `demo` URL. The GitHub button opens the repo (or your GitHub profile if empty). The demo button opens the live demo, or becomes **View Details** (a pop-up with the project info) if there is no demo yet.
- **Profile photo:** `assets/images/profile.jpg` is your uploaded photo. To change it, replace the file (keep the name, portrait 4:5, about 800x1000px, under 200 KB).
- **CV:** `assets/documents/Ly-Phin-CV.pdf` is a draft built from the facts on this site, with [bracketed] gaps. Replace it with your final PDF using the same file name.
- **Projects:** edit the cards in `index.html` (section `#projects`). Replace `project-1/2/3.jpg` with your own screenshots if you like (16:9, e.g. 1280x720). Edit each card's `data-details` text for the pop-up.
- **Skills, education, about text:** edit directly in `index.html`. Skill level tags (Learning / Practising / Comfortable) are placeholders: set them honestly.
- **Colours:** change the variables at the top of `css/style.css`.

## Connect the contact form
The form is not connected until you add an endpoint. Until then it validates input and shows a clear "not sent" message.
1. Create a free account at [formspree.io](https://formspree.io) and make a new form.
2. Copy the form endpoint (looks like `https://formspree.io/f/abcdwxyz`).
3. Paste it into `CONFIG.formEndpoint` in `js/script.js`.
4. Send a test message and confirm it arrives. Without an endpoint, the Send button opens the visitor's email app with the message prefilled (it never claims the message was sent). Netlify Forms, Web3Forms or Getform also work if they accept a JSON-style POST with form data.

## Publish online
**GitHub Pages**
1. Create a GitHub repository (e.g. `ly-phin-portfolio`) and upload all files, keeping `index.html` in the root.
2. Go to Settings > Pages, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
3. Your site appears at `https://YOUR-USERNAME.github.io/ly-phin-portfolio/` after a minute or two.

**Netlify**
1. Sign in at [netlify.com](https://www.netlify.com).
2. Choose **Add new site > Deploy manually** and drag the whole `portfolio` folder onto the page.
3. Optionally rename the site under Site settings > Change site name.

Before publishing, update the `<title>` and meta description in `index.html` if needed, and add your real links.
