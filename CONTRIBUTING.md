# コントリビューションガイド

Low-code Agent Studioへのコントリビューションを歓迎します！

## 開発環境のセットアップ

1. リポジトリをフォーク
2. ローカルにクローン
```bash
git clone https://github.com/yourusername/low-agent-studio.git
cd low-agent-studio
```
3. 依存関係をインストール
```bash
npm install
```
4. 開発サーバーを起動
```bash
npm run dev
```

## プルリクエストのガイドライン

1. **feature/xxx** または **fix/xxx** ブランチで作業
2. コミットメッセージは明確に記述
3. TypeScript型チェックが通ることを確認
4. 新機能には適切なテストを追加

## 報告すべき問題

- バグの発見
- 機能の提案
- パフォーマンスの問題
- ドキュメントの改善

## コードスタイル

- **TypeScript**を使用
- **ESLint**と**Prettier**の設定に従う
- **明確な変数名**と**コメント**

## 新しいノードタイプの追加

1. `src/types/index.ts`に型定義を追加
2. `src/nodes/index.tsx`にノードコンポーネントを実装
3. `src/components/NodePalette.tsx`にパレットエントリを追加
4. `src/hooks/useExecution.ts`に実行ロジックを追加

ご質問があれば、Issueでお気軽にお聞きください！