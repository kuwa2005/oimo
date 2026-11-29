# Spec: 完了報告ログの自動抽出（completion report log）

Status: Approved（Requirements Lock 済み 2026-11-08）
Date: 2026-11-08
Complexity: Small
Related: [log-mode-summary-auto-name.md](./log-mode-summary-auto-name.md), [reports/20261108-evolution-doc-verify.md](../../../reports/20261108-evolution-doc-verify.md)

## 背景

現行の `--log`（summary モード・既定 ON）は、1 依頼サイクルにつき以下を 1 セッション 1 ファイル（`.oimo/oimo-session-<timestamp>.md`）へ追記する。

- `### User` ユーザー入力
- `### Question` / `### Answer` システムからの質問と回答
- `### Result` 最終アシスタントメッセージ全文

ユーザーの要望は「直前の完了報告（成果物・構成・主要な結論・検証）**だけ**を記録したログを自動生成する」こと。現状の `### Result` は説明・前置き・謝辞などを含む全文であり、後から読むときに成果と検証結果が埋もれる。

## 現状の実装（調査結果）

| 項目 | 現状 |
|---|---|
| ログ有効化 | 既定 ON。`--no-log` で `MIMOCODE_LOG` / `MIMOCODE_LOG_AUTO` を削除して停止（`cli/main.ts:107-110`） |
| ファイル | `resolveSessionLogFile()` が `--log <path>` → 明示パス、それ以外は `<cwd>/.oimo/oimo-session-YYYYMMDD-HHMMSS.md` |
| モード | `--log-mode full\|summary`、既定 `summary`（`session-log.ts:14`） |
| summary の Result | `recordSessionLogAssistant()` が最新テキストをバッファし、`flushSessionLogResult()` が追記（抽出対象なら抽出版を書く） |
| 呼び出し元 | `tui/context/sync.tsx:412`（assistant 完了ごと）、`tui/app.tsx:259`（終了時 flush） |
| テスト | `test/cli/tui/session-log.test.ts`（既存 13 ケース） |

## Hearing Log

| # | Question | Why asked | Background | Result |
|---|---|---|---|---|
| Q1 | 「この部分」の範囲は? | 直前メッセージのどこを指すかで抽出対象が変わるため | 完了報告は「成果物 / 構成 / 主要な結論 / 検証」の 4 ブロックで構成されていた | **完了報告ブロック全体**（成果物・構成・主要な結論・検証） |
| Q2 | 記録方法は? | 全文そのままか、構造を活かすかで実装が変わるため | 見出し構造が安定しているため抽出可能 | **見出しベースで抽出・再構成**（対象見出しのセクションだけを抜き出す） |
| Q3 | 出力単位と場所は? | 既存ログとの統合可否を決めるため | 既に 1 セッション 1 ファイルのログ基盤がある | **1 セッション 1 ファイルに追記**（既存 `--log` と同一ファイル） |
| Q4 | 有効化方法は? | 既定挙動の変更可否を決めるため | ログ自体が既定 ON、`--no-log` で停止できる | **常時 ON（`--no-log` でのみ停止）**。専用フラグは追加しない |
| Q5 | 既存 `### Result` との関係は? | 重複記録を避けるため | summary は既に最終メッセージ全文を Result として書く | **Result を抽出版に置換**（全文と抽出版の二重記録をしない） |
| Q6 | 完了報告の判定条件は? | 見出し抽出には「報告である」判定が必要 | 誤検出より取りこぼしを避けたい | **「成果物」と「検証」に該当する見出しが両方存在**すること |
| Gate | Requirements Lock | 実装着手の最終承認 | Q1–Q6 と仕様ドラフトが揃った状態 | **Approved**（2026-11-08） |

## Requirements

### 1. 判定（検出）

最終アシスタントメッセージが以下を満たすとき「完了報告」と判定する。

- フェンスドコードブロック外の見出し（`#`〜`######`）に、**成果物系**と**検証系**が各 1 つ以上存在する。
- 成果物系キーワード: `成果物`, `完成物`, `納品物`, `Deliverables`
- 検証系キーワード: `検証`, `検証結果`, `テスト結果`, `Verification`

照合は見出しテキストの部分一致（`**`・バッククォート・空白を除去した後）。大文字小文字は区別しない。

### 2. 抽出（見出しベース）

判定が真のとき、以下の**抽出対象見出し**に該当するセクションを、元の出現順で連結する。

- 成果物系: `成果物`, `完成物`, `納品物`, `Deliverables`
- 構成系: `構成`, `ファイル構成`
- 結論系: `主要な結論`, `結論`, `まとめ`, `サマリ`, `Summary`
- 検証系: `検証`, `検証結果`, `テスト結果`, `Verification`

規則:

- セクション = 見出し行 + 次の見出し（レベルが同じか淺い）までの本文。**子見出しとその本文も含める**（例: `## 成果物` の下の `### 構成` / `### 主要な結論` は成果物セクションに含まれる）。
- 外側セクションが採用済みなら、その内側の対象見出しは重複採用しない。
- コードフェンス内の `#` 行は見出しとして扱わない。
- 抽出結果が空になる場合は「完了報告ではない」として通常の全文 Result にフォールバックする。
- 抽出時に見出しレベルはそのまま保持する（元の Markdown 構造を壊さない）。

### 3. ログ出力

- 追記先は既存の `sessionLogFile()` と同一。新しいファイルは作らない。
- エントリ形式は既存に合わせる。

```
## <ISO8601>

### Result

<抽出した完了報告>

---
```

- 見出しは `### Result` を維持する（Q5: 置換であり、新しいエントリ種別は増やさない）。
- 抽出結果の前後の空行は 1 つに正規化し、末尾に `---` を付ける（既存 `formatSessionLogResult` と同一）。

### 4. モード別挙動

| モード | 挙動 |
|---|---|
| `summary`（既定） | `flushSessionLogResult()` 時に判定・抽出し、該当すれば抽出版を、しなければ全文を書く |
| `full` | 変更なし（全ターン全文を既に記録しており、抽出を足すと重複するため）。判定関数は呼ばない |
| `--no-log` | 従来どおり一切書き込まない（追加実装不要。`sessionLogFile()` が undefined を返す） |

### 5. 非対象・制限

- 抽出は「最後の completed assistant メッセージ」に対してのみ行う（既存の Result バッファリングと同じ粒度）。
- 見出しを持たない完了報告（箇条書きのみ等）は対象外。全文 Result として残る。
- ログのローテーション、JSON 出力、外部送信は行わない。
- `--log-mode report` のような新モードは追加しない（Q4）。

## Test Specification

`packages/opencode/test/cli/tui/session-log.test.ts` を拡張する。実装は純関数 `extractCompletionReport(text): string | undefined` を export し、単体で検証する。

| # | 入力 | 期待 |
|---|---|---|
| T1 | `## 成果物` + `## 検証` を持つ文書 | 文字列を返す（undefined でない） |
| T2 | `## 成果物` のみ（検証なし） | `undefined` |
| T3 | `## 検証` のみ（成果物なし） | `undefined` |
| T4 | 成果物＋構成＋主要な結論＋検証＋無関係な `## お知らせ` | お知らせを除く 4 ブロックを出現順で返す |
| T5 | `## 成果物` の下に `### 構成` / `### 主要な結論` | 子見出しと本文を含む（重複なし） |
| T6 | コードフェンス内に `# 成果物` がある | 見出しとして数えない（T2 と同じ結果） |
| T7 | 見出しに `**成果物**（変更点）` のような装飾 | 装飾を除去して一致する |
| T8 | summary モードで完了報告を flush | ファイルに抽出済み本文のみ（前置き文が含まれない） |
| T9 | summary モードで通常メッセージを flush | 従来どおり全文が書かれる（回帰） |
| T10 | full モードで flush | 何も書かれない（従来挙動の維持） |
| T11 | `--no-log` 相当（ログファイル未解決） | 何も書かれない（回帰） |
| T12 | 空文字・空白のみ | `undefined`、かつログにも書かれない |

実行: `packages/opencode` で `bun test test/cli/tui/session-log.test.ts`。結果は `reports/` に記録する。

## 受け入れ条件

1. T1–T12 が全て PASS。
2. `bun typecheck`（`packages/opencode`）が PASS。
3. 既存の session-log テストが退行しない。
4. 既定 ON のまま、`--no-log` で完全に停止する。
5. 実装は `session-log.ts` の純関数追加＋`flushSessionLogResult()` の分岐のみ。新しい依存・新しいファイル種別・新しいフラグを追加しない。

## 影響範囲

| ファイル | 変更 |
|---|---|
| `packages/opencode/src/cli/cmd/tui/session-log.ts` | `extractCompletionReport()` 追加、`flushSessionLogResult()` で使用 |
| `packages/opencode/test/cli/tui/session-log.test.ts` | T1–T12 追加 |
| `docs/compose/specs/completion-report-log.md` | 本仕様（新規） |
| `reports/` | テスト実行記録（新規） |

呼び出し元（`sync.tsx` / `app.tsx`）は変更しない。
