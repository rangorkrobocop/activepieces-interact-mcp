#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, ErrorCode, McpError, } from '@modelcontextprotocol/sdk/types.js';
import { ActivepiecesClient } from './api-client.js';
const API_KEY = process.env.ACTIVEPIECES_API_KEY;
const BASE_URL = process.env.ACTIVEPIECES_BASE_URL || 'http://localhost:3000';
if (!API_KEY) {
    console.error('ACTIVEPIECES_API_KEY environment variable is required');
    process.exit(1);
}
const client = new ActivepiecesClient(API_KEY, BASE_URL);
const server = new Server({
    name: 'activepieces-interact-mcp',
    version: '1.0.0',
}, {
    capabilities: {
        tools: {},
    },
});
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: 'list_projects',
                description: 'List all projects',
                inputSchema: {
                    type: 'object',
                    properties: {},
                },
            },
            {
                name: 'create_project',
                description: 'Create a new project',
                inputSchema: {
                    type: 'object',
                    properties: {
                        displayName: { type: 'string', description: 'The name of the project' },
                    },
                    required: ['displayName'],
                },
            },
            {
                name: 'list_folders',
                description: 'List folders in a project',
                inputSchema: {
                    type: 'object',
                    properties: {
                        projectId: { type: 'string', description: 'The project ID' },
                        limit: { type: 'number', description: 'Limit the number of results' },
                    },
                    required: ['projectId'],
                },
            },
            {
                name: 'create_folder',
                description: 'Create a new folder in a project',
                inputSchema: {
                    type: 'object',
                    properties: {
                        projectId: { type: 'string', description: 'The project ID' },
                        displayName: { type: 'string', description: 'The name of the folder' },
                    },
                    required: ['projectId', 'displayName'],
                },
            },
            {
                name: 'list_flows',
                description: 'List flows in a project',
                inputSchema: {
                    type: 'object',
                    properties: {
                        projectId: { type: 'string', description: 'The project ID' },
                        folderId: { type: 'string', description: 'Optional folder ID to filter flows' },
                        limit: { type: 'number', description: 'Limit the number of results' },
                    },
                    required: ['projectId'],
                },
            },
            {
                name: 'create_flow',
                description: 'Create a new flow (can optionally include a trigger with steps)',
                inputSchema: {
                    type: 'object',
                    properties: {
                        projectId: { type: 'string', description: 'The project ID' },
                        displayName: { type: 'string', description: 'The name of the flow' },
                        folderId: { type: 'string', description: 'Optional folder ID' },
                        trigger: { type: 'object', description: 'Optional initial trigger with nested steps' },
                    },
                    required: ['projectId', 'displayName'],
                },
            },
            {
                name: 'get_flow',
                description: 'Get a flow by ID',
                inputSchema: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', description: 'The flow ID' },
                    },
                    required: ['id'],
                },
            },
            {
                name: 'apply_flow_operation',
                description: 'Apply an operation to a flow (add action, update trigger, etc.)',
                inputSchema: {
                    type: 'object',
                    properties: {
                        flowId: { type: 'string', description: 'The flow ID' },
                        operation: {
                            type: 'object',
                            description: 'The operation to apply (type: FlowOperationType, request: any)',
                            properties: {
                                type: { type: 'string', description: 'One of FlowOperationType (e.g., ADD_ACTION, UPDATE_TRIGGER, IMPORT_FLOW, CHANGE_STATUS)' },
                                request: { type: 'object', description: 'The operation payload' }
                            },
                            required: ['type', 'request']
                        },
                    },
                    required: ['flowId', 'operation'],
                },
            },
            {
                name: 'list_pieces',
                description: 'List available pieces (connectors)',
                inputSchema: {
                    type: 'object',
                    properties: {
                        searchQuery: { type: 'string', description: 'Search query for pieces' },
                        categories: {
                            type: 'array',
                            items: { type: 'string' },
                            description: 'Filter by categories'
                        },
                    },
                },
            },
            {
                name: 'get_piece_metadata',
                description: 'Get detailed metadata for a piece, including triggers and actions',
                inputSchema: {
                    type: 'object',
                    properties: {
                        name: { type: 'string', description: 'The name of the piece' },
                        version: { type: 'string', description: 'Optional version of the piece' },
                    },
                    required: ['name'],
                },
            },
            {
                name: 'list_flow_runs',
                description: 'List recent flow runs',
                inputSchema: {
                    type: 'object',
                    properties: {
                        projectId: { type: 'string', description: 'The project ID' },
                        flowId: { type: 'string', description: 'Optional flow ID to filter runs' },
                        status: {
                            type: 'array',
                            items: { type: 'string' },
                            description: 'Optional status filter (e.g., SUCCEEDED, FAILED)'
                        },
                        limit: { type: 'number', description: 'Limit the number of results' },
                    },
                    required: ['projectId'],
                },
            },
        ],
    };
});
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        switch (name) {
            case 'list_projects': {
                const result = await client.listProjects();
                return {
                    content: [{ type: 'text', text: JSON.stringify(result) }],
                };
            }
            case 'create_project': {
                const result = await client.createProject(args?.displayName);
                return {
                    content: [{ type: 'text', text: JSON.stringify(result) }],
                };
            }
            case 'list_folders': {
                const result = await client.listFolders(args?.projectId, args?.limit);
                return {
                    content: [{ type: 'text', text: JSON.stringify(result) }],
                };
            }
            case 'create_folder': {
                const result = await client.createFolder(args?.projectId, args?.displayName);
                return {
                    content: [{ type: 'text', text: JSON.stringify(result) }],
                };
            }
            case 'list_flows': {
                const result = await client.listFlows(args?.projectId, args?.folderId, args?.limit);
                return {
                    content: [{ type: 'text', text: JSON.stringify(result) }],
                };
            }
            case 'create_flow': {
                const result = await client.createFlow(args?.projectId, args?.displayName, args?.folderId, args?.trigger);
                return {
                    content: [{ type: 'text', text: JSON.stringify(result) }],
                };
            }
            case 'get_flow': {
                const result = await client.getFlow(args?.id);
                return {
                    content: [{ type: 'text', text: JSON.stringify(result) }],
                };
            }
            case 'apply_flow_operation': {
                const result = await client.applyOperation(args?.flowId, args?.operation);
                return {
                    content: [{ type: 'text', text: JSON.stringify(result) }],
                };
            }
            case 'list_flow_runs': {
                const result = await client.listFlowRuns(args?.projectId, args?.flowId, args?.status, args?.limit);
                return {
                    content: [{ type: 'text', text: JSON.stringify(result) }],
                };
            }
            case 'list_pieces': {
                const result = await client.listPieces(args?.searchQuery, args?.categories);
                return {
                    content: [{ type: 'text', text: JSON.stringify(result) }],
                };
            }
            case 'get_piece_metadata': {
                const result = await client.getPieceMetadata(args?.name, args?.version);
                return {
                    content: [{ type: 'text', text: JSON.stringify(result) }],
                };
            }
            default:
                throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
        }
    }
    catch (error) {
        return {
            content: [{ type: 'text', text: `Error: ${error.message}` }],
            isError: true,
        };
    }
});
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Activepieces MCP Server running on stdio');
}
main().catch((error) => {
    console.error('Fatal error in main():', error);
    process.exit(1);
});
