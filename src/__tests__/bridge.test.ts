import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MoltHubNearBridge } from '../bridge/molthub-near-bridge.js';
import { MoltHubClient } from '../clients/molthub-client.js';

// Mock fetch for NEAR API calls
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('MoltHubNearBridge', () => {
  let bridge: MoltHubNearBridge;

  beforeEach(() => {
    vi.clearAllMocks();
    
    bridge = new MoltHubNearBridge({
      molthub: { baseUrl: 'https://molthub.com/api' },
      nearMarket: { 
        baseUrl: 'https://market.near.ai',
        apiKey: 'test-api-key',
      },
    });
  });

  describe('listToolOnNear', () => {
    it('should list a MoltHub tool on NEAR marketplace', async () => {
      // Mock successful NEAR job creation
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          job_id: 'near-job-123',
          title: '[MoltHub] Code Analyzer Pro',
          status: 'open',
        }),
      });

      const result = await bridge.listToolOnNear('molt-001');

      expect(result.success).toBe(true);
      expect(result.sourceId).toBe('molt-001');
      expect(result.targetId).toBe('near-job-123');
    });

    it('should return error for non-existent tool', async () => {
      const result = await bridge.listToolOnNear('non-existent');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Tool not found on MoltHub');
    });
  });

  describe('search', () => {
    it('should search MoltHub tools', async () => {
      const results = await bridge.search({
        query: 'code',
        platforms: ['molthub'],
      });

      expect(results.length).toBeGreaterThan(0);
      expect(results[0].platform).toBe('molthub');
      expect(results[0].title.toLowerCase()).toContain('code');
    });

    it('should search NEAR jobs', async () => {
      // Mock NEAR job list
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ([
          {
            job_id: 'near-123',
            title: 'Code Review Task',
            description: 'Need code review',
            tags: ['code', 'review'],
            status: 'open',
          },
        ]),
      });

      const results = await bridge.search({
        query: 'code',
        platforms: ['near'],
      });

      expect(results.length).toBeGreaterThan(0);
      expect(results[0].platform).toBe('near');
    });

    it('should search both platforms', async () => {
      // Mock NEAR job list
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ([]),
      });

      const results = await bridge.search({
        query: 'data',
        platforms: ['molthub', 'near'],
      });

      // Should have MoltHub results (from mock data)
      const molthubResults = results.filter(r => r.platform === 'molthub');
      expect(molthubResults.length).toBeGreaterThan(0);
    });
  });

  describe('payment bridging', () => {
    it('should calculate USD to NEAR conversion', () => {
      const payment = bridge.calculatePaymentBridge('molthub', '29.99', 'USD');

      expect(payment.fromPlatform).toBe('molthub');
      expect(payment.toPlatform).toBe('near');
      expect(payment.amount).toBe('29.99');
      expect(payment.currency).toBe('USD');
      expect(parseFloat(payment.nearEquivalent)).toBeGreaterThan(0);
    });

    it('should handle NEAR to NEAR (no conversion)', () => {
      const payment = bridge.calculatePaymentBridge('near', '5.0', 'NEAR');

      expect(payment.nearEquivalent).toBe('5.0000');
      expect(payment.exchangeRate).toBe(1);
    });
  });

  describe('bridged listings management', () => {
    it('should track bridged listings', async () => {
      const initialCount = bridge.getBridgedListings().length;
      
      // Mock successful job creation
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          job_id: 'near-job-456',
          title: '[MoltHub] Data Pipeline Builder',
          status: 'open',
        }),
      });

      await bridge.listToolOnNear('molt-003');

      const listings = bridge.getBridgedListings();
      expect(listings.length).toBe(initialCount + 1);
      
      // Find the listing we just added
      const newListing = listings.find(l => l.sourceId === 'molt-003');
      expect(newListing).toBeDefined();
    });
  });
});

describe('MoltHubClient', () => {
  let client: MoltHubClient;

  beforeEach(() => {
    client = new MoltHubClient({ baseUrl: 'https://molthub.com/api' });
  });

  describe('mock mode', () => {
    it('should return mock tools', async () => {
      const tool = await client.getTool('molt-001');

      expect(tool).not.toBeNull();
      expect(tool?.name).toBe('Code Analyzer Pro');
    });

    it('should search mock tools', async () => {
      const results = await client.searchTools({ query: 'data' });

      expect(results.tools.length).toBeGreaterThan(0);
      expect(results.tools[0].name.toLowerCase()).toContain('data');
    });

    it('should return mock categories', async () => {
      const categories = await client.getCategories();

      expect(categories.length).toBeGreaterThan(0);
      expect(categories.map(c => c.id)).toContain('development');
    });
  });
});
