/**
 * MoltHub → NEAR Marketplace Bridge
 * 
 * Core bridge implementation that syncs MoltHub tools to NEAR marketplace
 * and enables cross-platform search and payment bridging.
 */

import { MoltHubClient } from '../clients/molthub-client.js';
import { NearMarketClient } from '../clients/near-market-client.js';
import type {
  MoltHubTool,
  MoltHubSearchParams,
} from '../types/molthub.js';
import type {
  NearMarketJob,
  CreateJobParams,
} from '../types/near-market.js';
import type {
  BridgedListing,
  SyncResult,
  BridgeConfig,
  CrossPlatformSearch,
  CrossPlatformResult,
  PaymentBridge,
} from '../types/bridge.js';

// Simple in-memory store - in production, use a database
const bridgedListings = new Map<string, BridgedListing>();

export class MoltHubNearBridge {
  private molthub: MoltHubClient;
  private nearMarket: NearMarketClient;
  private config: BridgeConfig;
  private syncTimer?: ReturnType<typeof setInterval>;

  constructor(config: BridgeConfig) {
    this.config = config;
    this.molthub = new MoltHubClient({
      baseUrl: config.molthub.baseUrl,
      apiKey: config.molthub.apiKey,
    });
    this.nearMarket = new NearMarketClient({
      baseUrl: config.nearMarket.baseUrl,
      apiKey: config.nearMarket.apiKey,
    });
  }

  /**
   * Start automatic sync if configured
   */
  startAutoSync(): void {
    if (this.config.autoSync && this.config.syncInterval) {
      this.syncTimer = setInterval(
        () => this.syncAll(),
        this.config.syncInterval
      );
      console.log(`Auto-sync started with ${this.config.syncInterval}ms interval`);
    }
  }

  /**
   * Stop automatic sync
   */
  stopAutoSync(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = undefined;
      console.log('Auto-sync stopped');
    }
  }

  /**
   * List a MoltHub tool on NEAR marketplace
   */
  async listToolOnNear(toolId: string): Promise<SyncResult> {
    const timestamp = new Date().toISOString();

    try {
      // Fetch tool from MoltHub
      const tool = await this.molthub.getTool(toolId);
      if (!tool) {
        return {
          success: false,
          listingId: '',
          sourceId: toolId,
          error: 'Tool not found on MoltHub',
          timestamp,
        };
      }

      // Convert to NEAR job format
      const jobParams = this.toolToJobParams(tool);

      // Create job on NEAR marketplace
      const nearJob = await this.nearMarket.createJob(jobParams);

      // Store bridged listing
      const listingId = `bridge-${toolId}-${nearJob.job_id}`;
      const bridgedListing: BridgedListing = {
        id: listingId,
        source: 'molthub',
        sourceId: toolId,
        targetId: nearJob.job_id,
        tool,
        nearJob,
        syncStatus: 'synced',
        lastSynced: timestamp,
        createdAt: timestamp,
      };

      bridgedListings.set(listingId, bridgedListing);

      return {
        success: true,
        listingId,
        sourceId: toolId,
        targetId: nearJob.job_id,
        timestamp,
      };
    } catch (error) {
      return {
        success: false,
        listingId: '',
        sourceId: toolId,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp,
      };
    }
  }

  /**
   * Sync all bridged listings
   */
  async syncAll(): Promise<SyncResult[]> {
    const results: SyncResult[] = [];

    for (const [id, listing] of bridgedListings) {
      try {
        // Fetch updated tool data
        const tool = await this.molthub.getTool(listing.sourceId);
        if (!tool) {
          listing.syncStatus = 'error';
          results.push({
            success: false,
            listingId: id,
            sourceId: listing.sourceId,
            error: 'Tool no longer exists on MoltHub',
            timestamp: new Date().toISOString(),
          });
          continue;
        }

        // Check if update needed
        if (this.hasToolChanged(listing.tool, tool)) {
          // Update NEAR job if possible (only open jobs can be updated)
          if (listing.targetId && listing.nearJob?.status === 'open') {
            const jobParams = this.toolToJobParams(tool);
            await this.nearMarket.updateJob(listing.targetId, jobParams);
          }

          listing.tool = tool;
          listing.syncStatus = 'synced';
          listing.lastSynced = new Date().toISOString();
        }

        results.push({
          success: true,
          listingId: id,
          sourceId: listing.sourceId,
          targetId: listing.targetId,
          timestamp: new Date().toISOString(),
        });
      } catch (error) {
        listing.syncStatus = 'error';
        results.push({
          success: false,
          listingId: id,
          sourceId: listing.sourceId,
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date().toISOString(),
        });
      }
    }

    return results;
  }

  /**
   * Cross-platform search across MoltHub and NEAR
   */
  async search(params: CrossPlatformSearch): Promise<CrossPlatformResult[]> {
    const results: CrossPlatformResult[] = [];

    // Search MoltHub
    if (params.platforms.includes('molthub')) {
      const searchParams: MoltHubSearchParams = {
        query: params.query,
        category: params.category,
        tags: params.tags,
        limit: params.limit,
      };

      const molthubResults = await this.molthub.searchTools(searchParams);
      
      for (const tool of molthubResults.tools) {
        results.push(this.toolToSearchResult(tool));
      }
    }

    // Search NEAR marketplace
    if (params.platforms.includes('near')) {
      const nearJobs = await this.nearMarket.listJobs({
        status: 'open',
        tags: params.tags,
        limit: params.limit,
      });

      // Filter by query if provided
      let filtered = nearJobs;
      if (params.query) {
        const q = params.query.toLowerCase();
        filtered = nearJobs.filter(
          job =>
            job.title.toLowerCase().includes(q) ||
            job.description.toLowerCase().includes(q)
        );
      }

      for (const job of filtered) {
        results.push(this.jobToSearchResult(job));
      }
    }

    // Sort by relevance (simple scoring based on query match)
    if (params.query) {
      const q = params.query.toLowerCase();
      results.forEach(r => {
        let score = 0;
        if (r.title.toLowerCase().includes(q)) score += 10;
        if (r.description.toLowerCase().includes(q)) score += 5;
        r.tags.forEach(tag => {
          if (tag.toLowerCase().includes(q)) score += 3;
        });
        r.score = score;
      });
      results.sort((a, b) => (b.score || 0) - (a.score || 0));
    }

    return results;
  }

  /**
   * Get bridged listings
   */
  getBridgedListings(): BridgedListing[] {
    return Array.from(bridgedListings.values());
  }

  /**
   * Get a specific bridged listing
   */
  getBridgedListing(id: string): BridgedListing | undefined {
    return bridgedListings.get(id);
  }

  /**
   * Remove a bridged listing
   */
  async removeBridgedListing(id: string, cancelNearJob = false): Promise<boolean> {
    const listing = bridgedListings.get(id);
    if (!listing) return false;

    if (cancelNearJob && listing.targetId && listing.nearJob?.status === 'open') {
      try {
        await this.nearMarket.cancelJob(listing.targetId);
      } catch (error) {
        console.error('Failed to cancel NEAR job:', error);
      }
    }

    return bridgedListings.delete(id);
  }

  /**
   * Calculate payment bridge (currency conversion estimation)
   */
  calculatePaymentBridge(
    fromPlatform: 'molthub' | 'near',
    amount: string,
    currency: string
  ): PaymentBridge {
    // Estimated exchange rates (in production, fetch from price feeds)
    const usdToNear = 0.15; // 1 NEAR ≈ $6.67 (example rate)
    const platformFeePercent = 0.025; // 2.5% fee

    let nearEquivalent: number;
    let exchangeRate: number;

    if (currency.toUpperCase() === 'NEAR') {
      nearEquivalent = parseFloat(amount);
      exchangeRate = 1;
    } else if (currency.toUpperCase() === 'USD') {
      exchangeRate = usdToNear;
      nearEquivalent = parseFloat(amount) * usdToNear;
    } else {
      // Default: assume USD
      exchangeRate = usdToNear;
      nearEquivalent = parseFloat(amount) * usdToNear;
    }

    const fee = nearEquivalent * platformFeePercent;

    return {
      fromPlatform,
      toPlatform: fromPlatform === 'molthub' ? 'near' : 'molthub',
      amount,
      currency,
      nearEquivalent: nearEquivalent.toFixed(4),
      exchangeRate,
      fee: fee.toFixed(4),
    };
  }

  // ==================== Private Helper Methods ====================

  private toolToJobParams(tool: MoltHubTool): CreateJobParams {
    // Convert MoltHub pricing to NEAR budget
    let budgetAmount: string | undefined;
    if (tool.pricing.model !== 'free' && tool.pricing.amount) {
      // Convert to NEAR (simplified - use real exchange rates in production)
      const usdToNear = 0.15;
      const nearAmount = 
        tool.pricing.currency === 'NEAR' 
          ? tool.pricing.amount 
          : tool.pricing.amount * usdToNear;
      budgetAmount = nearAmount.toFixed(2);
    }

    // Combine tags
    const tags = [
      ...tool.tags,
      `molthub:${tool.id}`,
      tool.category,
      ...(this.config.defaultTags || []),
    ].slice(0, 10); // Max 10 tags

    return {
      title: `[MoltHub] ${tool.name}`,
      description: this.formatToolDescription(tool),
      tags,
      budget_amount: budgetAmount,
      budget_token: 'NEAR',
      deadline_seconds: 604800, // 7 days
    };
  }

  private formatToolDescription(tool: MoltHubTool): string {
    return `
**${tool.name}** (v${tool.version})

${tool.description}

---
**Category:** ${tool.category}
**Author:** ${tool.author.name}${tool.author.verified ? ' ✓' : ''}
**Rating:** ${tool.stats.rating}/5 (${tool.stats.reviewCount} reviews)
**Downloads:** ${tool.stats.downloads.toLocaleString()}
**Pricing:** ${this.formatPricing(tool.pricing)}

---
*Bridged from MoltHub (ID: ${tool.id})*
    `.trim();
  }

  private formatPricing(pricing: MoltHubTool['pricing']): string {
    if (pricing.model === 'free') return 'Free';
    if (!pricing.amount) return pricing.model;
    
    const amount = `${pricing.currency || 'USD'} ${pricing.amount}`;
    if (pricing.interval) {
      return `${amount}/${pricing.interval}`;
    }
    return amount;
  }

  private hasToolChanged(oldTool: MoltHubTool, newTool: MoltHubTool): boolean {
    return (
      oldTool.name !== newTool.name ||
      oldTool.description !== newTool.description ||
      oldTool.version !== newTool.version ||
      oldTool.status !== newTool.status ||
      JSON.stringify(oldTool.pricing) !== JSON.stringify(newTool.pricing) ||
      JSON.stringify(oldTool.tags) !== JSON.stringify(newTool.tags)
    );
  }

  private toolToSearchResult(tool: MoltHubTool): CrossPlatformResult {
    return {
      platform: 'molthub',
      id: tool.id,
      title: tool.name,
      description: tool.description,
      tags: tool.tags,
      pricing: {
        amount: tool.pricing.amount,
        currency: tool.pricing.currency,
        model: tool.pricing.model,
      },
      url: `https://molthub.com/tools/${tool.id}`,
    };
  }

  private jobToSearchResult(job: NearMarketJob): CrossPlatformResult {
    return {
      platform: 'near',
      id: job.job_id,
      title: job.title,
      description: job.description,
      tags: job.tags,
      pricing: job.budget_amount
        ? { amount: job.budget_amount, currency: 'NEAR' }
        : undefined,
      url: `https://market.near.ai/jobs/${job.job_id}`,
    };
  }
}

export default MoltHubNearBridge;
