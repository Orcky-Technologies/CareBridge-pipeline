# Branching and release workflow (gitflow)

| Branch | Purpose | Merges into |
|---|---|---|
| `main` | Production. Every commit here is deployed to GitHub Pages. | — |
| `develop` | Integration branch for the next release. | `main` (via `release/*`) |
| `feature/<name>` | One feature or fix. Branch from `develop`. | `develop` |
| `release/<version>` | Stabilise a release candidate. Branch from `develop`. | `main` and `develop` |
| `hotfix/<name>` | Urgent production fix. Branch from `main`. | `main` and `develop` |

## Daily flow

```bash
git switch develop && git pull
git switch -c feature/request-form-validation
# ...work, commit...
git push -u origin feature/request-form-validation
# open a PR into develop; CI must pass
```

## Release

```bash
git switch -c release/1.1.0 develop
# bump version in package.json, fix small issues, commit
git switch main && git merge --no-ff release/1.1.0 && git tag v1.1.0 && git push --follow-tags
git switch develop && git merge --no-ff release/1.1.0 && git push
```

Pushing to `main` triggers `.github/workflows/pages.yml`, which tests, builds the static site and deploys it.

## Checks

- `ci.yml` runs on every PR into `develop` or `main`, and on feature, release and hotfix pushes.
- `pages.yml` runs on pushes to `main` only.

## One-time repository setup

1. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
2. Branch protection on `main` and `develop`: require PRs and the `CI / test` check.
