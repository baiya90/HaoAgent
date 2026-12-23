import { request } from '@umijs/max';

/** 获取 HaoAgent 配置 GET /api/hao_agent/config */
export async function getHaoAgentConfig(options?: { [key: string]: any }) {
  return request<{ success?: boolean; data: HaoAgent.Config }>('/api/hao_agent/config', {
    method: 'GET',
    ...(options || {}),
  });
}

/** 保存 HaoAgent 配置 POST /api/hao_agent/config */
export async function saveHaoAgentConfig(body: HaoAgent.Config, options?: { [key: string]: any }) {
  return request<{ success?: boolean; data: HaoAgent.Config }>('/api/hao_agent/config', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  });
}
