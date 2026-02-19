import React, { useEffect } from 'react';
import { Modal, Form, Input, Row, Col } from 'antd';

const ModalSample = ({ isModalOpen, handleOk, handleCancel, initialValues }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue(initialValues);
    } else {
      form.resetFields();
    }
  }, [initialValues, form]);

  const onSubmit = () => {
    form
      .validateFields()
      .then((values) => {
        form.resetFields();
        handleOk(values);
      })
      .catch((info) => {
        console.log('Validation failed:', info);
      });
  };

  return (
    <Modal
      title={initialValues ? 'Update Sample' : 'Add New Sample'}
      open={isModalOpen}
      onOk={onSubmit}
      onCancel={handleCancel}
      okText={initialValues ? 'Update' : 'Add'}
    >
      <Form form={form} layout="vertical">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="name"
              label="Name"
              rules={[{ required: true, message: 'Name is required' }]}
            >
              <Input placeholder="Enter name" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Email is required' },
                { type: 'email', message: 'Enter a valid email' },
              ]}
            >
              <Input placeholder="Enter email" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="color" label="Color">
              <Input placeholder="e.g. #ff0000 or red" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default ModalSample;