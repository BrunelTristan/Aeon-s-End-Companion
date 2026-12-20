# Branch rulesets

GitHub does not apply these files automatically: they record the repository's branch protection so it can be reviewed and re-imported.

| File                   | Effect on `main`                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| `main-owner-only.json` | Only the repository admin (the owner) can push or merge. Everyone else, bots included, is refused.     |
| `main-no-rewrite.json` | Nobody, the owner included, can force-push or delete `main`. This protects the history from accidents. |

## Apply them

In the browser: **Settings → Rules → Rulesets → New ruleset → Import a ruleset**, then pick each JSON file.

Or with the [GitHub CLI](https://cli.github.com/):

```bash
gh api -X POST repos/BrunelTristan/Aeon-s-End-Companion/rulesets --input .github/rulesets/main-owner-only.json
gh api -X POST repos/BrunelTristan/Aeon-s-End-Companion/rulesets --input .github/rulesets/main-no-rewrite.json
```

## Later, when opening to contributors

Replace `main-owner-only.json` with a ruleset that requires a pull request, an approving review and the `Lint, type-check, test, build` check, and keep the owner as the only bypass actor. Do not require `Multi-arch image build (no push)`: it runs only on pull requests that change the Docker files, so any other pull request would wait for it forever.
