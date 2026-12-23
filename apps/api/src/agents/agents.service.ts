import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  type AgentConfig,
  HaoAgentConfigStore,
} from '../config/hao-agent-config.store.js';
import type { CreateAgentDto, UpdateAgentDto } from './agent.dto.js';

@Injectable()
export class AgentsService {
  constructor(private readonly store: HaoAgentConfigStore) {}

  findAll(): AgentConfig[] {
    return this.store.read().agents;
  }

  findOne(id: string): AgentConfig {
    const agent = this.store.read().agents.find((item) => item.id === id);
    if (!agent) {
      throw new NotFoundException(`Agent "${id}" not found`);
    }
    return agent;
  }

  create(input: CreateAgentDto): AgentConfig {
    return this.store.update((config) => {
      const id = input.id ?? `agent_${randomUUID()}`;
      if (config.agents.some((item) => item.id === id)) {
        throw new ConflictException(`Agent "${id}" already exists`);
      }

      const agent: AgentConfig = {
        id,
        name: input.name,
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.model !== undefined ? { model: input.model } : {}),
        ...(input.tools !== undefined ? { tools: input.tools } : {}),
        ...(input.instructions !== undefined
          ? { instructions: input.instructions }
          : {}),
        createdAt: new Date().toISOString(),
      };

      config.agents.push(agent);
      return agent;
    });
  }

  update(id: string, input: UpdateAgentDto): AgentConfig {
    if (input.id !== undefined && input.id !== id) {
      throw new BadRequestException('Agent id cannot be changed');
    }

    return this.store.update((config) => {
      const index = config.agents.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new NotFoundException(`Agent "${id}" not found`);
      }

      const current = config.agents[index];
      const next: AgentConfig = { ...current };
      if (input.name !== undefined) {
        next.name = input.name;
      }
      if (input.description !== undefined) {
        next.description = input.description;
      }
      if (input.model !== undefined) {
        next.model = input.model;
      }
      if (input.tools !== undefined) {
        next.tools = input.tools;
      }
      if (input.instructions !== undefined) {
        next.instructions = input.instructions;
      }

      config.agents[index] = next;
      return next;
    });
  }

  remove(id: string): AgentConfig {
    return this.store.update((config) => {
      const index = config.agents.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new NotFoundException(`Agent "${id}" not found`);
      }
      return config.agents.splice(index, 1)[0];
    });
  }
}
