import { seedData } from '@/lib/data/seedData';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: any;
  error?: string;
}

class SeedDataService {
  private async makeRequest(endpoint: string, data: any): Promise<ApiResponse> {
    try {
      const response = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error pushing to ${endpoint}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  async pushUsers() {
    return this.makeRequest('/api/users/bulk', { users: seedData.users });
  }

  async pushOutlets() {
    return this.makeRequest('/api/outlets/bulk', { outlets: seedData.outlets });
  }

  async pushSurveys() {
    return this.makeRequest('/api/surveys/bulk', { surveys: seedData.surveys });
  }

  async pushEvents() {
    return this.makeRequest('/api/events/bulk', { events: seedData.events });
  }

  async pushNewsletters() {
    return this.makeRequest('/api/newsletters/bulk', { newsletters: seedData.newsletters });
  }

  async pushContent() {
    return this.makeRequest('/api/content/bulk', { content: seedData.content });
  }

  async pushProducts() {
    return this.makeRequest('/api/products/bulk', { products: seedData.products });
  }

  async pushAllData() {
    const results = {
      users: await this.pushUsers(),
      outlets: await this.pushOutlets(),
      surveys: await this.pushSurveys(),
      events: await this.pushEvents(),
      newsletters: await this.pushNewsletters(),
      content: await this.pushContent(),
      products: await this.pushProducts(),
    };

    const successCount = Object.values(results).filter(r => r.success).length;
    const totalCount = Object.keys(results).length;

    return {
      success: successCount === totalCount,
      results,
      summary: {
        total: totalCount,
        successful: successCount,
        failed: totalCount - successCount
      }
    };
  }

  async checkBackendHealth() {
    try {
      const response = await fetch(`${BACKEND_URL}/health`);
      return {
        success: response.ok,
        status: response.status,
        message: response.ok ? 'Backend is healthy' : 'Backend is not responding'
      };
    } catch (error) {
      return {
        success: false,
        status: 0,
        message: 'Cannot connect to backend'
      };
    }
  }
}

export const seedDataService = new SeedDataService();
