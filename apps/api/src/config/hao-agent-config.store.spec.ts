import { InternalServerErrorException } from '@nestjs/common';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HaoAgentConfigStore } from './hao-agent-config.store.js';

describe('HaoAgentConfigStore', () => {
  let tempDir: string;
  let configPath: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'hao-agent-store-'));
    configPath = join(tempDir, '.hao_agent', 'hao_agent.json');
    process.env.HAO_AGENT_CONFIG_PATH = configPath;
  });

  afterEach(() => {
    delete process.env.HAO_AGENT_CONFIG_PATH;
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('creates hao_agent.json with the agents key when missing', () => {
    const store = new HaoAgentConfigStore();
    expect(existsSync(configPath)).toBe(false);

    store.onModuleInit();

    expect(existsSync(configPath)).toBe(true);
    expect(JSON.parse(readFileSync(configPath, 'utf-8'))).toEqual({
      agents: [],
      models: [],
      tools: [],
    });
  });

  it('reads default config without creating a file', () => {
    const store = new HaoAgentConfigStore();
    expect(store.read()).toEqual({ agents: [], models: [], tools: [] });
  });

  it('throws when the config file is malformed', () => {
    const store = new HaoAgentConfigStore();
    store.onModuleInit();
    writeFileSync(configPath, '{ invalid json', 'utf-8');

    expect(() => store.read()).toThrow(InternalServerErrorException);
  });
});
