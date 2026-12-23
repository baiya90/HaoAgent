import { PlusOutlined, RobotOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { useRequest } from '@umijs/max';
import {
  App,
  Button,
  Card,
  Checkbox,
  Col,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Tag,
  Typography,
} from 'antd';
import React, { useState } from 'react';
import { getHaoAgentConfig, saveHaoAgentConfig } from '@/services/haoagent';

const Agents: React.FC = () => {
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
    const agent: HaoAgent.Agent = {
      id: `agent_${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...values,
    };
    await save({
      agents: [...(config?.agents || []), agent],
      models: config?.models || [],
      tools: config?.tools || [],
    });
    setCreateModalOpen(false);
    form.resetFields();
  };

  const handleDelete = async (id: string) => {
    await save({
      agents: (config?.agents || []).filter((item) => item.id !== id),
      models: config?.models || [],
      tools: config?.tools || [],
    });
  };

  const modelName = (id?: string) =>
    config?.models?.find((item) => item.id === id)?.name || id || '未配置模型';

  return (
    <PageContainer title="Agents" subTitle="创建与管理智能体">
      <Card
        title={`智能体列表（${config?.agents?.length || 0}）`}
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateModalOpen(true)}
          >
            创建智能体
          </Button>
        }
      >
        {!loading && (config?.agents?.length || 0) === 0 ? (
          <Empty description="暂无智能体，点击右上角创建" />
        ) : (
          <Row gutter={[16, 16]}>
            {(config?.agents || []).map((agent) => (
              <Col xs={24} sm={12} xl={8} key={agent.id}>
                <Card
                  type="inner"
                  title={
                    <Space>
                      <RobotOutlined />
                      {agent.name}
                    </Space>
                  }
                  extra={
                    <Popconfirm
                      title="确定删除该智能体？"
                      onConfirm={() => handleDelete(agent.id)}
                    >
                      <Button type="link" danger size="small">
                        删除
                      </Button>
                    </Popconfirm>
                  }
                >
                  <Typography.Paragraph
                    type="secondary"
                    ellipsis={{ rows: 2 }}
                    style={{ minHeight: 44 }}
                  >
                    {agent.description || '暂无描述'}
                  </Typography.Paragraph>
                  <Space size={4} wrap>
                    <Tag color="blue">{modelName(agent.model)}</Tag>
                    {(agent.tools || []).map((tool) => (
                      <Tag key={tool}>{tool}</Tag>
                    ))}
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Card>
      <Modal
        title="创建智能体"
        open={createModalOpen}
        onOk={handleCreate}
        onCancel={() => setCreateModalOpen(false)}
        okText="创建"
        cancelText="取消"
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="名称"
            rules={[{ required: true, message: '请输入智能体名称' }]}
          >
            <Input placeholder="例如：代码审查助手" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} placeholder="智能体的用途简介" />
          </Form.Item>
          <Form.Item name="model" label="绑定模型">
            <Select
              allowClear
              placeholder="选择大模型配置"
              options={(config?.models || []).map((item) => ({
                label: `${item.name}${item.model ? `（${item.model}）` : ''}`,
                value: item.id,
              }))}
            />
          </Form.Item>
          <Form.Item name="tools" label="绑定工具">
            <Checkbox.Group
              options={(config?.tools || []).map((item) => ({
                label: item.title,
                value: item.name,
              }))}
            />
          </Form.Item>
          <Form.Item name="instructions" label="系统指令（Prompt）">
            <Input.TextArea rows={4} placeholder="定义智能体的行为与回复风格" />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default Agents;
