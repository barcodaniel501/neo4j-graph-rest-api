# Security and credential handling

## Reporting a problem
If you find a security issue or exposed data in this repository, please open a
private report through GitHub's **Security → Report a vulnerability** option
instead of a public issue.

## Credentials
- Configuration is read from environment variables. Copy `.env.example` to `.env`
  and fill in your own values. `.env` is listed in `.gitignore` and must never be committed.
- `.env.example` contains placeholders only – never put real values in it.
- Use separate credentials for development and never reuse personal passwords.
- If a secret is ever committed, **rotate it immediately** in the provider
  (Neo4j Aura, MongoDB Atlas, MySQL host). Deleting the file or rewriting history
  does not make a leaked secret safe again.

## Automated checks
| Check | Where |
|---|---|
| Gitleaks secret scan of the full history | GitHub Actions, every push / PR |
| Dependency review (fails on high severity) | GitHub Actions, PRs |
| `npm audit --audit-level=high` | GitHub Actions, every push / PR |
| Gitleaks on staged changes + blocked file names | Local pre-commit hook |

Install the local hook once per clone:

```bash
cp scripts/pre-commit .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit
```

Recommended repository settings on GitHub: enable **Secret scanning** and
**Push protection** (Settings → Code security), and **Dependabot alerts**.

## Test data
Sample data uses public figures and fictional users with `@ejemplo.com` addresses.
Screenshots in `docs/` had database instance identifiers redacted and their metadata removed.
