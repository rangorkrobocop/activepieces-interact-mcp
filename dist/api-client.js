import axios from 'axios';
export class ActivepiecesClient {
    client;
    constructor(apiKey, baseUrl = 'http://localhost:3000') {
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
    async createProject(displayName) {
        const response = await this.client.post('/v1/projects', {
            displayName,
        });
        return response.data;
    }
    // Folders
    async listFolders(projectId, limit, cursor) {
        const response = await this.client.get('/v1/folders', {
            params: { projectId, limit, cursor },
        });
        return response.data;
    }
    async createFolder(projectId, displayName) {
        const response = await this.client.post('/v1/folders', {
            projectId,
            displayName,
        });
        return response.data;
    }
    async getFolder(id) {
        const response = await this.client.get(`/v1/folders/${id}`);
        return response.data;
    }
    // Flows
    async listFlows(projectId, folderId, limit, cursor) {
        const response = await this.client.get('/v1/flows', {
            params: { projectId, folderId, limit, cursor },
        });
        return response.data;
    }
    async createFlow(projectId, displayName, folderId, trigger) {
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
    async applyOperation(flowId, operation) {
        const response = await this.client.post(`/v1/flows/${flowId}`, operation);
        return response.data;
    }
    async getFlow(id) {
        const response = await this.client.get(`/v1/flows/${id}`);
        return response.data;
    }
    // Flow Runs
    async listFlowRuns(projectId, flowId, status, limit) {
        const response = await this.client.get('/v1/flow-runs', {
            params: { projectId, flowId, status, limit },
        });
        return response.data;
    }
    async getFlowRun(id) {
        const response = await this.client.get(`/v1/flow-runs/${id}`);
        return response.data;
    }
    // Pieces
    async listPieces(searchQuery, categories) {
        const response = await this.client.get('/v1/pieces', {
            params: { searchQuery, categories },
        });
        return response.data;
    }
    async getPieceMetadata(name, version) {
        const response = await this.client.get(`/v1/pieces/${encodeURIComponent(name)}`, {
            params: { version },
        });
        return response.data;
    }
}
