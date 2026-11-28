# ADR-0005: Run Betterleaks on User Device during pre-commit

- Status: accepted
- Date: 2026-11-28

## Context

The Motherbase repository is public, and the next phases add secrets: PostgreSQL URL and password, GitHub's webhook secret, Telegram bot token and MQTT URL and password. The `.env` file is already ignored, but secrets need to be scanned in order to prevent leaks during development. [The Telegram token is scanned by GitHub, but does not block on push protection](https://docs.github.com/en/code-security/reference/secret-security/supported-secret-scanning-patterns), so it needs to be checked before pushing. Gitleaks is now [feature-complete](https://github.com/gitleaks/gitleaks), with only security updates. Betterleaks, done by the same creator, is now in [active development](https://github.com/betterleaks/betterleaks). User secret push protection and repository secret push protection were already enabled. The repository's history was checked and no leaks were found using Betterleaks.

## Decision

- Betterleaks: The v1 is a drop-in replacement for Gitleaks, [according to the Betterleaks developers](https://www.aikido.dev/blog/betterleaks-gitleaks-successor) and measured partially with `gitleaks:allow`, with the v2 as a release candidate as of 2026-11-25.
- Installation: The latest stable version of Betterleaks, v1.10.1, installed with winget.
- Lefthook: `secrets` job in lefthook to check for secrets first to fail early using command `betterleaks git --pre-commit --redact --staged --verbose`, redacting them before logging.
- User secret push protection: Stays enabled.
- Repository secret push protection: Stays enabled. If any secret reaches GitHub it generates an alert on bypass, which is not generated on the user protection account.

## Considered options

- Gitleaks: Feature complete, already widely used, but slower and with less rules and features [according to the Betterleaks developers](https://www.aikido.dev/blog/betterleaks-gitleaks-successor). The same command can be used on Gitleaks and in Betterleaks v1, no migration needed.
- GitHub only: GitHub does not block the Telegram token using push protection, giving out only an alert, checked on https://docs.github.com/en/code-security/reference/secret-security/supported-secret-scanning-patterns. The cost of pushing a secret is an imminent danger with cyberattacks and development time wasted. The GitHub documentation recommends revoking or making a new secret first. Then the history needs to be rewritten, which may impact other implementations and disables branch protection temporarily.

## Consequences

- Positive: Local tests with false tokens show that Betterleaks scanner worked on a TELEGRAM_BOT_TOKEN env.
- Negative: Local test with a BOT_TOKEN env did not get detected by default rules.
- Negative: Betterleaks v2 changes commands (a v2 command on the v1 gave `unknown flag: --git-diff` error), so if a `winget upgrade` changes Betterleaks to v2 every commit will fail until the hook gets changed.
- Positive: Gitleaks command is the same as Betterleaks v1, if an update breaks from v1 to v2, Gitleaks can be used as a fallback without changing the command (not measured).
- Negative: The hook can be ignored, but it needs to be done willingly and will have its own risks.
- Negative: Betterleaks is local, in each developer machine (`pnpm install` does not install it), but it is a required use to better manage secrets safely. A terminal opened before Betterleaks installation will give an error, measured locally
- Negative: Webhook secret and MQTT passwords don't have a line on GitHub detection.
- Negative: If a secret leaks, it needs to be revoked/recreated first, then corrected in the git history.

## When to revisit

- When Betterleaks v2 gets released, which will change behavior, then the hooks will need to be rewritten.
- When Telegram token is added in phase 1 the secret scanner will need to be checked. If the token doesn't get detected, the secret name will need to be checked.
