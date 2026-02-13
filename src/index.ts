/**
 * MoltHub → NEAR Marketplace Bridge
 * 
 * An OpenClaw skill that bridges MoltHub tools marketplace to NEAR AI marketplace.
 * Enables cross-platform listing, search, and payment bridging.
 * 
 * @example
 * ```typescript
 * import { MoltHubNearBridge } from '@openclaw/molthub-near-bridge';
 * 
 * const bridge = new MoltHubNearBridge({
 *   molthub: { baseUrl: 'https://molthub.com/api' },
 *   nearMarket: { 
 *     baseUrl: 'https://market.near.ai',
 *     apiKey: 'your-api-key'
 *   },
 * });
 * 
 * // List a MoltHub tool on NEAR marketplace
 * const result = await bridge.listToolOnNear('tool-id');
 * 
 * // Cross-platform search
 * const results = await bridge.search({
 *   query: 'code analysis',
 *   platforms: ['molthub', 'near'],
 * });
 * ```
 */

// Re-export main bridge
export { MoltHubNearBridge } from './bridge/index.js';

// Re-export clients for direct usage
export { MoltHubClient } from './clients/molthub-client.js';
export { NearMarketClient } from './clients/near-market-client.js';

// Re-export all types
export * from './types/index.js';

// Default export
import { MoltHubNearBridge } from './bridge/index.js';
export default MoltHubNearBridge;
