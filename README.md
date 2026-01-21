# DocuDeck - AI Presentation Converter

**DocuDeck** は、AI生成されたPDF資料や、会議室で撮影したスライド写真などを、編集可能な **PowerPoint (.pptx)** ファイルに変換するWebアプリケーションです。

Google Gemini 1.5 Pro のマルチモーダル機能を使用し、視覚的なレイアウト情報を解析して、論理的なスライド構造（タイトル、箇条書き、本文）として再構築します。

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## 🚀 特徴

*   **PDF & 画像対応**: AIで作成したPDF資料や、スクリーンショット、写真データに対応。
*   **構造的分解**: 単なるOCRではなく、タイトル、サブタイトル、箇条書きを識別してPPTXに配置。
*   **Gemini 1.5 Pro**: Googleの最新マルチモーダルAIによる高度なレイアウト認識。
*   **多言語対応**: 日本語 (デフォルト) と 英語の切り替えが可能。
*   **ダークモード**: モダンなUIで、ライトモードとダークモードに対応。
*   **セキュリティ**: APIキーはサーバーを介さず、クライアントサイド（環境変数）で処理。

## 🛠 技術スタック

*   **Frontend**: React 18+ (TypeScript)
*   **Styling**: Tailwind CSS
*   **AI Model**: Google Gemini 1.5 Pro (`@google/genai`)
*   **PPTX Generation**: PptxGenJS
*   **Icons**: Lucide React

## 📦 セットアップ

このプロジェクトをローカルで実行するには、以下の手順に従ってください。

### 前提条件

*   Node.js (v18以上推奨)
*   Google Gemini API Key

### インストールと実行

1.  リポジトリをクローンします。
    ```bash
    git clone https://github.com/your-username/docu-deck.git
    cd docu-deck
    ```

2.  依存関係をインストールします。
    ```bash
    npm install
    ```

3.  APIキーを設定します。
    プロジェクトのルートに `.env` ファイルを作成するか、環境変数を設定してください。
    (注意: クラウド環境やデプロイ環境に応じて設定方法は異なります)

    ```env
    # .env example
    API_KEY=your_gemini_api_key_here
    ```
    *※ 本コードは `process.env.API_KEY` を参照する構成になっています。ViteやWebpackを使用する場合、適切なPrefix（例: `VITE_API_KEY`）をつけてコードを調整してください。*

4.  開発サーバーを起動します。
    ```bash
    npm start
    # または
    npm run dev
    ```

## 📖 使い方

1.  **アップロード**: 画面中央のエリアに、PDFファイルまたは画像（JPG/PNG）をドラッグ＆ドロップします。
2.  **解析**: AIが自動的にファイルをアップロードし、スライド構造の解析を開始します。
3.  **確認**: 解析が完了すると、スライドのプレビューリストが表示されます。
4.  **保存**: 「PowerPointとして保存」ボタンをクリックすると、`.pptx` ファイルがダウンロードされます。

## 🤝 貢献

バグ報告や機能要望は Issues に投稿してください。プルリクエストも歓迎します。

## 📄 ライセンス

MIT License
