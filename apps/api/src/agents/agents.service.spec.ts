import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HaoAgentConfigStore } from '../config/hao-agent-config.store.js';
import { AgentsService } from './agents.service.js';

describe('AgentsService', () => {
  let tempDir: string;
  let configPath: string;
  let store: HaoAgentConfigStore;
  let service: AgentsService;

  const readFile = () => JSON.parse(readFileSync(configPath, 'utf-8'));

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'hao-agent-service-'));
    configPath = join(tempDir, '.hao_agent', 'hao_agent.json');
    mkdirSync(dirname(configPath), { recursive: true });
    writeFileSync(
      configPath,
      JSON.stringify(
        {
          agents: [],
          models: [{ id: 'model_1', name: 'GPT' }],
          tools: [{ name: 'web_search', title: '网络搜索', enabled: true }],
          custom: 'keep-me',
        },
        null,
        2,
      ),
      'utf-8',
    );

    process.env.HAO_AGENT_CONFIG_PATH = configPath;
    store = new HaoAgentConfigStore();
    store.onModuleInit();
    service = new AgentsService(store);
  });

  afterEach(() => {
    delete process.env.HAO_AGENT_CONFIG_PATH;
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('creates an agent and persists it into the agents key only', () => {
    const created = service.create({
      name: '代码审查助手',
      description: '审查代码质量',
      model: 'model_1',
      tools: ['file_system', 'terminal'],
      instructions: '请认真审查',
    });

    expect(created.id).toMatch(/^agent_/);
    expect(created.createdAt).toBeTruthy();
    expect(service.findAll()).toHaveLength(1);

    const config = readFile();
    expect(config.agents).toEqual([created]);
    expect(config.models).toEqual([{ id: 'model_1', name: 'GPT' }]);
    expect(config.tools[0].name).toBe('web_search');
    expect(config.custom).toBe('keep-me');
  });

  it('creates an agent with a client-provided id and rejects duplicates', () => {
    const created = service.create({ id: 'agent_custom', name: 'A' });
    expect(created.id).toBe('agent_custom');

    expect(() => service.create({ id: 'agent_custom', name: 'B' })).toThrow(
      ConflictException,
    );
  });

  it('finds one agent and throws NotFoundException when missing', () => {
    const created = service.create({ name: 'A' });
    expect(service.findOne(created.id)).toEqual(created);
    expect(() => service.findOne('missing')).toThrow(NotFoundException);
  });

  it('updates part of an agent while keeping id and createdAt', () => {
    const created = service.create({
      name: '旧名称',
      description: '描述',
      tools: ['a'],
    });

    const updated = service.update(created.id, {
      name: '新名称',
      tools: ['b'],
    });

    expect(updated).toEqual({
      ...created,
      name: '新名称',
      tools: ['b'],
    });
    expect(readFile().agents[0]).toEqual(updated);
  });

  it('rejects changing the agent id', () => {
    const created = service.create({ name: 'A' });
    expect(() =>
      service.update(created.id, { id: 'other_id', name: 'B' }),
    ).toThrow(BadRequestException);
  });

  it('throws NotFoundException when updating a missing agent', () => {
    expect(() => service.update('missing', { name: 'B' })).toThrow(
      NotFoundException,
    );
  });

  it('removes an agent and persists the removal', () => {
    const a = service.create({ name: 'A' });
    const b = service.create({ name: 'B' });

    const removed = service.remove(a.id);

    expect(removed).toEqual(a);
    expect(service.findAll()).toEqual([b]);
    expect(readFile().agents).toEqual([b]);
    expect(() => service.remove('missing')).toThrow(NotFoundException);
  });
});
