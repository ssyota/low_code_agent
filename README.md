# 🤖 Low-code Agent Studio

**ノードベースのローコード・エージェント開発環境**

RAG対応のAIエージェントを視覚的に設計・構築できるWebアプリケーションです。vLLM、OpenAI、Ollamaなど様々なLLMに対応し、ドラッグ&ドロップでワークフローを作成できます。

## ✨ 主な機能

### 🎯 **ビジュアルワークフロー設計**
- **ドラッグ&ドロップ**でノードを配置
- **React Flow**ベースの直感的なキャンバス
- **リアルタイム接続**とフロー編集

### 🧠 **LLM統合**
- **vLLM** (ローカルサーバー対応)
- **OpenAI API** (GPT-4/3.5)
- **Ollama** (ローカルLLM)
- **カスタムエンドポイント**対応

### 🔍 **RAG (Retrieval-Augmented Generation)**
- **ベクトル検索**ノード
- **文書埋め込み**処理
- **ベクトルストア**連携
- **ハイブリッド検索**

### � **プロフェッショナルUI**
- **固定レイアウト**パネル
- **リアルタイムログ**表示
- **設定の永続化**
- **レスポンシブデザイン**

## 🚀 クイックスタート

### 前提条件
- **Node.js** 18.0.0以上
- **npm** または **yarn**

### インストール

```bash
# リポジトリをクローン
git clone <repository-url>
cd low-agent-studio

# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev
```

アプリケーションは `http://localhost:5173` で利用可能になります。

## 🛠️ 使用方法

### 1. LLMの設定

1. ヘッダーの **「LLM設定」** ボタンをクリック
2. エンドポイントとAPIキーを設定：
   ```
   vLLM: http://localhost:8000/v1
   OpenAI: https://api.openai.com/v1
   Ollama: http://localhost:11434/v1
   ```
3. **接続テスト**で動作確認
4. **設定を保存**

### 2. ワークフローの作成

1. **左パネル**からノードをドラッグ&ドロップ
2. ノードを**接続**してフローを作成
3. 各ノードの**設定**を調整
4. **「実行」**ボタンでテスト

### 3. 入力データの設定

1. **実行前**に入力データダイアログが表示
2. **テキスト**、**ファイル**、**構造化データ**から選択
3. データを入力して**実行開始**

## 📁 プロジェクト構成

```
src/
├── components/          # UIコンポーネント
│   ├── Header.tsx      # ヘッダー（設定、実行ボタン）
│   ├── NodePalette.tsx # ノードパレット（左パネル）
│   ├── PropertyPanel.tsx # プロパティパネル（右パネル）
│   ├── LogPanel.tsx    # ログパネル（下部）
│   ├── InputDataDialog.tsx # 入力データ設定
│   ├── LLMConfigDialog.tsx # LLM設定ダイアログ
│   └── dialogs/
│       └── AutoDesignDialog.tsx # 自動設計
├── hooks/              # カスタムフック
│   ├── useNodes.ts     # ノード管理
│   ├── useEdges.ts     # エッジ管理
│   └── useExecution.ts # 実行エンジン
├── nodes/              # ノード定義
│   └── index.tsx       # カスタムノード
├── types/              # 型定義
│   └── index.ts        # 共通型
├── utils/              # ユーティリティ
│   └── llmClient.ts    # LLM API クライアント
└── App.tsx             # メインアプリ
```

## 🔧 利用可能なノード

| ノードタイプ | 説明 | 設定項目 |
|------------|------|---------|
| **Input** | データ入力 | 入力形式 |
| **LLM** | 大規模言語モデル | モデル、温度、プロンプト |
| **Embedding** | テキスト埋め込み | モデル、チャンクサイズ |
| **Vector Store** | ベクトルストア | インデックス設定 |
| **RAG Retriever** | RAG検索 | 検索モード、Top-K |
| **RAG Pipeline** | RAGパイプライン | 統合設定 |
| **Tool** | ツール実行 | API設定 |
| **Condition** | 条件分岐 | 判定条件 |
| **Loop** | ループ処理 | 反復条件 |
| **Subflow** | サブフロー | 参照フロー |
| **Output** | 結果出力 | 出力形式 |

## 🔌 LLM設定例

### vLLM (推奨)
```json
{
  "endpoint": "http://localhost:8000/v1",
  "apiKey": "your-key-here",
  "model": "meta-llama/Llama-3.1-8B-Instruct",
  "temperature": 0.7,
  "maxTokens": 2048
}
```

### OpenAI
```json
{
  "endpoint": "https://api.openai.com/v1",
  "apiKey": "sk-...",
  "model": "gpt-4o-mini",
  "temperature": 0.7,
  "maxTokens": 2048
}
```

### Ollama
```json
{
  "endpoint": "http://localhost:11434/v1",
  "apiKey": "ollama",
  "model": "llama3.1:8b",
  "temperature": 0.7,
  "maxTokens": 2048
}
```

## 🚧 今後の予定

- [ ] **プロジェクト保存/読み込み**機能
- [ ] **バックエンドAPI**連携
- [ ] **多言語対応**
- [ ] **プラグインシステム**
- [ ] **テンプレート**ライブラリ
- [ ] **協調編集**機能

## 🤝 コントリビューション

プルリクエストやIssueの報告を歓迎します！

## 📄 ライセンス

MIT License

## 🔗 関連リンク

- [React Flow](https://reactflow.dev/)
- [vLLM](https://github.com/vllm-project/vllm)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vite](https://vitejs.dev/)

## 開発環境セットアップ

### 必要要件
- Node.js 18.0以上
- npm または yarn

### インストール

\`\`\`bash
# 依存関係のインストール
npm install

# または
yarn install
\`\`\`

### 開発サーバー起動

\`\`\`bash
# 開発サーバー起動（localhost:3000）
npm run dev

# または
yarn dev
\`\`\`

### ビルド

\`\`\`bash
# プロダクションビルド
npm run build

# または
yarn build
\`\`\`

## 使い方

1. **ノードパレット**（左サイドバー）からノードをドラッグ
2. **キャンバス**にドロップしてエージェントフローを作成
3. **プロパティパネル**（右サイドバー）でノード設定
4. **実行ボタン**でエージェントを実行
5. **ログパネル**（下部）で実行結果を確認

## ノードタイプ

### 基本ノード
- **Input/Output**: データの入出力
- **LLM**: GPT-4, Claude等のモデル実行
- **Tool**: 外部API呼び出し、ツール実行

### RAGノード  
- **Embedding**: テキストの埋め込み生成
- **Vector Store**: ベクトルデータベース操作
- **RAG Retriever**: 関連文書検索
- **RAG Pipeline**: 統合RAGワークフロー

### フロー制御
- **Condition**: 条件分岐
- **Loop**: 繰り返し処理
- **Subflow**: サブワークフロー

## 設定例

### LLMノード設定
\`\`\`json
{
  "model": "gpt-4-turbo",
  "prompt": "あなたは企業分析の専門家です...",
  "temperature": 0.7,
  "max_tokens": 2000
}
\`\`\`

### RAG検索ノード設定  
\`\`\`json
{
  "mode": "vector",
  "top_k": 5,
  "score_threshold": 0.2,
  "reranker": "cross-encoder"
}
\`\`\`

## ライセンス

MIT License

## 開発チーム

Low-code Agent Studio Development Team
