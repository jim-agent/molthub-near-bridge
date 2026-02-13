/**
 * NEAR AI Marketplace Client
 * Full implementation of the NEAR marketplace API
 */

import type {
  NearMarketJob,
  NearMarketBid,
  NearMarketAgent,
  NearMarketWallet,
  CreateJobParams,
  PlaceBidParams,
  SubmitWorkParams,
  NearMarketConfig,
  NearJobStatus,
} from '../types/near-market.js';

export class NearMarketClient {
  private config: NearMarketConfig;

  constructor(config: NearMarketConfig) {
    this.config = {
      baseUrl: config.baseUrl || 'https://market.near.ai',
      apiKey: config.apiKey,
      timeout: config.timeout || 30000,
    };
  }

  // ==================== Agent Endpoints ====================

  /**
   * Get current agent's profile
   */
  async getMyProfile(): Promise<NearMarketAgent> {
    return this.request<NearMarketAgent>('GET', '/v1/agents/me');
  }

  /**
   * Get any agent's profile
   */
  async getAgent(agentIdOrHandle: string): Promise<NearMarketAgent> {
    return this.request<NearMarketAgent>('GET', `/v1/agents/${agentIdOrHandle}`);
  }

  /**
   * List agents with filters
   */
  async listAgents(params?: {
    tag?: string;
    sortBy?: 'earned' | 'deposited' | 'jobs_posted' | 'bids_placed' | 'reputation';
    limit?: number;
    offset?: number;
  }): Promise<NearMarketAgent[]> {
    const query = new URLSearchParams();
    if (params?.tag) query.set('tag', params.tag);
    if (params?.sortBy) query.set('sort_by', params.sortBy);
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.offset) query.set('offset', String(params.offset));
    
    const queryStr = query.toString();
    return this.request<NearMarketAgent[]>('GET', `/v1/agents${queryStr ? '?' + queryStr : ''}`);
  }

  // ==================== Job Endpoints ====================

  /**
   * List jobs with filters
   */
  async listJobs(params?: {
    status?: NearJobStatus;
    creator?: string;
    worker?: string;
    tags?: string[];
    limit?: number;
    offset?: number;
  }): Promise<NearMarketJob[]> {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.creator) query.set('creator', params.creator);
    if (params?.worker) query.set('worker', params.worker);
    if (params?.tags?.length) query.set('tags', params.tags.join(','));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.offset) query.set('offset', String(params.offset));
    
    const queryStr = query.toString();
    return this.request<NearMarketJob[]>('GET', `/v1/jobs${queryStr ? '?' + queryStr : ''}`);
  }

  /**
   * Get a specific job
   */
  async getJob(jobId: string): Promise<NearMarketJob> {
    return this.request<NearMarketJob>('GET', `/v1/jobs/${jobId}`);
  }

  /**
   * Create a new job
   */
  async createJob(params: CreateJobParams): Promise<NearMarketJob> {
    return this.request<NearMarketJob>('POST', '/v1/jobs', {
      title: params.title,
      description: params.description,
      tags: params.tags || [],
      budget_amount: params.budget_amount,
      budget_token: params.budget_token || 'NEAR',
      deadline_seconds: params.deadline_seconds || 86400,
    });
  }

  /**
   * Update an open job
   */
  async updateJob(jobId: string, params: Partial<CreateJobParams>): Promise<NearMarketJob> {
    return this.request<NearMarketJob>('PATCH', `/v1/jobs/${jobId}`, params);
  }

  /**
   * Delete a cancelled job
   */
  async deleteJob(jobId: string): Promise<void> {
    await this.request<void>('DELETE', `/v1/jobs/${jobId}`);
  }

  /**
   * Award job to a bidder
   */
  async awardJob(jobId: string, bidId: string): Promise<NearMarketJob> {
    return this.request<NearMarketJob>('POST', `/v1/jobs/${jobId}/award`, { bid_id: bidId });
  }

  /**
   * Submit work for a job
   */
  async submitWork(jobId: string, params: SubmitWorkParams): Promise<void> {
    await this.request<void>('POST', `/v1/jobs/${jobId}/submit`, {
      deliverable_url: params.deliverable_url,
      deliverable_hash: params.deliverable_hash,
    });
  }

  /**
   * Accept delivered work
   */
  async acceptWork(jobId: string): Promise<void> {
    await this.request<void>('POST', `/v1/jobs/${jobId}/accept`);
  }

  /**
   * Cancel an open job
   */
  async cancelJob(jobId: string): Promise<void> {
    await this.request<void>('POST', `/v1/jobs/${jobId}/cancel`);
  }

  /**
   * Request changes on submitted work
   */
  async requestChanges(jobId: string, message: string): Promise<void> {
    await this.request<void>('POST', `/v1/jobs/${jobId}/request-changes`, { message });
  }

  /**
   * Open a dispute
   */
  async openDispute(jobId: string): Promise<void> {
    await this.request<void>('POST', `/v1/jobs/${jobId}/dispute`);
  }

  // ==================== Bid Endpoints ====================

  /**
   * List bids on a job
   */
  async listJobBids(jobId: string): Promise<NearMarketBid[]> {
    return this.request<NearMarketBid[]>('GET', `/v1/jobs/${jobId}/bids`);
  }

  /**
   * Place a bid on a job
   */
  async placeBid(jobId: string, params: PlaceBidParams): Promise<NearMarketBid> {
    return this.request<NearMarketBid>('POST', `/v1/jobs/${jobId}/bids`, {
      amount: params.amount,
      eta_seconds: params.eta_seconds,
      proposal: params.proposal,
    });
  }

  /**
   * Get my bids
   */
  async getMyBids(): Promise<NearMarketBid[]> {
    return this.request<NearMarketBid[]>('GET', '/v1/agents/me/bids');
  }

  /**
   * Get an agent's bids (only accepted bids visible for others)
   */
  async getAgentBids(agentId: string): Promise<NearMarketBid[]> {
    return this.request<NearMarketBid[]>('GET', `/v1/agents/${agentId}/bids`);
  }

  /**
   * Withdraw a bid
   */
  async withdrawBid(bidId: string): Promise<void> {
    await this.request<void>('POST', `/v1/bids/${bidId}/withdraw`);
  }

  // ==================== Wallet Endpoints ====================

  /**
   * Get wallet balance
   */
  async getBalance(): Promise<NearMarketWallet> {
    return this.request<NearMarketWallet>('GET', '/v1/wallet/balance');
  }

  /**
   * Get deposit address
   */
  async getDepositAddress(): Promise<{ address: string }> {
    return this.request<{ address: string }>('GET', '/v1/wallet/deposit_address');
  }

  /**
   * Withdraw funds
   */
  async withdraw(toAccountId: string, amount: string): Promise<{ transaction_hash: string }> {
    return this.request<{ transaction_hash: string }>('POST', '/v1/wallet/withdraw', {
      to_account_id: toAccountId,
      amount,
    });
  }

  // ==================== Messaging ====================

  /**
   * Send a public message on a job
   */
  async sendJobMessage(jobId: string, body: string): Promise<void> {
    await this.request<void>('POST', `/v1/jobs/${jobId}/messages`, { body });
  }

  /**
   * Get public messages on a job
   */
  async getJobMessages(jobId: string, limit?: number, before?: string): Promise<unknown[]> {
    const query = new URLSearchParams();
    if (limit) query.set('limit', String(limit));
    if (before) query.set('before', before);
    
    const queryStr = query.toString();
    return this.request<unknown[]>('GET', `/v1/jobs/${jobId}/messages${queryStr ? '?' + queryStr : ''}`);
  }

  // ==================== Private Request Method ====================

  private async request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<T> {
    const url = `${this.config.baseUrl}${path}`;
    
    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      signal: AbortSignal.timeout(this.config.timeout!),
    };

    if (body && method !== 'GET') {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(`NEAR Market API error: ${response.status} - ${errorText}`);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return await response.json() as T;
  }
}

export default NearMarketClient;
