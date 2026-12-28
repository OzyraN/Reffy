<p align="center"><img src="docs/ReffyBannerJP.jpeg" width="100%" alt="Reffy banner"></p>

<p align="center">
  <a href="https://github.com/OzyraN/Reffy"><img src="https://img.shields.io/badge/Android-app-3DDC84?logo=android&logoColor=white" alt="Android app"></a>
  <a href="https://github.com/OzyraN/Reffy/releases"><img src="https://img.shields.io/badge/Android-10%2B-9d7bff" alt="Android 10+"></a>
  <a href="https://github.com/OzyraN/Reffy"><img src="https://img.shields.io/badge/GitHub-OzyraN%2FReffy-181717?logo=github" alt="GitHub repository"></a>
  <a href="https://github.com/OzyraN/Reffy/releases/latest"><img src="https://img.shields.io/github/v/release/OzyraN/Reffy?color=14d9d6" alt="Latest release"></a>
  <a href="https://github.com/OzyraN/Reffy/releases"><img src="https://img.shields.io/github/downloads/OzyraN/Reffy/total?color=ff3d9a" alt="Downloads"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Reffy_License-lightgrey" alt="License"></a>
</p>

# Reffy.

[English](README.md) · [Español](README.es.md) · **日本語**

スマホの中の資料用デスク。Reffyは、画像を集めて自由なキャンバスに並べ、上から書き込めるAndroidアプリです。指でもスタイラスでも使いやすいモダンな画面です。制作：**OzyraN**

<p align="center"><img src="docs/Reffy1JP.jpeg" width="600" alt="Reffy"></p>

## 機能

- **ボード：** 作成、名前変更、検索、削除。サムネイル、自動保存、「続ける」、使用容量の表示。
- **画像：** 複数まとめて読み込み（大きい画像は2048pxに縮小）、移動、拡大縮小、左右反転、白黒、複製、最前面へ、複数選択、サイズ統一、整列、全体表示。
- **描画とメモ：** 色・太さ・筆圧・手ぶれ補正に対応したペン、描画中の画像の薄表示、線の消しゴム、色付きテキストメモ。
- **書き出し：** ボードをPNGとして「ピクチャ」に保存。
- **カスタマイズ：** 言語（英語が標準、日本語、スペイン語）は「情報」で変更。ライト／ダークテーマ、アクセントカラー、画面の大きさ、ツールバーの位置、背景とガイド。

## ジェスチャー

ツール未選択でドラッグすると移動、ピンチで拡大縮小、2本指タップで元に戻す、3本指タップでやり直し。移動ツールでメモをもう一度タップすると編集できます。

## インストール

Android 10以上が必要です。

**ダウンロード：** [Releases](../../releases) からAPKを入手し、端末で開いて「提供元不明のアプリ」のインストールを許可してください。

**自分でビルドする：** JDK 17、Android SDK 34、初回ビルド時のネット接続が必要です。Android Studioでフォルダを開いて **Run** を押すか、`ANDROID_HOME` を設定して `./gradlew assembleDebug`（Windowsは `gradlew.bat`）を実行します。APKは `app/build/outputs/apk/debug/` に出力されます。

自分でビルドしたAPKは公式リリースと署名鍵が異なるため、互いに上書き更新できません。切り替えのためにアンインストールすると、ボードは削除されます。

## プライバシー

インターネット権限もアカウントも不要です。データはアプリ内に保存され、アンインストールで削除されます。Androidの自動バックアップは標準で有効なため、Googleアカウントに保存される場合があります。

## ライセンス

無料で利用・改変・共有できます。配布する場合はソースコードを公開し、改変版には別の名前とアイコンを使ってください。販売や、悪意のあるものの配布への利用は禁止です。詳しくは [LICENSE](LICENSE)（英語、正文）をご覧ください。
