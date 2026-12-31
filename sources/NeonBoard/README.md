# NeonBoard for jinsb

This iOS 27.0.1 test build brings selectable Home Screen icon themes and optional dock tint to jinsb. The icon replacements are drawn over SpringBoard's icon artwork and are removed when the tweak is disabled.

## Try it

Refresh the existing [GitHub feed](https://raw.githubusercontent.com/Nnnnnnn274/velvet3-jinsb/main/repo.json) and update **NeonBoard for jinsb** to **0.1.1**. Fully quit and reopen jinsb so it reloads the updated script. Enable NeonBoard, return to the Home Screen, and check Safari, Settings, Messages, or Phone. **Neon Preview** styles a set of system apps. Select **Stock** to restore the stock icons. Dock icons are included by default. App Library icons and dock tint are optional.

## Import a theme in jinsb

A jinsb build that includes the [Files picker patch](jinsb-folder-import.patch) shows a folder picker when you tap **Custom 1 theme**, **Custom 2 theme**, or **Custom 3 theme**. Choose an extracted `.theme` folder or its `IconBundles` folder, then select that slot in **Icon theme**. Jinsb reads the selected folder and prepares the PNGs locally. It keeps the previous theme if an import fails or is canceled.

The picker accepts up to 160 app icons per folder and stores them within the slot's 1.5 MB limit. It reduces large PNGs to fit where possible. The patch is for the [jinsb app source at d1157e7](https://github.com/34306/jinsb/tree/d1157e7ccbe0d383ca7b37b52d8e255390ffac27). The Sources update works on stock jinsb, which displays editable text fields for the custom slots. The picker requires an app build with the patch.

## Import on stock jinsb

1. Extract the theme you want to use. Locate the `IconBundles` folder, usually inside `Theme Name.theme`.
2. With Node.js 20 or later, run the [converter](import_theme.mjs) on that folder or its enclosing `.theme` folder.

   ```sh
   node import_theme.mjs "Theme Name.theme" -o theme.json
   ```

3. Copy the contents of `theme.json` to **Custom 1 theme JSON**, **Custom 2 theme JSON**, or **Custom 3 theme JSON** in NeonBoard's settings. Select that slot in **Icon theme**. The slots keep their imported data when you switch themes.
4. Choose a **Fallback for unthemed apps** if you want a second theme to fill in missing icons. The default fallback uses stock icons.

The converter handles bundle IDs, `-large` variants, scale suffixes like `@3x`, and device suffixes like `~iphone`. Use `--device ipad` to select iPad-specific art. For a large pack, choose the apps to include in a slot.

```sh
node import_theme.mjs "Theme Name.theme" -o essentials.json --include com.apple.mobilesafari --include com.apple.Preferences --include com.apple.MobileSMS
```

You can also paste a small JSON theme directly. A `false` rule keeps one app's stock icon even when a fallback theme is selected.

```json
{"name":"Custom colors","icons":{"com.apple.mobilesafari":{"symbol":"safari","background":"#1D284D","foreground":"#7CE5FF"},"com.apple.mobilephone":false}}
```

Imported artwork is local. This build supports PNG icon replacements on recognized SpringBoard Home Screen, dock, folder, and optional App Library icon views. A supplied Clock or Calendar PNG is static. Support for themed fonts, sounds, Settings icons, badge and folder artwork, live Clock and Calendar layers, and in-app resources is outside this build. The original theme's broader asset loader depended on system theme folders and icon caches.

The 0.1.1 script keeps its artwork separate from the icon image view, applies icons in batches, and removes its artwork when SpringBoard recycles an icon view. The script has passed simulated checks. On-device rendering and the native folder picker still need testing. If no icon changes, check the jinsb log for `NeonBoard 0.1.1`, the custom slot result if one is selected, and the lines that report finding Home Screen icon views and applying a theme.

Adapted from [NeonBoard by ArtikusHG](https://github.com/ArtikusHG/NeonBoard/tree/668c27badd24048550a383e62b5e0bcdff9e89b9). See the [GPL-3.0 license](LICENSE).
