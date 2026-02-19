import React, { useState } from 'react';
import { SampleManager } from './SampleManager';
import { Button, Table, Typography, Alert, Modal, Input, Form, Space, Tooltip } from 'antd';
import {
  EditOutlined,
  FolderOutlined,
  UndoOutlined,
  DeleteOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import '../scss/SampleTable.scss';
import ModalSample from './Modal/ModalSample';
import ModalFilter from './Modal/ModalFilter';

const { Title } = Typography;
const { confirm } = Modal;
const { Search } = Input;

const SampleTable = () => {
  const {
    samples,
    archivedSamples,
    error,
    addSample,
    updateSample,
    deleteSample,
    restoreSample,
    forceDeleteSample,
  } = SampleManager();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [editingSample, setEditingSample] = useState(null);
  const [onlyTrashed, setOnlyTrashed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterForm] = Form.useForm();
  const [filters, setFilters] = useState({});
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const showConfirm = (action, ids, sampleNames) => {
    confirm({
      title: `Are you sure you want to ${action} ${ids.length} sample${ids.length > 1 ? 's' : ''}?`,
      content: `Sample${ids.length > 1 ? 's' : ''}: ${sampleNames.join(', ')}`,
      okText: 'Yes',
      cancelText: 'No',
      maskClosable: true,
      okButtonProps: { className: 'bg-[#225b29] border-[#225b29] hover:bg-[#3e6f43]' },
      cancelButtonProps: { className: 'bg-[#ff1818] border-[#ff1818] hover:bg-[#ee5d5d] text-white' },
      onOk() {
        if (action === 'archive') {
          ids.forEach((id) => deleteSample(id));
        } else if (action === 'restore') {
          ids.forEach((id) => restoreSample(id));
        } else if (action === 'delete') {
          ids.forEach((id) => forceDeleteSample(id));
        }
        setSelectedRowKeys([]);
      },
    });
  };

  const handleAddClick = () => {
    setEditingSample(null);
    setIsModalOpen(true);
  };

  const handleUpdateClick = (sample) => {
    setEditingSample(sample);
    setIsModalOpen(true);
  };

  const handleModalOk = (values) => {
    if (editingSample) {
      updateSample(editingSample.id, values);
    } else {
      addSample(values);
    }
    setIsModalOpen(false);
    setEditingSample(null);
  };

  const handleModalCancel = () => {
    setIsModalOpen(false);
    setEditingSample(null);
  };

  const handleBulkAction = (action) => {
    const selectedSamples = (onlyTrashed ? archivedSamples : samples).filter((sample) =>
      selectedRowKeys.includes(sample.id)
    );
    const ids = selectedSamples.map((sample) => sample.id);
    const sampleNames = selectedSamples.map((sample) => sample.name || 'Unnamed');
    if (ids.length > 0) {
      showConfirm(action, ids, sampleNames);
    }
  };

  const applyFilters = (items) =>
    items.filter((item) => {
      const matchesSearch = (item.name || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilters = Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        return (item[key] || '').toLowerCase().includes(value.toLowerCase());
      });
      return matchesSearch && matchesFilters;
    });

  const filteredSamples = applyFilters(samples);
  const filteredArchivedSamples = applyFilters(archivedSamples);

  const handleFilterModalOk = () => {
    filterForm.validateFields().then((values) => {
      setFilters(values);
      setIsFilterModalOpen(false);
    });
  };

  const handleFilterModalCancel = () => {
    setIsFilterModalOpen(false);
  };

  const handleClearFilters = () => {
    filterForm.resetFields();
    setFilters({});
    setIsFilterModalOpen(false);
  };

  const handleTableChange = (newPagination) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    });
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  const columns = [
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space>
          {!onlyTrashed ? (
            <>
              <Tooltip title="Edit">
                <Button
                  type="link"
                  icon={<EditOutlined />}
                  onClick={() => handleUpdateClick(record)}
                  aria-label="Edit sample"
                  className="text-[#225b29] hover:text-[#3e6f43]"
                />
              </Tooltip>
              <Tooltip title="Archive">
                <Button
                  type="link"
                  icon={<FolderOutlined />}
                  onClick={() =>
                    showConfirm('archive', [record.id], [record.name || 'Unnamed'])
                  }
                  aria-label="Archive sample"
                  className="text-[#225b29] hover:text-[#3e6f43]"
                />
              </Tooltip>
              <Tooltip title="Delete">
                <Button
                  type="link"
                  icon={<DeleteOutlined />}
                  onClick={() =>
                    showConfirm('delete', [record.id], [record.name || 'Unnamed'])
                  }
                  aria-label="Delete sample"
                  className="text-[#ff4d4f] hover:text-[#ff7875]"
                />
              </Tooltip>
            </>
          ) : (
            <>
              <Tooltip title="Restore">
                <Button
                  type="link"
                  icon={<UndoOutlined />}
                  onClick={() =>
                    showConfirm('restore', [record.id], [record.name || 'Unnamed'])
                  }
                  aria-label="Restore sample"
                  className="text-[#225b29] hover:text-[#3e6f43]"
                />
              </Tooltip>
              <Tooltip title="Permanently Delete">
                <Button
                  type="link"
                  icon={<DeleteOutlined />}
                  onClick={() =>
                    showConfirm('delete', [record.id], [record.name || 'Unnamed'])
                  }
                  aria-label="Permanently delete sample"
                  className="text-[#ff4d4f] hover:text-[#ff7875]"
                />
              </Tooltip>
            </>
          )}
        </Space>
      ),
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => (a.name || '').localeCompare(b.name || ''),
      width: '25%',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      sorter: (a, b) => (a.email || '').localeCompare(b.email || ''),
      width: '35%',
    },
    {
      title: 'Color',
      dataIndex: 'color',
      key: 'color',
      sorter: (a, b) => (a.color || '').localeCompare(b.color || ''),
      width: '25%',
      render: (color) => (
        <div
          style={{
            backgroundColor: color || '#ccc',
            width: 100,
            height: 32,
            borderRadius: 6,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 13,
            fontFamily: 'monospace',
            boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.2)',
          }}
        >
          {color || 'N/A'}
        </div>
      ),
    },
  ];

  const paginationConfig = {
    current: pagination.current,
    pageSize: pagination.pageSize,
    pageSizeOptions: ['10', '20', '50'],
    showSizeChanger: true,
    total: onlyTrashed ? filteredArchivedSamples.length : filteredSamples.length,
  };

  return (
    <div className="sample-table-container">
      <Title level={2} className="table-title">
        {onlyTrashed ? 'Archived Samples' : 'List of Samples'}
      </Title>

      <div className="table-actions-container">
        <div className="table-actions">
          <Search
            placeholder="Search samples"
            onChange={(e) => setSearchQuery(e.target.value)}
            allowClear
            className="search-input"
          />
          <Button
            type="default"
            icon={<FilterOutlined />}
            onClick={() => setIsFilterModalOpen(true)}
            className="filter-button"
          >
            Filter
          </Button>
          <Button
            type="primary"
            onClick={handleAddClick}
            className="add-button"
          >
            + Add Sample
          </Button>
          <Button
            type="default"
            onClick={() => setOnlyTrashed(!onlyTrashed)}
            className="toggle-button"
          >
            {onlyTrashed ? 'Show Active Samples' : 'Show Archived Samples'}
          </Button>
        </div>

        <div className="bulk-actions">
          {selectedRowKeys.length > 0 && (
            <Space>
              {!onlyTrashed ? (
                <>
                  <Button
                    type="primary"
                    icon={<FolderOutlined />}
                    onClick={() => handleBulkAction('archive')}
                    className="archive-button"
                  >
                    Archive Selected
                  </Button>
                  <Button
                    type="primary"
                    icon={<DeleteOutlined />}
                    onClick={() => handleBulkAction('delete')}
                    className="delete-button"
                  >
                    Delete Selected
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="primary"
                    icon={<UndoOutlined />}
                    onClick={() => handleBulkAction('restore')}
                    className="restore-button"
                  >
                    Restore Selected
                  </Button>
                  <Button
                    type="primary"
                    icon={<DeleteOutlined />}
                    onClick={() => handleBulkAction('delete')}
                    className="delete-button"
                  >
                    Delete Selected
                  </Button>
                </>
              )}
            </Space>
          )}
        </div>
      </div>

      {error && (
        <Alert
          message={error}
          type="error"
          showIcon
          className="error-message"
        />
      )}

      <div className="table-wrapper">
        <div className="table-pagination-top">
          <Table
            pagination={paginationConfig}
            onChange={handleTableChange}
            dataSource={[]}
            columns={columns}
            showHeader={false}
            locale={{ emptyText: null }}
            className="pagination-only-table"
          />
        </div>
        <Table
          rowSelection={rowSelection}
          dataSource={onlyTrashed ? filteredArchivedSamples : filteredSamples}
          columns={columns}
          rowKey="id"
          pagination={paginationConfig}
          onChange={handleTableChange}
          locale={{
            emptyText: onlyTrashed
              ? 'No archived samples available'
              : 'No active samples available',
          }}
          className="sample-table"
          rowClassName="table-row"
        />
      </div>

      <ModalSample
        isModalOpen={isModalOpen}
        handleOk={handleModalOk}
        handleCancel={handleModalCancel}
        initialValues={editingSample}
      />

      <ModalFilter
        isFilterModalOpen={isFilterModalOpen}
        handleFilterModalOk={handleFilterModalOk}
        handleFilterModalCancel={handleFilterModalCancel}
        handleClearFilters={handleClearFilters}
        filterForm={filterForm}
      />
    </div>
  );
};

export default SampleTable;