# NeonBoard for jinsb

This iOS 27.0.1 test build brings selectable Home Screen icon themes and optional dock tint to jinsb. The icon replacements are drawn over SpringBoard's icon artwork and are removed when the tweak is disabled.

## Try it

Refresh the existing [GitHub feed](https://raw.githubusercontent.com/Nnnnnnn274/velvet3-jinsb/main/repo.json), install **NeonBoard for jinsb**, and enable it under **Tweaks**. Return to the Home Screen and check Safari, Settings, Messages, or Phone. **Neon Preview** uses colored glyphs for those apps and several other system apps. Select **Stock** to restore the stock icons. Dock icons are included by default. App Library icons and dock tint are optional.

## Select a custom theme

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

The package has passed simulated checks. On-device rendering still needs testing. If no icon changes, check the jinsb log for `NeonBoard 0.1.0`, the custom slot result if one is selected, and the lines that report finding Home Screen icon views and applying a theme.

Adapted from [NeonBoard by ArtikusHG](https://github.com/ArtikusHG/NeonBoard/tree/668c27badd24048550a383e62b5e0bcdff9e89b9). See the [GPL-3.0 license](LICENSE).
