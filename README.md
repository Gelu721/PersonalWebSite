# Gelu Cojocariu · CV site

A CV that a crew of seven tiny hard-hat robots builds while you scroll. Plain HTML, CSS and JavaScript: no build step, no dependencies.

## Run it

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```

Then open http://localhost:5173 (Romanian: `?lang=ro`). Opening `index.html` directly from disk won't work, because browsers block ES modules on `file://`.

## Edit it

All text is in `js/data.js`, in English and Romanian side by side.

## Share image

`og.png` is the picture LinkedIn, WhatsApp and others show for the link. Its design is `tools/og.html`; after changing it, rebuild the PNG with:

```powershell
powershell -ExecutionPolicy Bypass -File tools/make-og.ps1
```

## Deploy it

Upload everything except `serve.ps1` and `.claude/` to any static host (Netlify drop, Cloudflare Pages, GitHub Pages).

## Docs

Full documentation (architecture, engine, robots, decisions, guides) is in the Obsidian vault at `D:\Vaults\CV`. Start at `Home.md` or `Architecture.canvas`.
