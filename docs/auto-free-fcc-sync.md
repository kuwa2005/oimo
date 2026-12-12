# Auto (無料) カタログと Free Claude Code の同期

Open Mimo Code の `auto/free` は **内製の first-frame フォールバック**で動く。Free Claude Code（FCC）はランタイム依存ではなく、**無料候補カタログの上流**として定期取り込みする。

将来の `auto/paid` / `auto/hybrid`（無料を使い、能力不足で有料へ）は [auto-mode-roadmap.md](./auto-mode-roadmap.md) を参照。

## 境界

| 取り込む | 取り込まない |
|----------|----------------|
| 無料向けデフォルト / smoke 既知の `provider/model` 候補 | Python `ProviderExecutor` / Admin UI |
| FCC `provider_id` → OIMO provider id マップ更新 | Anthropic / Responses wire 変換 |
| ドキュメント上の MODEL_FALLBACKS 例のうち無料寄り | クライアント向け proxy ランチャ |

Failover 状態機械（first-frame コミット）は OIMO の TypeScript が所有する。仕様の参照元は FCC の `docs/provider-failover-and-routing.md`。

## 同期手順

```bash
# 既定: ../free-claude-code（このリポジトリの隣）
bun script/sync-auto-free-catalog.ts

# パス指定
FCC_ROOT=/home/ubuntu/workspace/free-claude-code bun script/sync-auto-free-catalog.ts
```

出力: [`packages/opencode/src/provider/auto-free-catalog.json`](../packages/opencode/src/provider/auto-free-catalog.json)

マップ: [`packages/opencode/src/provider/auto-free/provider-map.ts`](../packages/opencode/src/provider/auto-free/provider-map.ts)

## 差分レビュー観点

1. 新しい FCC provider_id が未マップで warn されていないか → マップに追加するか意図的スキップか
2. 候補に有料モデルが混入していないか（`:free` / Zen `cost.input===0` / 明示 note）
3. 匿名プールや公式クライアント偽装に依存する候補・ヘッダーが入っていないか
4. ToS 非準拠・スクレイプ系 endpoint を入れていないか（FCC 方針に合わせる）

## ランタイム上書き

`oimo.json`:

```json
{
  "auto_free": {
    "fallbacks": [
      "opencode/big-pickle",
      "openrouter/openai/gpt-oss-120b:free"
    ]
  }
}
```

設定がある場合はカタログの先頭列より優先。使われるのは、**利用者が自分のアカウントで接続したプロバイダ**のモデルだけ。

## 正規の手順だけを使う（2026-12 方針変更）

Auto(無料) は「各社が無料枠として公式に提供しているモデルを、利用者自身のアカウントと API キーで使う」モードである。

- **使うもの:** OpenRouter の `:free` モデル、NVIDIA NIM、Groq など。`/free-setup` または `auto_free.fallbacks` で、自分で作成したアカウントの API キーを登録したプロバイダだけが候補になる。
- **OpenCode Zen:** 匿名の無料プール（`apiKey: "public"`）は公式 OpenCode クライアント向けのため**使わず、読み込みもしない**。自分の Zen API キー / OpenCode アカウントを接続したときだけ、その無料モデル（`cost.input === 0`、非 deprecated）を候補に加える。試行順は [`zen-free-preferred-order.json`](../packages/opencode/src/provider/zen-free-preferred-order.json)。
- **名乗り:** すべてのプロバイダへ `User-Agent: oimo/<版>` で正直に名乗る。公式クライアントを示すヘッダー（`opencode/<semver>` UA、`x-opencode-client` 等）は送らない。
- **候補がゼロのとき:** 「/free-setup で API キーを登録してください」と案内して停止する。

**Failover:** 429 / 5xx / 過負荷 / 提供停止（"Model is unavailable"、"unavailable for free"）は、最初の応答がコミットされる前なら次の無料候補へ進む。

## アカウント＋APIキー設定ヘルパー

「無料」でも各社サイトでのアカウント作成が必要なプロバイダ向け:

- TUI: `/free-setup` またはモデル選択の「無料プロバイダのキーを追加…」
- 実装: `dialog-auto-free-setup.tsx` + `auto-free/setup-providers.ts`
- 流れ: 登録 URL をブラウザで開く → API キー貼り付け → `auth.set` → Auto(無料) 候補に反映

| プロバイダ | 登録 URL |
|-----------|----------|
| OpenRouter | https://openrouter.ai/keys |
| NVIDIA NIM | https://build.nvidia.com/settings/api-keys |
| Groq | https://console.groq.com/keys |
