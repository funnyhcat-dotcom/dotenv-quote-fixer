# Demo

```bash
node bin/dotenv-quote-fixer.js examples/messy.env
node bin/dotenv-quote-fixer.js examples/messy.env --format md
cp examples/messy.env /tmp/demo.env
node bin/dotenv-quote-fixer.js /tmp/demo.env --write
cat /tmp/demo.env
```
