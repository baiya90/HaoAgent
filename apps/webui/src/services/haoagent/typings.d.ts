declare namespace HaoAgent {
  /** 智能体 */
  type Agent = {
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
  };

  /** 大模型配置 */
  type ModelConfig = {
    id: string;
    name: string;
    provider?: string;
    model?: string;
    baseUrl?: string;
    apiKey?: string;
    enabled?: boolean;
  };

  /** 内置工具 */
  type Tool = {
    name: string;
    title: string;
    description?: string;
    enabled?: boolean;
  };

  /** 整体配置文件 .hao_agent/hao_agent.json 的结构 */
  type Config = {
    agents: Agent[];
    models: ModelConfig[];
    tools: Tool[];
  };
}
