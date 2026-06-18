# 2016 Ford Fusion Underbody Viewer

Static GitHub Pages viewer for a 2016 Ford Fusion Hybrid SE FWD oil pan and lower-engine underbody reconstruction.

The site uses a vendored Three.js runtime, a high-detail procedural 3D model, curated source photos, and a small sparse point-cloud overlay. It does not require a build step.

The viewer reports its current rendered triangle count in the viewport metadata. The high-detail procedural mesh was measured locally at more than 10x the original rendered triangle count.

## Run Locally

```sh
npm run serve
```

Then open [http://127.0.0.1:5178/](http://127.0.0.1:5178/).

You can also run the existing `start-viewer.command` helper from Finder.

## Publish On GitHub Pages

1. Create a GitHub repository named `fusion-underbody-viewer`.
2. Push this folder to the repository's `main` branch.
3. In the repository settings, set Pages to deploy with GitHub Actions.
4. The included workflow publishes the static root at:

   `https://tayner35.github.io/fusion-underbody-viewer/`

## Published Assets

The published site needs these paths:

- `index.html`
- `styles.css`
- `app.js`
- `vendor/three/`
- `assets/photos/`
- `assets/reconstruction/underbody-fast/sparse/underbody-sparse.ply`

Large raw photo dumps, generated thumbnail/preview folders, COLMAP databases, intermediate reconstruction images, and local audit files are ignored by git because they are not required for the publishable runtime.
