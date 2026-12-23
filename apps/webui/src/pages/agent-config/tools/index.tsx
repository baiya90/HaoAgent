import {
  ApiOutlined,
  CodeOutlined,
  DatabaseOutlined,
  FolderOpenOutlined,
  GlobalOutlined,
  HddOutlined,
  PlayCircleOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { useRequest } from '@umijs/max';
import { App, Card, Col, Row, Space, Switch, Typography } from 'antd';
import type React from 'react';
import { getHaoAgentConfig, saveHaoAgentConfig } from '@/services/haoagent';

const TOOL_ICONS: Record<string, React.ReactNode> = {
  web_search: <SearchOutlined />,
  file_system: <FolderOpenOutlined />,
  terminal: <CodeOutlined />,
  browser: <GlobalOutlined />,
  code_runner: <PlayCircleOutlined />,
  http_request: <ApiOutlined />,
  database: <DatabaseOutlined />,
  memory: <HddOutlined />,
};

const Tools: React.FC = () => {
  const { message } = App.useApp();
  const { data, loading, refresh } = useRequest(getHaoAgentConfig, {
    onError: () => {
      message.error('HaoAgent 配置加载失败，请确认后端服务或 mock 已启动');
    },
  });
  // 接口异常（如返回 404/HTML 回退页）时降级为空配置，保证页面可打开
  const config: HaoAgent.Config | undefined =
    data && typeof data === 'object' ? data : undefined;

  const toggleTool = async (name: string, enabled: boolean) => {
    const next: HaoAgent.Config = {
      agents: config?.agents || [],
      models: config?.models || [],
      tools: (config?.tools || []).map((item) =>
        item.name === name ? { ...item, enabled } : item,
      ),
    };
    await saveHaoAgentConfig(next);
    message.success('保存成功');
    refresh();
  };

  return (
    <PageContainer title="Tools" subTitle="内置工具配置">
      <Card title="内置工具" loading={loading}>
        <Row gutter={[16, 16]}>
          {(config?.tools || []).map((tool) => (
            <Col xs={24} sm={12} xl={8} key={tool.name}>
              <Card
                type="inner"
                title={
                  <Space>
                    {TOOL_ICONS[tool.name] || <ApiOutlined />}
                    {tool.title}
                  </Space>
                }
                extra={
                  <Switch
                    checked={tool.enabled !== false}
                    checkedChildren="开启"
                    unCheckedChildren="关闭"
                    onChange={(checked) => toggleTool(tool.name, checked)}
                  />
                }
              >
                <Typography.Paragraph
                  type="secondary"
                  style={{ marginBottom: 0 }}
                >
                  {tool.description}
                </Typography.Paragraph>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>
    </PageContainer>
  );
};

export default Tools;
