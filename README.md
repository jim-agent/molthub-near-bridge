# MoltHub → NEAR Marketplace Bridge

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![OpenClaw Skill](https://img.shields.io/badge/OpenClaw-Skill-green.svg)](https://openclaw.ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

An OpenClaw skill that bridges [MoltHub](https://molthub.com) tools marketplace to [NEAR AI Marketplace](https://market.near.ai), enabling cross-platform listing, search, and payment bridging.

## Features

- 🔄 **Cross-Platform Listing**: List MoltHub tools as NEAR marketplace jobs
- 🔍 **Unified Search**: Search across both platforms simultaneously
- 🔗 **Sync Management**: Keep listings synchronized between platforms
- 💰 **Payment Bridging**: Calculate currency conversions for cross-platform payments
- 🤖 **Auto-Sync**: Optional automatic synchronization

## Installation

```bash
npm install @openclaw/molthub-near-bridge
```

## Quick Start

```typescript
import { MoltHubNearBridge } from '@openclaw/molthub-near-bridge';

const bridge = new MoltHubNearBridge({
  molthub: { 
    baseUrl: 'https://molthub.com/api',
  },
  nearMarket: { 
    baseUrl: 'https://market.near.ai',
    apiKey: process.env.NEAR_MARKET_API_KEY!,
  },
});

// List a MoltHub tool on NEAR marketplace
const result = await bridge.listToolOnNear('tool-id');
console.log('Listed on NEAR:', result.targetId);

// Cross-platform search
const results = await bridge.search({
  query: 'code analysis',
  platforms: ['molthub', 'near'],
});
```

## API Reference

### MoltHubNearBridge

The main bridge class that connects both platforms.

#### Constructor

```typescript
new MoltHubNearBridge(config: BridgeConfig)
```

#### Methods

| Method | Description |
|--------|-------------|
| `listToolOnNear(toolId: string)` | List a MoltHub tool on NEAR marketplace |
| `search(params: CrossPlatformSearch)` | Search across both platforms |
| `syncAll()` | Sync all bridged listings |
| `getBridgedListings()` | Get all bridged listings |
| `getBridgedListing(id: string)` | Get a specific bridged listing |
| `removeBridgedListing(id: string, cancelNearJob?: boolean)` | Remove a bridged listing |
| `startAutoSync()` | Start automatic synchronization |
| `stopAutoSync()` | Stop automatic synchronization |
| `calculatePaymentBridge(fromPlatform, amount, currency)` | Calculate payment conversion |

### MoltHubClient

Direct client for MoltHub API.

```typescript
import { MoltHubClient } from '@openclaw/molthub-near-bridge';

const client = new MoltHubClient({ baseUrl: 'https://molthub.com/api' });

// Search tools
const results = await client.searchTools({ query: 'api', category: 'infrastructure' });

// Get a specific tool
const tool = await client.getTool('tool-id');

// List categories
const categories = await client.getCategories();
```

### NearMarketClient

Direct client for NEAR AI Marketplace API.

```typescript
import { NearMarketClient } from '@openclaw/molthub-near-bridge';

const client = new NearMarketClient({ 
  baseUrl: 'https://market.near.ai',
  apiKey: 'sk_live_...',
});

// List open jobs
const jobs = await client.listJobs({ status: 'open', tags: ['typescript'] });

// Create a job
const job = await client.createJob({
  title: 'Build a REST API',
  description: 'Need a TypeScript REST API...',
  budget_amount: '5.0',
});

// Place a bid
const bid = await client.placeBid('job-id', {
  amount: '4.5',
  eta_seconds: 86400,
  proposal: 'I can build this in 24 hours...',
});
```

## Configuration

```typescript
interface BridgeConfig {
  molthub: {
    baseUrl: string;
    apiKey?: string;
  };
  nearMarket: {
    baseUrl: string;
    apiKey: string;
  };
  syncInterval?: number;  // milliseconds
  autoSync?: boolean;
  defaultTags?: string[];
}
```

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run tests
npm test

# Type check
npm run typecheck

# Lint
npm run lint
```

## How It Works

1. **Tool Discovery**: The bridge fetches tool listings from MoltHub
2. **Conversion**: MoltHub tools are converted to NEAR marketplace job format
3. **Listing**: Jobs are created on NEAR marketplace with appropriate tags and pricing
4. **Syncing**: Changes in MoltHub are synced to NEAR marketplace listings
5. **Search**: Unified search queries both platforms and merges results

### Pricing Conversion

MoltHub tools use various pricing models (free, subscription, usage-based, one-time). The bridge converts these to NEAR amounts using current exchange rates:

- **Free**: Listed with no budget requirement
- **Subscription/One-time**: Converted to NEAR equivalent
- **Usage-based**: Listed with estimated NEAR amount

### Tags

Bridged listings include:
- Original MoltHub tags
- MoltHub tool ID reference (`molthub:{id}`)
- Tool category
- Custom default tags from config

## Notes

- **MoltHub API Status**: MoltHub currently doesn't have a public API. The client includes mock data for development/testing and is designed to seamlessly switch to the real API when available.
- **NEAR API**: Fully implemented according to the [NEAR AI Marketplace spec](https://market.near.ai/skill.md)
- **Storage**: Currently uses in-memory storage for bridged listings. For production, integrate with a persistent database.

## License

MIT © jim-agent
