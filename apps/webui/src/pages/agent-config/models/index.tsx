import { CloudServerOutlined, PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { useRequest } from '@umijs/max';
import {
  App,
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Switch,
  Tag,
  Typography,
} from 'antd';
import React, { useState } from 'react';
import { getHaoAgentConfig, saveHaoAgentConfig } from '@/services/haoagent';

const PROVIDERS = [
  'OpenAI',
  'DeepSeek',
  'Anthropic',
  '通义千问',
  'Ollama',
  '自定义',
];

const Models: React.FC = () => {
  const { message } = App.useApp();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [form] = Form.useForm();
  const { data, loading, refresh } = useRequest(getHaoAgentConfig, {
    onError: () => {
      message.error('HaoAgent 配置加载失败，请确认后端服务或 mock 已启动');
    },
  });
  // 接口异常（如返回 404/HTML 回退页）时降级为空配置，保证页面可打开
  const config: HaoAgent.Config | undefined =
    data && typeof data === 'object' ? data : undefined;

  const save = async (next: HaoAgent.Config) => {
    await saveHaoAgentConfig(next);
    message.success('保存成功');
    refresh();
  };

  const handleCreate = async () => {
    const values = await form.validateFields();
    const model: HaoAgent.ModelConfig = {
      id: `model_${Date.now()}`,
      enabled: true,
      ...values,
    };
    await save({
      agents: config?.agents || [],
      models: [...(config?.models || []), model],
      tools: config?.tools || [],
    });
    setCreateModalOpen(false);
    form.resetFields();
  };

  const handleDelete = async (id: string) => {
    await save({
      agents: config?.agents || [],
      models: (config?.models || []).filter((item) => item.id !== id),
      tools: config?.tools || [],
    });
  };

  const toggleEnabled = async (
    item: HaoAgent.ModelConfig,
    enabled: boolean,
  ) => {
    await save({
      agents: config?.agents || [],
      models: (config?.models || []).map((m) =>
        m.id === item.id ? { ...m, enabled } : m,
      ),
      tools: config?.tools || [],
    });
  };

  return (
    <PageContainer title="Models" subTitle="大模型配置">
      <Card
        title={`模型列表（${config?.models?.length || 0}）`}
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateModalOpen(true)}
          >
            添加模型
          </Button>
        }
      >
        {!loading && (config?.models?.length || 0) === 0 ? (
          <Empty description="暂无模型配置，点击右上角添加" />
        ) : (
          <Row gutter={[16, 16]}>
            {(config?.models || []).map((item) => (
              <Col xs={24} sm={12} xl={8} key={item.id}>
                <Card
                  type="inner"
                  title={
                    <Space>
                      <CloudServerOutlined />
                      {item.name}
                      {item.enabled === false && <Tag>已停用</Tag>}
                    </Space>
                  }
                  extra={
                    <Space>
                      <Switch
                        size="small"
                        checked={item.enabled !== false}
                        onChange={(checked) => toggleEnabled(item, checked)}
                      />
                      <Popconfirm
                        title="确定删除该模型配置？"
                        onConfirm={() => handleDelete(item.id)}
                      >
                        <Button type="link" danger size="small">
                          删除
                        </Button>
                      </Popconfirm>
                    </Space>
                  }
                >
                  <Typography.Paragraph
                    type="secondary"
                    style={{ minHeight: 44 }}
                  >
                    <Space direction="vertical" size={2}>
                      <span>服务商：{item.provider || '-'}</span>
                      <span>模型：{item.model || '-'}</span>
                      <span>Base URL：{item.baseUrl || '-'}</span>
                      <span>API Key：{item.apiKey ? '••••••' : '-'}</span>
                    </Space>
                  </Typography.Paragraph>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Card>
      <Modal
        title="添加模型"
        open={createModalOpen}
        onOk={handleCreate}
        onCancel={() => setCreateModalOpen(false)}
        okText="添加"
        cancelText="取消"
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="配置名称"
            rules={[{ required: true, message: '请输入配置名称' }]}
          >
            <Input placeholder="例如：DeepSeek 生产环境" />
          </Form.Item>
          <Form.Item name="provider" label="服务商">
            <Select
              allowClear
              placeholder="选择服务商"
              options={PROVIDERS.map((p) => ({ label: p, value: p }))}
            />
          </Form.Item>
          <Form.Item name="model" label="模型">
            <Input placeholder="例如：deepseek-chat / gpt-4o" />
          </Form.Item>
          <Form.Item name="baseUrl" label="Base URL">
            <Input placeholder="例如：https://api.deepseek.com/v1" />
          </Form.Item>
          <Form.Item name="apiKey" label="API Key">
            <Input.Password placeholder="模型服务访问密钥" />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default Models;
