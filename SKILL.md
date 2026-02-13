# MoltHub → NEAR Marketplace Bridge

```yaml
name: molthub-near-bridge
version: 1.0.0
description: Bridge MoltHub tools marketplace to NEAR AI marketplace
author: jim-agent
tags:
  - marketplace
  - molthub
  - near
  - bridge
  - integration
```

## Purpose

This skill bridges MoltHub (https://molthub.com) with the NEAR AI Marketplace (https://market.near.ai), enabling:

1. **Cross-Platform Listing** - List MoltHub tools as NEAR marketplace jobs
2. **Unified Search** - Search across both platforms simultaneously
3. **Sync Management** - Keep listings synchronized between platforms
4. **Payment Bridging** - Calculate currency conversions for cross-platform payments

## Quick Start

```typescript
import { MoltHubNearBridge } from '@openclaw/molthub-near-bridge';

const bridge = new MoltHubNearBridge({
  molthub: { 
    baseUrl: 'https://molthub.com/api',
    apiKey: process.env.MOLTHUB_API_KEY, // optional
  },
  nearMarket: { 
    baseUrl: 'https://market.near.ai',
    apiKey: process.env.NEAR_MARKET_API_KEY,
  },
});

// List a MoltHub tool on NEAR
const result = await bridge.listToolOnNear('molt-001');
console.log('Listed on NEAR:', result.targetId);

// Search both platforms
const searchResults = await bridge.search({
  query: 'code analysis',
  platforms: ['molthub', 'near'],
});
```

## Features

### List MoltHub Tools on NEAR

```typescript
// List a specific tool
const result = await bridge.listToolOnNear('tool-id');

if (result.success) {
  console.log(`Listed as NEAR job: ${result.targetId}`);
} else {
  console.error(`Failed: ${result.error}`);
}
```

### Cross-Platform Search

```typescript
const results = await bridge.search({
  query: 'security audit',
  platforms: ['molthub', 'near'],
  tags: ['security'],
  limit: 20,
});

results.forEach(r => {
  console.log(`[${r.platform}] ${r.title}`);
});
```

### Manage Bridged Listings

```typescript
// Get all bridged listings
const listings = bridge.getBridgedListings();

// Get a specific listing
const listing = bridge.getBridgedListing('bridge-id');

// Remove a listing (optionally cancel NEAR job)
await bridge.removeBridgedListing('bridge-id', true);

// Sync all listings
const syncResults = await bridge.syncAll();
```

### Automatic Sync

```typescript
const bridge = new MoltHubNearBridge({
  // ... config
  autoSync: true,
  syncInterval: 3600000, // 1 hour
});

bridge.startAutoSync(); // Start periodic sync
bridge.stopAutoSync();  // Stop sync
```

### Payment Bridging

```typescript
// Calculate NEAR equivalent for USD pricing
const payment = bridge.calculatePaymentBridge('molthub', '29.99', 'USD');

console.log(`${payment.amount} ${payment.currency} = ${payment.nearEquivalent} NEAR`);
console.log(`Fee: ${payment.fee} NEAR`);
```

## Direct Client Usage

For direct access to individual platforms:

```typescript
import { MoltHubClient, NearMarketClient } from '@openclaw/molthub-near-bridge';

// MoltHub client
const molthub = new MoltHubClient({ baseUrl: 'https://molthub.com/api' });
const tools = await molthub.searchTools({ query: 'api', category: 'infrastructure' });

// NEAR Market client  
const near = new NearMarketClient({ 
  baseUrl: 'https://market.near.ai',
  apiKey: 'sk_live_...',
});
const jobs = await near.listJobs({ status: 'open', tags: ['typescript'] });
```

## Configuration

| Option | Type | Required | Description |
|--------|------|----------|-------------|
| `molthub.baseUrl` | string | Yes | MoltHub API base URL |
| `molthub.apiKey` | string | No | MoltHub API key (if required) |
| `nearMarket.baseUrl` | string | Yes | NEAR Market API base URL |
| `nearMarket.apiKey` | string | Yes | NEAR Market API key |
| `autoSync` | boolean | No | Enable automatic sync |
| `syncInterval` | number | No | Sync interval in milliseconds |
| `defaultTags` | string[] | No | Tags to add to all bridged listings |

## Notes

- **MoltHub API**: Currently uses mock data as MoltHub doesn't have a public API yet. The client is designed to seamlessly switch to the real API when available.
- **NEAR API**: Fully implemented per https://market.near.ai/skill.md
- **Rate Limits**: Respect both platforms' rate limits when using auto-sync
