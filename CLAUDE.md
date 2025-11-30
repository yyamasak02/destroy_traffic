# 概要
- ”ストレスを壊す”という考え方のもと、周囲を破壊することで問題を解決するゲームを開発したいです
- 具体的には、渋滞や混雑など思うように行動できないようなフィールドで、周囲に対して破壊、大声などのアプローチをとることでその状況を打破します

# ルール
## 技術スタック
- フロントエンド：next.js

## Bash commands
- npm run build: Build the project
- npm run typecheck: Run the typechecker

## Code style
- Use ES modules (import/export) syntax, not CommonJS (require)
- Destructure imports when possible (eg. import { foo } from 'bar')
- フォールバックの際にサンプルデータなどで差し替えることにより動作の整合性を保とうとする実装は控えてください

## Workflow
- Be sure to typecheck when you’re done making a series of code changes
- Prefer running single tests, and not the whole test suite, for performance

## テスト
- すべての機能に対して必ず、テストを用意して実行すること

