#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import { ActivepiecesClient } from './api-client.js';

const API_KEY = process.env.ACTIVEPIECES_API_KEY;
const BASE_URL = process.env.ACTIVEPIECES_BASE_URL || 'http://localhost:3000';

if (!API_KEY) {
  console.error('ACTIVEPIECES_API_KEY environment variable is required');
  process.exit(1);
}

const client = new ActivepiecesClient(API_KEY, BASE_URL);

const server = new Server(
  {
    name: 'activepieces-interact-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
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
        description: 'Create a new flow in a project',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: { type: 'string', description: 'The project ID' },
            displayName: { type: 'string', description: 'The name of the flow' },
            folderId: { type: 'string', description: 'Optional folder ID to place the flow in' },
          },
          required: ['projectId', 'displayName'],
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
      case 'list_folders': {
        const result = await client.listFolders(args?.projectId as string, args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(result) }],
        };
      }
      case 'create_folder': {
        const result = await client.createFolder(args?.projectId as string, args?.displayName as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(result) }],
        };
      }
      case 'list_flows': {
        const result = await client.listFlows(args?.projectId as string, args?.folderId as string, args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(result) }],
        };
      }
      case 'create_flow': {
        const result = await client.createFlow(args?.projectId as string, args?.displayName as string, args?.folderId as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(result) }],
        };
      }
      case 'list_flow_runs': {
        const result = await client.listFlowRuns(args?.projectId as string, args?.flowId as string, args?.status as string[], args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(result) }],
        };
      }
      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
    }
  } catch (error: any) {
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
