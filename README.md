<p align="center"><img src="docs/icon.png" width="160" alt="Reffy icon"></p>

# Reffy.

**English** · [Español](README.es.md) · [日本語](README.ja.md)

Your reference desk on your phone. Reffy is an Android app for gathering images, arranging them on a free canvas and annotating on top, with a modern interface made for fingers or a stylus. Made by **OzyraN**.

## Features

- **Boards:** create, rename, search and delete them. Thumbnails, autosave, "Continue" and storage stats.
- **Images:** import many at once (large ones are scaled to 2048 px), move, scale, flip, black and white, duplicate, bring to front, multi-select, equalize sizes, arrange and fit to screen.
- **Drawing and notes:** pen with color, size, stylus pressure and stabilizer; dim images while drawing; stroke eraser; editable colored text notes.
- **Export:** save a board as PNG to Pictures.
- **Customization:** English (default), Japanese or Spanish from Info; light or dark theme; any accent color; four interface sizes; toolbar position; background and guides.

## Gestures

Drag with no tool to pan, pinch to zoom, two-finger tap to undo, three-finger tap to redo. With Move, tap a note again to edit it.

## Installation

Requires Android 10 or newer.

**Download:** get the APK from the [Releases](../../releases) page, open it on your phone and allow installing from unknown sources.

**Build it yourself:** you need JDK 17, Android SDK 34 and internet on the first build. Open the folder in Android Studio and press **Run**, or set `ANDROID_HOME` and run `./gradlew assembleDebug` (`gradlew.bat` on Windows). The APK is in `app/build/outputs/apk/debug/`.

Your own build is signed with a different key than the official release, so one can't update the other. Uninstalling to switch deletes your boards.

## Privacy

No internet permission and no accounts. Boards live in app storage and are removed on uninstall. Android auto backup is on by default, so your system may back them up to your Google account.

## License

Free to use, modify and share, as long as you publish the source of what you distribute and give modified versions a different name and icon. Selling it or using it to distribute anything malicious is forbidden. See [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
