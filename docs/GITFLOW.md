# Branching and release workflow (gitflow)

| Branch | Purpose | Merges into |
|---|---|---|
| `main` | Production-ready code. Every release is tagged here. | — |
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

## Checks

- `ci.yml` runs on every PR into `develop` or `main`, and on feature, release and hotfix pushes. It runs tests and the static build.

## Deployment

GitHub Pages is not used: it needs a paid plan for private repositories, and it can only serve static files, not the Node server. Host the app on a Node platform instead.

## One-time repository setup

1. Branch protection on `main` and `develop`: require PRs and the `CI / test` check.
