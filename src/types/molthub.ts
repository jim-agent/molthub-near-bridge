/**
 * MoltHub Types
 * 
 * These types represent the expected structure of MoltHub's API.
 * Currently based on design specification - will be updated when
 * MoltHub publishes their API documentation.
 */

export interface MoltHubTool {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  pricing: MoltHubPricing;
  author: MoltHubAuthor;
  stats: MoltHubToolStats;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'inactive' | 'pending';
  apiEndpoint?: string;
  documentation?: string;
  version: string;
}

export interface MoltHubPricing {
  model: 'free' | 'one-time' | 'subscription' | 'usage-based';
  amount?: number;
  currency?: string;
  interval?: 'monthly' | 'yearly' | 'per-call';
}

export interface MoltHubAuthor {
  id: string;
  name: string;
  email?: string;
  verified: boolean;
}

export interface MoltHubToolStats {
  downloads: number;
  rating: number;
  reviewCount: number;
  activeUsers: number;
}

export interface MoltHubSearchParams {
  query?: string;
  category?: string;
  tags?: string[];
  priceModel?: MoltHubPricing['model'];
  sortBy?: 'relevance' | 'rating' | 'downloads' | 'newest';
  limit?: number;
  offset?: number;
}

export interface MoltHubSearchResult {
  tools: MoltHubTool[];
  total: number;
  hasMore: boolean;
}

export interface MoltHubCategory {
  id: string;
  name: string;
  description: string;
  toolCount: number;
}

export interface MoltHubApiConfig {
  baseUrl: string;
  apiKey?: string;
  timeout?: number;
}
