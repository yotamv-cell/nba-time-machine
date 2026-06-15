# NBA Time Machine

A responsive, installable learning website that tells the history of the NBA through 20 AI-generated historical reenactments, an interactive timeline, saved progress, and a ten-question quiz.

## Run locally

From this folder, the easiest option on Windows is:

```powershell
.\serve.ps1
```

The script prints both the computer URL and the Wi-Fi URL for a phone.

Or use Python directly:

```powershell
python -m http.server 4173 --bind 0.0.0.0
```

Open `http://localhost:4173` on the computer.

## Open on a phone

1. Connect the phone and computer to the same Wi-Fi network.
2. Run the server command above.
3. Find the computer's local IPv4 address with `ipconfig`.
4. On the phone, open `http://YOUR-IP:4173`.

Windows Firewall may ask whether Python can accept connections. Allow it only for private networks you trust.

For permanent public access, deploy this static folder with GitHub Pages, Netlify, Cloudflare Pages, or any static web host.

## Features

- 20 chronological NBA history moments
- Responsive photo-story reader with swipe support
- Era filters and device-local progress tracking
- Ten-question quiz with explanations
- Offline-capable progressive web app
- Keyboard and reduced-motion accessibility
- No build tools or external dependencies

## Image note

The images are AI-generated historical reenactments created locally with Z-Image Turbo. They are educational illustrations, not archival photographs. NBA and team names are used for historical and educational context.
