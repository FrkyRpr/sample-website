import React from 'react';
import { Modal, Form, Input, Button } from 'antd';

const ModalFilter = ({
  isFilterModalOpen,
  handleFilterModalOk,
  handleFilterModalCancel,
  handleClearFilters,
  filterForm,
}) => {
  return (
    <Modal
      title="Filter Samples"
      open={isFilterModalOpen}
      onOk={handleFilterModalOk}
      onCancel={handleFilterModalCancel}
      footer={[
        <Button key="clear" onClick={handleClearFilters}>
          Clear Filters
        </Button>,
        <Button key="cancel" onClick={handleFilterModalCancel}>
          Cancel
        </Button>,
        <Button key="submit" type="primary" onClick={handleFilterModalOk}>
          Apply Filters
        </Button>,
      ]}
    >
      <Form form={filterForm} layout="vertical">
        <Form.Item name="name" label="Name">
          <Input placeholder="Enter name" />
        </Form.Item>
        <Form.Item name="email" label="Email">
          <Input placeholder="Enter email" />
        </Form.Item>
        <Form.Item name="color" label="Color">
          <Input placeholder="Enter color (e.g. #ff6347)" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ModalFilter;