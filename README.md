# Activepieces Interact MCP Server

A Model Context Protocol (MCP) server for interacting with the Activepieces API.

## Features

- **Manage Folders**: List and create folders in your projects.
- **Manage Flows**: List and create flows.
- **View Flow Runs**: List recent flow runs with status filters.

## Configuration

The server is configured via environment variables:

- `ACTIVEPIECES_API_KEY` (Required): Your Activepieces API key.
- `ACTIVEPIECES_BASE_URL` (Optional): The base URL of your Activepieces instance. Defaults to `http://host.docker.internal:8080/api` for Docker compatibility on Mac/Windows.

## Installation

```bash
npm install
npm run build
```

## Running the Server

```bash
export ACTIVEPIECES_API_KEY=your_api_key
export ACTIVEPIECES_BASE_URL=https://your-instance.activepieces.com
## Docker

You can also run the server using Docker:

```bash
docker build -t activepieces-interact-mcp .
docker run -i \
  -e ACTIVEPIECES_API_KEY=your_api_key \
  -e ACTIVEPIECES_BASE_URL=https://your-instance.activepieces.com \
  activepieces-interact-mcp
```

## Automation with Just

If you have `just` installed, you can use the provided `justfile`:

- `just release`: Build the TypeScript project.
- `just mcp-test ACTIVEPIECES_API_KEY=xxx`: Test with the MCP inspector.
- `just docker-build`: Build the Docker image (`ghcr.io/rangorkrobocop/activepieces-interact-mcp:latest`).
- `just docker-push`: Push the Docker image to GHCR.
- `just docker-test ACTIVEPIECES_API_KEY=xxx`: Test the Docker container with the MCP inspector.
- `just mcp-enable-server`: Enable the server in the Docker MCP catalog.
- `just mcp-refresh-server`: Refresh server metadata.
- `just mcp-init-catalog`: Initialize the private MCP catalog and add the server.
- `just mcp-inspect`: Inspect the server configuration in the catalog.

## Tools Exposed

- `list_folders`: List folders in a project.
- `create_folder`: Create a new folder.
- `list_flows`: List flows in a project.
- `create_flow`: Create a new flow (now supports an optional `trigger` parameter for steps).
- `get_flow`: Get a flow by ID.
- `apply_flow_operation`: Apply an operation (ADD_ACTION, UPDATE_TRIGGER, etc.) to a flow.
- `list_flow_runs`: List recent flow runs.
- `list_projects`: List all projects.
- `create_project`: Create a new project.
- `list_pieces`: List available pieces (connectors).
- `get_piece_metadata`: Get detailed metadata for a piece (triggers, actions, inputs).
