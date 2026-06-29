# dotenv-quote-fixer

Normalize `.env` quoting and catch fragile environment variable lines before they break deploys.

It is intentionally small: zero dependencies, Node.js built-ins only, and safe defaults.

## Quick start

```bash
npx dotenv-quote-fixer .env.example
```

```bash
# Show a machine-readable report
npx dotenv-quote-fixer .env.example --format json

# Fail CI if the file would change or has warnings
npx dotenv-quote-fixer .env.example --check

# Rewrite the file in place
npx dotenv-quote-fixer .env.example --write

# Prefer double quotes for all values
npx dotenv-quote-fixer .env.example --write --quote double
```

## What it fixes

- trims spaces around keys and `=`
- preserves comments and blank lines
- quotes values with spaces, `#`, newlines, or quote characters
- unquotes simple values when `--quote auto` is used
- escapes double quotes, backslashes, and control characters
- warns about duplicate keys and suspicious key names

## Example

Input:

```dotenv
APP_NAME = My Demo App
API_URL=https://example.com # production
EMPTY =
DUPLICATE=one
DUPLICATE=two
```

Output:

```dotenv
APP_NAME="My Demo App"
API_URL="https://example.com # production"
EMPTY=
DUPLICATE=one
DUPLICATE=two
```

## CLI

```text
dotenv-quote-fixer <file> [options]

Options:
  --write                    Rewrite file in place
  --check                    Exit non-zero if changes or warnings exist
  --quote <auto|double|none> Quote strategy (default: auto)
  --format <text|json|md>    Output format (default: text)
  -h, --help                 Show help
```

## License

MIT
