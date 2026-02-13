/**
 * Bridge Types
 * Types for the MoltHub <-> NEAR Marketplace bridge
 */

import type { MoltHubTool } from './molthub.js';
import type { NearMarketJob } from './near-market.js';

export interface BridgedListing {
  id: string;
  source: 'molthub' | 'near';
  sourceId: string;
  targetId?: string;
  tool: MoltHubTool;
  nearJob?: NearMarketJob;
  syncStatus: SyncStatus;
  lastSynced: string;
  createdAt: string;
}

export type SyncStatus = 
  | 'pending'
  | 'synced'
  | 'error'
  | 'outdated';

export interface SyncResult {
  success: boolean;
  listingId: string;
  sourceId: string;
  targetId?: string;
  error?: string;
  timestamp: string;
}

export interface BridgeConfig {
  molthub: {
    baseUrl: string;
    apiKey?: string;
  };
  nearMarket: {
    baseUrl: string;
    apiKey: string;
  };
  syncInterval?: number; // milliseconds
  autoSync?: boolean;
  defaultTags?: string[];
}

export interface CrossPlatformSearch {
  query: string;
  platforms: ('molthub' | 'near')[];
  category?: string;
  tags?: string[];
  limit?: number;
}

export interface CrossPlatformResult {
  platform: 'molthub' | 'near';
  id: string;
  title: string;
  description: string;
  tags: string[];
  pricing?: {
    amount?: number | string;
    currency?: string;
    model?: string;
  };
  url?: string;
  score?: number;
}

export interface PaymentBridge {
  fromPlatform: 'molthub' | 'near';
  toPlatform: 'molthub' | 'near';
  amount: string;
  currency: string;
  nearEquivalent: string;
  exchangeRate?: number;
  fee?: string;
}
