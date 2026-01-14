# envsafe

Secure environment variable sharing with zero-knowledge encryption.

## Features

- **Zero-Knowledge Encryption**: All encryption happens client-side. Your secrets never touch our servers in plaintext.
- **AES-256-GCM**: Military-grade encryption with authenticated encryption.
- **Link Expiration**: Auto-expire secrets after 1 hour, 24 hours, or never.
- **View Limits**: Limit how many times a secret can be viewed.
- **View Once**: Self-destruct links after one view.
- **CLI Tool**: Share secrets directly from your terminal.
- **Self-Hostable**: Run your own instance with Docker.

## Quick Start

### Web

Visit [envsafe.space](https://envsafe.space), paste your secrets, and get a shareable link.

### CLI

```bash
# Share a .env file
npx envsafe share

# Share a specific file
npx envsafe share .env.local

# Share with options
npx envsafe share --expires 1h --viewonce

# Download a shared secret
npx envsafe pull https://envsafe.space/s/abc123#key
```

## CLI Options

### share

```
Usage: envsafe share [options] [file]

Share an .env file securely

Arguments:
  file                     Path to the .env file (default: ".env")

Options:
  -e, --expires <time>     Expiration time: 1h, 24h, never (default: "24h")
  -o, --viewonce           View once (single view)
  -v, --views <number>     Maximum number of views
```

### pull

```
Usage: envsafe pull [options] <url>

Download and decrypt a shared secret

Arguments:
  url                      The envsafe share URL

Options:
  -o, --output <file>      Output file path
```

## Self-Hosting

### Docker Compose

```bash
git clone https://github.com/envsafe/envsafe
cd envsafe
docker compose up -d
```

The app will be available at `http://localhost:3000`.

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL | Yes |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST Token | Yes |

## How It Works

1. You paste your `.env` content
2. Your browser generates a random 256-bit encryption key
3. Content is encrypted with AES-256-GCM in your browser
4. Only the encrypted data is sent to the server
5. You get a URL like `https://envsafe.space/s/abc123#key`
6. The `#key` part (fragment) is never sent to the server
7. Recipients decrypt in their browser using the key from the URL

## Security

- **Client-side encryption**: Server never sees plaintext
- **AES-256-GCM**: Authenticated encryption prevents tampering
- **Key in URL fragment**: Never sent to server
- **Rate limiting**: Prevents abuse
- **CSP headers**: Prevents XSS attacks
- **Auto-expiration**: Secrets are automatically deleted

## Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Upstash Redis
- **CLI**: Bun, Commander.js
- **Encryption**: Web Crypto API / Node.js crypto

## Development

```bash
# Install dependencies
bun install

# Run development server
bun run dev

# Build
bun run build

# Build CLI
bun run --cwd packages/cli build
```

## License

MIT
