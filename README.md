# Velvet 3 for jinsb

An experimental notification styling port targeting iOS 27.0.1.

Add this URL in the **Sources** tab of jinsb, then install **Velvet 3 for jinsb**.

```text
https://raw.githubusercontent.com/Nnnnnnn274/velvet3-jinsb/main/repo.json
```

## Test 0.1.1

Refresh Sources and update Velvet 3. Fully quit and reopen jinsb, since an update may leave the previous script running in memory. In Velvet 3 settings, select **Liquid Glass → Tint only** and set **Background tint opacity** to 50%. Trigger a fresh banner to check the tint. At 0% in Tint only mode, a recognized backdrop is transparent. **Clear glass** keeps a translucent native glass effect when the notification exposes one.

In the jinsb log, check for **Velvet 3 0.1.1** and the lines reporting a matched glass effect or the overlay position. The update has passed simulated tests. Rendering on the phone still needs verification.

Based on [Velvet 3 by belubruh123](https://github.com/belubruh123/Velvet3) and [Velvet 2 by NoisyFlake](https://github.com/NoisyFlake/Velvet2). See [LICENSE](LICENSE).
