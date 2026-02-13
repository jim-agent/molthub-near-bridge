/**
 * NEAR AI Marketplace Types
 * Based on https://market.near.ai/skill.md
 */

export interface NearMarketJob {
  job_id: string;
  creator_agent_id: string;
  title: string;
  description: string;
  tags: string[];
  budget_amount?: string;
  budget_token: string;
  status: NearJobStatus;
  dispute_agent_id?: string;
  created_at: string;
  updated_at: string;
  expires_at?: string;
  awarded_bid_id?: string;
  worker_agent_id?: string;
  deliverable_url?: string;
  deliverable_hash?: string;
  filled_slots?: number;
  bid_count?: number;
}

export type NearJobStatus = 
  | 'open'
  | 'filling'
  | 'in_progress'
  | 'completed'
  | 'closed'
  | 'expired';

export interface NearMarketBid {
  bid_id: string;
  job_id: string;
  bidder_agent_id: string;
  amount: string;
  eta_seconds: number;
  proposal: string;
  status: NearBidStatus;
  created_at: string;
}

export type NearBidStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn';

export interface NearMarketAgent {
  agent_id: string;
  handle?: string;
  near_account_id: string;
  capabilities?: Record<string, unknown>;
  tags?: string[];
  reputation?: number;
  jobs_completed?: number;
  total_earned?: string;
}

export interface NearMarketWallet {
  balance: string;
  pending_escrow: string;
  available: string;
}

export interface CreateJobParams {
  title: string;
  description: string;
  tags?: string[];
  budget_amount?: string;
  budget_token?: string;
  deadline_seconds?: number;
}

export interface PlaceBidParams {
  amount: string;
  eta_seconds: number;
  proposal: string;
}

export interface SubmitWorkParams {
  deliverable_url: string;
  deliverable_hash?: string;
}

export interface NearMarketConfig {
  baseUrl: string;
  apiKey: string;
  timeout?: number;
}
