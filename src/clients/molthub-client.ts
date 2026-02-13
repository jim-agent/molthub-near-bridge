/**
 * MoltHub API Client
 * 
 * This client is designed to integrate with MoltHub's API.
 * Currently implements a mock layer since MoltHub doesn't have a public API yet.
 * When MoltHub publishes their API, update the fetch methods accordingly.
 */

import type {
  MoltHubTool,
  MoltHubSearchParams,
  MoltHubSearchResult,
  MoltHubCategory,
  MoltHubApiConfig,
} from '../types/molthub.js';

// Mock data for demonstration - replace with real API calls when available
const MOCK_TOOLS: MoltHubTool[] = [
  {
    id: 'molt-001',
    name: 'Code Analyzer Pro',
    description: 'Advanced static code analysis tool with security vulnerability detection',
    category: 'development',
    tags: ['code-analysis', 'security', 'static-analysis'],
    pricing: { model: 'usage-based', amount: 0.01, currency: 'USD', interval: 'per-call' },
    author: { id: 'auth-001', name: 'DevTools Inc', verified: true },
    stats: { downloads: 15000, rating: 4.8, reviewCount: 342, activeUsers: 2100 },
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-12-01T14:30:00Z',
    status: 'active',
    version: '2.1.0',
  },
  {
    id: 'molt-002',
    name: 'API Gateway Manager',
    description: 'Manage and monitor your API endpoints with real-time analytics',
    category: 'infrastructure',
    tags: ['api', 'monitoring', 'gateway'],
    pricing: { model: 'subscription', amount: 29.99, currency: 'USD', interval: 'monthly' },
    author: { id: 'auth-002', name: 'CloudOps', verified: true },
    stats: { downloads: 8500, rating: 4.6, reviewCount: 189, activeUsers: 950 },
    createdAt: '2024-03-20T08:00:00Z',
    updatedAt: '2024-11-15T11:00:00Z',
    status: 'active',
    version: '1.5.0',
  },
  {
    id: 'molt-003',
    name: 'Data Pipeline Builder',
    description: 'Visual data pipeline construction with 50+ connectors',
    category: 'data',
    tags: ['etl', 'data-pipeline', 'integration'],
    pricing: { model: 'free' },
    author: { id: 'auth-003', name: 'DataFlow Labs', verified: true },
    stats: { downloads: 22000, rating: 4.9, reviewCount: 567, activeUsers: 4200 },
    createdAt: '2023-11-01T12:00:00Z',
    updatedAt: '2024-12-10T09:00:00Z',
    status: 'active',
    version: '3.0.0',
  },
];

const MOCK_CATEGORIES: MoltHubCategory[] = [
  { id: 'development', name: 'Development', description: 'Developer tools and utilities', toolCount: 150 },
  { id: 'infrastructure', name: 'Infrastructure', description: 'Cloud and infrastructure tools', toolCount: 85 },
  { id: 'data', name: 'Data', description: 'Data processing and analytics', toolCount: 120 },
  { id: 'security', name: 'Security', description: 'Security and compliance tools', toolCount: 45 },
  { id: 'ai-ml', name: 'AI/ML', description: 'Machine learning and AI tools', toolCount: 95 },
];

export class MoltHubClient {
  private config: MoltHubApiConfig;
  private useMock: boolean;

  constructor(config: MoltHubApiConfig) {
    this.config = {
      baseUrl: config.baseUrl || 'https://molthub.com/api',
      apiKey: config.apiKey,
      timeout: config.timeout || 30000,
    };
    // Use mock data until MoltHub provides an API
    this.useMock = true;
  }

  /**
   * Set whether to use mock data (for testing/development)
   */
  setMockMode(useMock: boolean): void {
    this.useMock = useMock;
  }

  /**
   * Get a tool by ID
   */
  async getTool(id: string): Promise<MoltHubTool | null> {
    if (this.useMock) {
      return MOCK_TOOLS.find(t => t.id === id) || null;
    }

    try {
      const response = await fetch(`${this.config.baseUrl}/tools/${id}`, {
        headers: this.getHeaders(),
        signal: AbortSignal.timeout(this.config.timeout!),
      });

      if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`MoltHub API error: ${response.status}`);
      }

      return await response.json() as MoltHubTool;
    } catch (error) {
      console.error('MoltHub getTool error:', error);
      throw error;
    }
  }

  /**
   * Search for tools
   */
  async searchTools(params: MoltHubSearchParams): Promise<MoltHubSearchResult> {
    if (this.useMock) {
      return this.mockSearch(params);
    }

    try {
      const queryParams = new URLSearchParams();
      if (params.query) queryParams.set('q', params.query);
      if (params.category) queryParams.set('category', params.category);
      if (params.tags?.length) queryParams.set('tags', params.tags.join(','));
      if (params.priceModel) queryParams.set('price_model', params.priceModel);
      if (params.sortBy) queryParams.set('sort', params.sortBy);
      if (params.limit) queryParams.set('limit', String(params.limit));
      if (params.offset) queryParams.set('offset', String(params.offset));

      const response = await fetch(
        `${this.config.baseUrl}/tools/search?${queryParams}`,
        {
          headers: this.getHeaders(),
          signal: AbortSignal.timeout(this.config.timeout!),
        }
      );

      if (!response.ok) {
        throw new Error(`MoltHub API error: ${response.status}`);
      }

      return await response.json() as MoltHubSearchResult;
    } catch (error) {
      console.error('MoltHub searchTools error:', error);
      throw error;
    }
  }

  /**
   * List all tools (paginated)
   */
  async listTools(limit = 20, offset = 0): Promise<MoltHubSearchResult> {
    return this.searchTools({ limit, offset });
  }

  /**
   * Get all categories
   */
  async getCategories(): Promise<MoltHubCategory[]> {
    if (this.useMock) {
      return MOCK_CATEGORIES;
    }

    try {
      const response = await fetch(`${this.config.baseUrl}/categories`, {
        headers: this.getHeaders(),
        signal: AbortSignal.timeout(this.config.timeout!),
      });

      if (!response.ok) {
        throw new Error(`MoltHub API error: ${response.status}`);
      }

      return await response.json() as MoltHubCategory[];
    } catch (error) {
      console.error('MoltHub getCategories error:', error);
      throw error;
    }
  }

  /**
   * Get tools by category
   */
  async getToolsByCategory(category: string): Promise<MoltHubSearchResult> {
    return this.searchTools({ category });
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (this.config.apiKey) {
      headers['Authorization'] = `Bearer ${this.config.apiKey}`;
    }

    return headers;
  }

  private mockSearch(params: MoltHubSearchParams): MoltHubSearchResult {
    let filtered = [...MOCK_TOOLS];

    // Filter by query
    if (params.query) {
      const q = params.query.toLowerCase();
      filtered = filtered.filter(t => 
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }

    // Filter by category
    if (params.category) {
      filtered = filtered.filter(t => t.category === params.category);
    }

    // Filter by tags
    if (params.tags?.length) {
      filtered = filtered.filter(t => 
        params.tags!.some(tag => t.tags.includes(tag))
      );
    }

    // Filter by pricing model
    if (params.priceModel) {
      filtered = filtered.filter(t => t.pricing.model === params.priceModel);
    }

    // Sort
    if (params.sortBy === 'rating') {
      filtered.sort((a, b) => b.stats.rating - a.stats.rating);
    } else if (params.sortBy === 'downloads') {
      filtered.sort((a, b) => b.stats.downloads - a.stats.downloads);
    } else if (params.sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    // Paginate
    const offset = params.offset || 0;
    const limit = params.limit || 20;
    const paginated = filtered.slice(offset, offset + limit);

    return {
      tools: paginated,
      total: filtered.length,
      hasMore: offset + limit < filtered.length,
    };
  }
}

export default MoltHubClient;
