# 完了報告ログ自動抽出 — テスト実行記録

- 実行日時: 2026-11-08T11:12:59+09:00
- 仕様: `docs/compose/specs/completion-report-log.md`（Status: Approved）
- 対象: `packages/opencode/src/cli/cmd/tui/session-log.ts`

## 実装内容

1. `extractCompletionReport(text: string): string | undefined` を追加。
   - フェンスドコードブロック外の見出しのみを解析対象にする。
   - 成果物系（成果物/完成物/納品物/deliverables）と検証系（検証/テスト結果/verification）の見出しが両方あるときだけ完了報告と判定。
   - 抽出対象は 成果物系・構成系・結論系・検証系。外側セクションを優先し、内側の重複は除外。
2. `flushSessionLogResult()` が抽出結果を優先し、該当しない場合は従来どおり全文を書く。
3. full モード・`--no-log` の挙動は変更なし（新フラグ・新ファイル種別なし）。

## 実行コマンドと結果

### テスト

```
cd packages/opencode
~/.bun/bin/bun test /home/ubuntu/workspace/oimo/packages/opencode/test/cli/tui/session-log.test.ts
```

```
25 pass
0 fail
65 expect() calls
Ran 25 tests across 1 file. [5.68s]
```

既存 13 ケース＋新規 12 ケース（T1–T12）がすべて PASS。

| # | 検証内容 | 結果 |
|---|---|---|
| T1 | 成果物＋検証の見出しで検出 | PASS |
| T2 | 成果物のみは非検出 | PASS |
| T3 | 検証のみは非検出 | PASS |
| T4 | 対象セクションを出現順に抽出、無関係セクションは除外 | PASS |
| T5 | 子見出しを重複なく含める | PASS |
| T6 | コードフェンス内の見出しを無視 | PASS |
| T7 | `**成果物**（変更点）` 等の装飾見出しに一致 | PASS |
| T8 | summary flush が抽出版のみ記録（前置き文を含まない） | PASS |
| T9 | 通常メッセージは従来どおり全文記録（回帰） | PASS |
| T10 | full モードは書き込まない（回帰） | PASS |
| T11 | ログ出力先なしは書き込まない（回帰） | PASS |
| T12 | 空白のみの入力は書き込まない | PASS |

### 型チェック

```
cd packages/opencode
~/.bun/bin/bun typecheck
→ $ tsgo --noEmit （エラーなし）
```

### 静的検査

```
cd /home/ubuntu/workspace/oimo
~/.bun/bin/bun lint packages/opencode/src/cli/cmd/tui/session-log.ts \
  packages/opencode/test/cli/tui/session-log.test.ts
→ Found 0 warnings and 0 errors.
```

### docs インデックス

```
~/.bun/bin/bun script/build-docs-index.ts
→ docs/index.html generated (92 docs)
```

## 挙動の例

入力（最終メッセージ）:

```text
完成しました。

## 成果物

- 自己進化202611108.md

### 構成
...

### 主要な結論
...

## お知らせ
（無関係）

## 検証
10/10 PASS
```

ログに書かれる内容:

```text
## <ISO8601>

### Result

## 成果物
...
### 構成
...
### 主要な結論
...
## 検証
10/10 PASS

---
```

前置き（「完成しました。」）と無関係セクション（「お知らせ」）は記録されない。

## 変更ファイル

- `packages/opencode/src/cli/cmd/tui/session-log.ts`
- `packages/opencode/test/cli/tui/session-log.test.ts`
- `docs/compose/specs/completion-report-log.md`（新規・Approved）
- `docs/index.html`（再生成）
- 本ファイル
