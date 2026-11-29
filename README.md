# Naxshora — Design Your Heritage

Naxshora is a nonprofit educational web project for exploring Azerbaijani kelaghayi and experimenting with wax-resist-inspired digital painting. The site runs entirely in the browser, in Azerbaijani, English and Russian.

## Publish on GitHub Pages

1. Extract the ZIP. Open the folder that contains `index.html`.
2. Add the **contents** of that folder to the root of your GitHub repository. Keep the `assets` folder intact and include the zero-byte `.nojekyll` file. With GitHub Desktop, commit the files to `main` and select **Push origin** or **Publish repository**.
3. On GitHub, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, then **main** and **/ (root)**. Select **Save**.
4. Open the URL shown under **Settings → Pages** after the deployment finishes. For a project repository it normally looks like `https://USERNAME.github.io/REPOSITORY/`.

The site also works in repository subdirectories. All scripts, images and styles use relative paths, and sharing a URL with a fragment such as `#design` or `#journey` opens the corresponding section. There is no build step, server configuration, database, service account or external runtime dependency.

[GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Use the studios

- **Design Studio.** Add a motif from the studio menu or library. Move its original on the cloth or use the X and Y controls. Change its colour, size, rotation, symmetry and repetition. Select any motif through the layer list. Export the scarf as a scalable SVG or a 1800 × 1800 PNG.
- **Batik Studio.** Paint with a solid or soft dye brush. The wax pen protects the current colour from subsequent brushing and whole-cloth dye. Use Remove Wax to uncover part of the cloth, or Lift All Wax to reveal the protected colours across the whole cloth. The gold overlay indicates active wax. PNG export contains the underlying dyed cloth at 900 × 900.
- **Keyboard.** In Design Studio, tab to a canvas or use the layer controls. With the cloth focused, arrow keys move the selected motif and Shift increases the step. In Batik Studio, move the cursor with the arrow keys and press Space to start or finish a stroke. Use the toolbar for undo and redo. Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z also work inside a studio.
- **Local saves.** Both editors automatically restore the latest draft on the same browser and site. Save Locally preserves a separate named-by-studio snapshot that Load Saved can restore. Undo and redo apply to the current session. Designs remain in this browser’s storage. Export a copy to keep it across devices or after clearing site data.

## Source and image credits

The educational page links to UNESCO’s separate decisions on Azerbaijani kelaghayi (2014) and Indonesian batik (2009). The ornament library links each documented name to the relevant printed pages in *Kəlağayı Sənəti / Kelaghayi Art* (2018). The book and other source material remain with their respective rights holders. Every bundled SVG is an original educational study drawing created for this site from written descriptions and general shapes. The site uses no reproductions of the artisan’s personal ornaments in its editable catalogue. The field photographs record real workshop practice and are sourced from the project’s supplied PDF `Kalagai(3).pdf`.

| Photograph | PDF page | Site use |
| --- | ---: | --- |
| `basqal-silk` | 54 | Landing image |
| `workshop-portrait` | 59 | Artisan Partnership |
| `basqal-sign` | 1 | Our Journey |
| `workbench` | 7 | Our Journey |
| `stamping-together` | 17 | Our Journey |
| `practising` | 30 | Our Journey |
| `printed-silk` | 49 | Our Journey |

## Project files

- `index.html` and `styles.css` define the site and responsive layout.
- `content.js` contains the three-language copy, lesson texts and references.
- `ornaments.js` defines the motif data and recolourable geometry shared by the editors and catalogue. Individual SVGs are included in `assets/ornaments/`.
- `studio.js` contains the vector and Canvas editors, exports, history and local storage.
- `app.js` handles navigation, localization, filtering and the photograph viewer.
- `assets/photos/` contains WebP images with smaller variants for narrow screens.
