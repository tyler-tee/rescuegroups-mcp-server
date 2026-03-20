# RescueGroups MCP Server

A [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server for the [RescueGroups.org](https://www.rescuegroups.org/) public API, hosted on Cloudflare Workers. Enables AI assistants to search for adoptable animals, find rescue organizations, and browse breed/species reference data.

## Tools

| Tool | Description |
|------|-------------|
| `search_animals` | Search for adoptable animals by location, breed, species, size, age, compatibility, and more |
| `search_organizations` | Find rescue organizations by name, location, or state |
| `get_org_animals` | List animals from a specific rescue organization |
| `list_breeds` | Browse or search animal breeds, optionally filtered by species |
| `list_species` | List all animal species (Dog, Cat, Bird, etc.) with their IDs |
| `list_colors_and_patterns` | List animal colors or patterns, optionally filtered by species |
| `list_statuses` | List animal status values (Available, Adopted, etc.) |

## Connect

### Claude Desktop

Add to your Claude Desktop config (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "rescuegroups": {
      "command": "npx",
      "args": [
        "mcp-remote",
        "https://rescuegroups-mcp-server.ttalaga.workers.dev/mcp"
      ]
    }
  }
}
```

### Cursor / Other MCP Clients

Use the SSE endpoint:

```
https://rescuegroups-mcp-server.ttalaga.workers.dev/mcp
```

## Development

```bash
npm install
npm run dev
```

The dev server starts at `http://localhost:8787/mcp`.

## Deploy

```bash
# Set your RescueGroups API key (optional for public endpoints)
npx wrangler secret put RESCUEGROUPS_API_KEY

# Deploy to Cloudflare Workers
npm run deploy
```

## Tech Stack

- [Cloudflare Workers](https://workers.cloudflare.com/) with Durable Objects
- [Agents SDK](https://github.com/cloudflare/agents) (`McpAgent`)
- [Model Context Protocol SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [RescueGroups.org API v5](https://api.rescuegroups.org/v5/public/docs)
