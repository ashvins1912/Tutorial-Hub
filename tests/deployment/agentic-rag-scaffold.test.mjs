import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../../infra/agentic-rag/', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

test('Agentic RAG scaffold includes all deployment layers', () => {
  for (const path of [
    'docker-compose.yml', '.env.example', 'agent_api/Dockerfile', 'agent_api/app.py', 'agent_api/ingest.py',
    'mcp_server/server.py', 'monitoring/prometheus.yml', 'monitoring/alerts.yml',
    'monitoring/grafana/dashboards/agentic-rag.json', 'k8s/10-vllm.yaml',
    'k8s/20-data-services.yaml', 'k8s/30-agent-api.yaml', 'k8s/40-mcp-server.yaml', 'k8s/50-monitoring.yaml',
  ]) assert.ok(existsSync(new URL(path, root)), `missing ${path}`);
});

test('Compose keeps published service ports on loopback and protects credentials', () => {
  const compose = read('docker-compose.yml');
  assert.match(compose, /127\.0\.0\.1:8080:8080/);
  assert.match(compose, /127\.0\.0\.1:3000:3000/);
  assert.match(compose, /API_KEY:\s*\$\{API_KEY:\?Set API_KEY\}/);
  assert.match(compose, /REDIS_PASSWORD:\?Set REDIS_PASSWORD/);
  assert.match(compose, /profiles:\s*\["gpu"\]/);
});

test('API and MCP scaffold expose expected integration contracts', () => {
  const api = read('agent_api/app.py');
  const mcp = read('mcp_server/server.py');
  assert.match(api, /AsyncOpenAI/);
  assert.match(api, /AsyncQdrantClient/);
  assert.match(api, /SparseTextEmbedding/);
  assert.match(api, /FusionQuery/);
  assert.match(api, /streamablehttp_client/);
  assert.match(api, /save_checkpoint/);
  assert.match(api, /load_checkpoint/);
  assert.match(api, /chat\/stream/);
  assert.match(api, /redis\.from_url/);
  assert.match(api, /@app\.get\("\/metrics"\)/);
  assert.match(mcp, /mcp\.run\(transport="streamable-http"\)/);
});

test('Grafana dashboard is valid JSON and includes core serving signals', () => {
  const dashboard = JSON.parse(read('monitoring/grafana/dashboards/agentic-rag.json'));
  const expressions = dashboard.panels.flatMap((panel) => panel.targets.map((target) => target.expr));
  assert.ok(expressions.some((expr) => expr.includes('time_to_first_token')));
  assert.ok(expressions.some((expr) => expr.includes('time_per_output_token')));
  assert.ok(expressions.some((expr) => expr.includes('gpu_cache_usage')));
  assert.ok(expressions.some((expr) => expr.includes('num_preemptions')));
});
