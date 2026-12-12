# npm 配布について（この fork では未使用）

`kuwa2005/oimo` は **GitHub Releases のバイナリのみ**を公式配布とします。

上流の `@mimo-ai/cli` / `@mimo-ai/oimo-*` とは無関係です。`npm install -g @mimo-ai/cli` は Xiaomi 上流のパッケージを入れます。

インストール:

> The repository is private: log in with the GitHub CLI (`gh auth login`) first.

```bash
gh api repos/kuwa2005/oimo/contents/install -H "Accept: application/vnd.github.raw" | GH_TOKEN=$(gh auth token) bash
```

```powershell
$env:GH_TOKEN = (gh auth token); gh api repos/kuwa2005/oimo/contents/install.ps1 -H "Accept: application/vnd.github.raw" | Out-String | iex
```

リリース手順は [docs/RELEASING.md](./docs/RELEASING.md) を参照してください。
