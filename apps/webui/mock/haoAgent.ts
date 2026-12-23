import type { Request, Response } from 'express';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/**
 * HaoAgent 配置 mock
 * 最终落盘到仓库根目录 .hao_agent/hao_agent.json
 * 后端服务就绪后，删除本文件并在 proxy.ts 中配置代理即可无缝切换。
 */
const CONFIG_FILE = join(__dirname, '..', '..', '..', '.hao_agent', 'hao_agent.json');

const DEFAULT_CONFIG = {
  agents: [],
  models: [],
  tools: [
    {
      name: 'web_search',
      title: '网络搜索',
      description: '通过搜索引擎获取实时网络信息',
      enabled: true,
    },
    {
      name: 'file_system',
      title: '文件系统',
      description: '读取与写入本地项目文件',
      enabled: true,
    },
    {
      name: 'terminal',
      title: '终端命令',
      description: '在沙箱环境中执行 Shell 命令',
      enabled: false,
    },
    {
      name: 'browser',
      title: '浏览器控制',
      description: '自动化操作网页并提取内容',
      enabled: false,
    },
    {
      name: 'code_runner',
      title: '代码执行',
      description: '运行 Python / Node.js 代码片段',
      enabled: false,
    },
    {
      name: 'http_request',
      title: 'HTTP 请求',
      description: '调用外部 API 接口',
      enabled: false,
    },
    {
      name: 'database',
      title: '数据库访问',
      description: '查询与操作数据库',
      enabled: false,
    },
    {
      name: 'memory',
      title: '记忆存储',
      description: '智能体长期 / 短期记忆读写',
      enabled: true,
    },
  ],
};

function readConfig() {
  if (!existsSync(CONFIG_FILE)) {
    return DEFAULT_CONFIG;
  }
  try {
    return JSON.parse(readFileSync(CONFIG_FILE, 'utf-8'));
  } catch (e) {
    return DEFAULT_CONFIG;
  }
}

function writeConfig(config: any) {
  mkdirSync(dirname(CONFIG_FILE), { recursive: true });
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

export default {
  'GET /api/hao_agent/config': (_req: Request, res: Response) => {
    res.json({
      success: true,
      data: readConfig(),
    });
  },
  'POST /api/hao_agent/config': (req: Request, res: Response) => {
    writeConfig(req.body);
    res.json({
      success: true,
      data: req.body,
    });
  },
};
