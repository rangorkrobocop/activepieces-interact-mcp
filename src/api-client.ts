import axios, { AxiosInstance } from 'axios';

export class ActivepiecesClient {
  private client: AxiosInstance;

  constructor(apiKey: string, baseUrl: string = 'http://localhost:3000') {
    this.client = axios.create({
      baseURL: baseUrl,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });
  }

  // Projects
  async listProjects() {
    const response = await this.client.get('/v1/projects');
    return response.data;
  }

  async createProject(displayName: string) {
    const response = await this.client.post('/v1/projects', {
      displayName,
    });
    return response.data;
  }

  // Folders
  async listFolders(projectId: string, limit?: number, cursor?: string) {
    const response = await this.client.get('/v1/folders', {
      params: { projectId, limit, cursor },
    });
    return response.data;
  }

  async createFolder(projectId: string, displayName: string) {
    const response = await this.client.post('/v1/folders', {
      projectId,
      displayName,
    });
    return response.data;
  }

  async getFolder(id: string) {
    const response = await this.client.get(`/v1/folders/${id}`);
    return response.data;
  }

  // Flows
  async listFlows(projectId: string, folderId?: string, limit?: number, cursor?: string) {
    const response = await this.client.get('/v1/flows', {
      params: { projectId, folderId, limit, cursor },
    });
    return response.data;
  }

  async createFlow(projectId: string, displayName: string, folderId?: string, trigger?: any) {
    const response = await this.client.post('/v1/flows', {
      projectId,
      displayName,
      folderId,
    });
    const flow = response.data;
    if (trigger) {
      const updateResponse = await this.client.post(`/v1/flows/${flow.id}`, {
        type: 'IMPORT_FLOW',
        request: {
          displayName,
          trigger,
          schemaVersion: '16',
        }
      });
      return updateResponse.data;
    }
    return flow;
  }

  async applyOperation(flowId: string, operation: any) {
    const response = await this.client.post(`/v1/flows/${flowId}`, operation);
    return response.data;
  }

  async getFlow(id: string) {
    const response = await this.client.get(`/v1/flows/${id}`);
    return response.data;
  }

  // Flow Runs
  async listFlowRuns(projectId: string, flowId?: string, status?: string[], limit?: number) {
    const response = await this.client.get('/v1/flow-runs', {
      params: { projectId, flowId, status, limit },
    });
    return response.data;
  }

  async getFlowRun(id: string) {
    const response = await this.client.get(`/v1/flow-runs/${id}`);
    return response.data;
  }

  // Pieces
  async listPieces(searchQuery?: string, categories?: string[]) {
    const response = await this.client.get('/v1/pieces', {
      params: { searchQuery, categories },
    });
    return response.data;
  }

  async getPieceMetadata(name: string, version?: string) {
    const response = await this.client.get(`/v1/pieces/${encodeURIComponent(name)}`, {
      params: { version },
    });
    return response.data;
  }
}
