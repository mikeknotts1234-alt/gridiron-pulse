# GRIDIRON PULSE

## Files
- `index.html` — application structure
- `styles.css` — responsive dark/navy and gold styling
- `app.js` — division selector, navigation, demo records, filters, favorites, watchlist, tables and modals

## Run locally
Keep all three files in the same folder and open `index.html` in a browser.

## Publish with GitHub Pages
1. Create or open your GitHub repository.
2. Upload `index.html`, `styles.css`, and `app.js` to the repository root.
3. Commit the files.
4. In repository Settings → Pages, select Deploy from a branch, choose `main` and `/ (root)`, then save.
5. Open the Pages URL GitHub provides.

## Data accuracy notice
This package intentionally uses clearly labeled illustrative/sample records. It does not contain live scores, official rankings, verified current-season player statistics, or a complete school directory. Connect a licensed/verified data provider before using it as a live results product. Do not put private API keys in client-side JavaScript or a public GitHub repository. Use a server-side proxy for protected credentials.

The `window.GridironPulse.loadProviderData(provider)` adapter is a starting point for integrating a provider function. The provider's response still needs mapping into the app's render data model.
