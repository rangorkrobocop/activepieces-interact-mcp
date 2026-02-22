ACTIVEPIECES_API_KEY := env_var_or_default("ACTIVEPIECES_API_KEY", "sk-1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef")
ACTIVEPIECES_BASE_URL := env_var_or_default("ACTIVEPIECES_BASE_URL", "http://host.docker.internal:8080/api")
IMAGE_URL := "ghcr.io/rangorkrobocop/activepieces-interact-mcp:latest"
SERVER_NAME := "activepieces_mcp"
CATALOG_NAME := "activepieces-catalog"

# Build the TypeScript project
release:
	npm run build

# Test with MCP inspector
mcp-test: release
	npx @modelcontextprotocol/inspector -e ACTIVEPIECES_API_KEY={{ ACTIVEPIECES_API_KEY }} -e ACTIVEPIECES_BASE_URL={{ ACTIVEPIECES_BASE_URL }} node dist/index.js

# Build the docker container
docker-build:
	docker build -t {{ IMAGE_URL }} .

# Push the docker container to ghcr
docker-push: docker-build
	docker push {{ IMAGE_URL }}

# Test the docker container with standard MCP inspector
docker-test: docker-build
	npx @modelcontextprotocol/inspector -e ACTIVEPIECES_API_KEY={{ ACTIVEPIECES_API_KEY }} -e ACTIVEPIECES_BASE_URL={{ ACTIVEPIECES_BASE_URL }} docker run -i --rm -e ACTIVEPIECES_API_KEY={{ ACTIVEPIECES_API_KEY }} -e ACTIVEPIECES_BASE_URL={{ ACTIVEPIECES_BASE_URL }} {{ IMAGE_URL }}

# --- Docker MCP Catalog ---

# Initialize a private MCP catalog (run once)
mcp-init-catalog:
	-docker mcp catalog create {{ CATALOG_NAME }}
	docker mcp catalog add {{ CATALOG_NAME }} {{ SERVER_NAME }} activepieces-mcp.yaml --force

# Enable the custom server
mcp-enable-server:
	-docker mcp server enable {{ SERVER_NAME }}

# Force refresh server metadata
mcp-refresh-server:
	-docker mcp server disable {{ SERVER_NAME }}
	docker mcp server enable {{ SERVER_NAME }}

# Inspect the server configuration
mcp-inspect:
	docker mcp catalog show {{ CATALOG_NAME }} --format yaml | grep -A 4 "{{ SERVER_NAME }}:"
