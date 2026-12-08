# note下書き登録 PoC
本実装は未検証のUIセレクタを含むローカル実行用の試作です。noteの利用規約・許可を確認してから使用してください。自動公開、CAPTCHA回避、認証回避は行いません。

## ローカル手順
Node.js 22 を用意し、npm install、npx playwright install chromium、npm run login を実行。ブラウザで本人がログインする。認証ファイル .auth/note.json は秘密情報として扱い、GitHubやチャットに送らない。
private-drafts/article.json と画像ファイルを同じフォルダに配置し、npm run draft -- private-drafts/article.json を実行する。

例:
```json
{"title":"記事タイトル","cover":"cover.png","blocks":[{"type":"markdown","text":"## はじめに\n\n本文"},{"type":"image","file":"figure.png"},{"type":"markdown","text":"## おわりに\n\n本文"}]}
```

画像はローカル相対パス。HTMLやMarkdown内画像ではなく、順序付きの画像ブロックを指定する。見出し、太字、リストはHTML貼り付けで扱う予定だがnote側の保持状況は未確認。画像選択UI、見出し画像のトリミング、保存成功表示は実機検証が必要。UIが一致しなければ処理を停止する。途中で自動保存された下書きが残る可能性があるため再実行前に確認する。

## スマホ運用
現時点のGitHub Actionsはコード検証のみ。認証済みの実行環境と秘密情報の安全な管理、未公開原稿・画像の非公開転送、ログイン期限、重複登録防止、規約確認を済ませてからクラウド実行を追加する。公開リポジトリに原稿・認証状態をコミットしない。
