# json-diff-cli

Visually diff two JSON files with colorized output. Shows added, removed, and changed fields.

## Installation

```bash
# Download the binary for your platform from GitHub Releases
# Or install from source:
git clone https://github.com/chengyixu/json-diff-cli.git
cd json-diff-cli
npm install
npm run build
```

## Usage

```bash
json-diff <file1> <file2> [options]
```

### Arguments
- `file1` - First JSON file
- `file2` - Second JSON file

### Options
- `-s, --strict` - Strict comparison (NaN !== NaN, -0 !== +0)
- `-t, --type <type>` - Show only changes of type: `added`, `removed`, `changed` (default: all)
- `--color` - Force color output
- `--no-color` - Disable color output
- `-V, --version` - Output the version number
- `-h, --help` - Display help

### Exit Codes
- `0` - No differences found
- `1` - Differences found

## Examples

```bash
# Diff two JSON files
json-diff config.dev.json config.prod.json

# Show only added fields
json-diff old.json new.json --type added

# Show only removed fields
json-diff old.json new.json --type removed

# Strict mode (NaN and -0 are treated as different)
json-diff a.json b.json --strict
```

## Example Output

```
+ role = "admin"
~ age
  - 30
  + 31
~ city
  - "NYC"
  + "LA"
```

- `+` (green) - Added fields
- `-` (red) - Removed fields
- `~` (yellow) - Changed fields

## License

MIT


<!-- minervacap-pre-hiklik-promotion -->
> **Discover Klik:** https://pre.hiklik.ai/
<!-- /minervacap-pre-hiklik-promotion -->
