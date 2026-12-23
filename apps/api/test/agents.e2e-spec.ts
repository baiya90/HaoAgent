import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { Server } from 'node:http';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { AgentsModule } from './../src/agents/agents.module.js';

describe('AgentsController (e2e)', () => {
  let app: INestApplication<Server>;
  let tempDir: string;
  let configPath: string;

  beforeEach(async () => {
    tempDir = mkdtempSync(join(tmpdir(), 'hao-agent-e2e-'));
    configPath = join(tempDir, '.hao_agent', 'hao_agent.json');
    mkdirSync(dirname(configPath), { recursive: true });
    writeFileSync(
      configPath,
      JSON.stringify(
        {
          agents: [],
          models: [{ id: 'model_1', name: 'GPT' }],
          tools: [{ name: 'web_search', title: '网络搜索', enabled: true }],
        },
        null,
        2,
      ),
      'utf-8',
    );
    process.env.HAO_AGENT_CONFIG_PATH = configPath;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AgentsModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    delete process.env.HAO_AGENT_CONFIG_PATH;
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('supports create, read, update and delete for agents', async () => {
    const createdRes = await request(app.getHttpServer())
      .post('/api/agents')
      .send({
        name: '代码审查助手',
        description: '审查代码质量',
        model: 'model_1',
        tools: ['file_system', 'file_system'],
        instructions: '请认真审查',
      })
      .expect(201);

    const created = createdRes.body;
    expect(created.id).toMatch(/^agent_/);
    expect(created.name).toBe('代码审查助手');
    expect(created.tools).toEqual(['file_system']);
    expect(created.createdAt).toBeTruthy();

    const listRes = await request(app.getHttpServer())
      .get('/api/agents')
      .expect(200);
    expect(listRes.body).toEqual([created]);

    const oneRes = await request(app.getHttpServer())
      .get(`/api/agents/${created.id}`)
      .expect(200);
    expect(oneRes.body).toEqual(created);

    const patchRes = await request(app.getHttpServer())
      .patch(`/api/agents/${created.id}`)
      .send({ name: '高级审查助手', tools: ['terminal'] })
      .expect(200);
    expect(patchRes.body).toEqual({
      ...created,
      name: '高级审查助手',
      tools: ['terminal'],
    });

    const putRes = await request(app.getHttpServer())
      .put(`/api/agents/${created.id}`)
      .send({ description: '更新后的描述' })
      .expect(200);
    expect(putRes.body.description).toBe('更新后的描述');

    const persisted = JSON.parse(readFileSync(configPath, 'utf-8'));
    expect(persisted.agents).toEqual([putRes.body]);
    expect(persisted.models).toEqual([{ id: 'model_1', name: 'GPT' }]);
    expect(persisted.tools[0].name).toBe('web_search');

    const deleteRes = await request(app.getHttpServer())
      .delete(`/api/agents/${created.id}`)
      .expect(200);
    expect(deleteRes.body.id).toBe(created.id);

    const emptyRes = await request(app.getHttpServer())
      .get('/api/agents')
      .expect(200);
    expect(emptyRes.body).toEqual([]);
  });

  it('returns proper errors for invalid requests', async () => {
    await request(app.getHttpServer()).post('/api/agents').send({}).expect(400);
    await request(app.getHttpServer())
      .post('/api/agents')
      .send({ name: 'A', tools: 'not-array' })
      .expect(400);
    await request(app.getHttpServer()).get('/api/agents/missing').expect(404);

    const createdRes = await request(app.getHttpServer())
      .post('/api/agents')
      .send({ name: 'A' })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/api/agents/${createdRes.body.id}`)
      .send({ id: 'other' })
      .expect(400);
    await request(app.getHttpServer())
      .delete('/api/agents/missing')
      .expect(404);
  });
});
