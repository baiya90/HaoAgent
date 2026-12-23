import {
  Injectable,
  InternalServerErrorException,
  type OnModuleInit,
} from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export interface AgentConfig {
  id: string;
  name: string;
  description?: string;
  /** 绑定的模型配置 id */
  model?: string;
  /** 绑定的工具名称列表 */
  tools?: string[];
  /** 系统指令 / Prompt */
  instructions?: string;
  createdAt?: string;
}

export interface ModelConfig {
  id: string;
  name: string;
  provider?: string;
  model?: string;
  baseUrl?: string;
  apiKey?: string;
  enabled?: boolean;
}

export interface ToolConfig {
  name: string;
  title: string;
  description?: string;
  enabled?: boolean;
}

export interface HaoAgentConfig {
  agents: AgentConfig[];
  models: ModelConfig[];
  tools: ToolConfig[];
  [key: string]: unknown;
}

function createDefaultConfig(): HaoAgentConfig {
  return {
    agents: [],
    models: [],
    tools: [],
  };
}

function resolveConfigPath(): string {
  const configuredPath = process.env.HAO_AGENT_CONFIG_PATH?.trim();
  if (configuredPath) {
    return resolve(configuredPath);
  }
  // src/config 与 dist/config 到仓库根目录的层级一致
  return resolve(import.meta.dirname, '../../../../.hao_agent/hao_agent.json');
}

@Injectable()
export class HaoAgentConfigStore implements OnModuleInit {
  private readonly configPath: string;

  constructor() {
    this.configPath = resolveConfigPath();
  }

  get path(): string {
    return this.configPath;
  }

  onModuleInit(): void {
    if (!existsSync(this.configPath)) {
      this.write(createDefaultConfig());
    }
  }

  read(): HaoAgentConfig {
    if (!existsSync(this.configPath)) {
      return createDefaultConfig();
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(this.configPath, 'utf-8'));
    } catch {
      throw new InternalServerErrorException(
        `Failed to parse config file: ${this.configPath}`,
      );
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new InternalServerErrorException(
        `Invalid config file: ${this.configPath}`,
      );
    }

    const config = parsed as Record<string, unknown>;
    return {
      ...config,
      agents: Array.isArray(config.agents) ? (config.agents as AgentConfig[]) : [],
      models: Array.isArray(config.models) ? (config.models as ModelConfig[]) : [],
      tools: Array.isArray(config.tools) ? (config.tools as ToolConfig[]) : [],
    };
  }

  write(config: HaoAgentConfig): void {
    mkdirSync(dirname(this.configPath), { recursive: true });
    writeFileSync(
      this.configPath,
      `${JSON.stringify(config, null, 2)}\n`,
      'utf-8',
    );
  }

  update<T>(mutator: (config: HaoAgentConfig) => T): T {
    const config = this.read();
    const result = mutator(config);
    this.write(config);
    return result;
  }
}
