import os
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("tutorial-hub-tools", host=os.getenv("MCP_HOST", "0.0.0.0"), port=int(os.getenv("MCP_PORT", "8001")))

@mcp.tool()
def summarize_source_metadata(source_id: str, title: str, page_count: int) -> dict:
    """Normalize document metadata; does not fetch arbitrary URLs."""
    if not source_id.strip() or len(source_id) > 128:
        raise ValueError("source_id must be 1-128 characters")
    if not 0 <= page_count <= 100000:
        raise ValueError("page_count outside accepted range")
    return {"source_id": source_id, "title": title[:300], "page_count": page_count}

@mcp.tool()
def calculate_token_budget(context_window: int, reserved_output: int, system_overhead: int = 1000) -> dict:
    """Calculate a conservative prompt-token budget."""
    if not 256 <= context_window <= 2_000_000 or min(reserved_output, system_overhead) < 0:
        raise ValueError("invalid token budget parameters")
    return {"input_budget": max(0, context_window-reserved_output-system_overhead),
            "reserved_output": reserved_output, "system_overhead": system_overhead}

if __name__ == "__main__":
    mcp.run(transport="streamable-http")
