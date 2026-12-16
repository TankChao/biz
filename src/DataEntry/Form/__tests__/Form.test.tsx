import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Form from '../index';
import Item from '../Item';
import { useDiffStatus } from '../hooks/useDiffStatus';
import useForm from '../hooks/useForm';

// ── Mock antd Form ──
const mockUseForm = jest.fn(() => [{}]);
const MockFormItem = ({ children, label, ...rest }: any) => (
  <div data-testid="antd-form-item" data-label={label}>
    {children}
  </div>
);
MockFormItem.useStatus = jest.fn(() => ({ status: '', errors: [] }));

jest.mock('antd', () => {
  const MockForm = React.forwardRef(({ children, ...rest }: any, ref: any) => (
    <form data-testid="antd-form" ref={ref}>
      {children}
    </form>
  ));
  MockForm.displayName = 'MockForm';

  const MockItem = ({ children, label, ...rest }: any) => (
    <div data-testid="antd-form-item" data-label={label}>
      {children}
    </div>
  );
  MockItem.useStatus = jest.fn(() => ({ status: '', errors: [] }));

  Object.assign(MockForm, {
    Item: MockItem,
    List: jest.fn(),
    Provider: jest.fn(),
    useForm: jest.fn(() => [{}]),
    useFormInstance: jest.fn(() => ({})),
    useWatch: jest.fn(),
  });

  return { Form: MockForm };
});

// ══════════════════════════════════════════════════
// Form 组件单元测试
// ══════════════════════════════════════════════════
describe('Form', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ──────────────────────────────────────────────
  // 基础渲染
  // ──────────────────────────────────────────────
  describe('基础渲染', () => {
    it('应正确渲染 antd Form', () => {
      render(
        <Form>
          <div>content</div>
        </Form>
      );
      expect(screen.getByTestId('antd-form')).toBeInTheDocument();
    });

    it('应渲染 children', () => {
      render(
        <Form>
          <div data-testid="child">child content</div>
        </Form>
      );
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });

    it('应支持 ref 转发', () => {
      const ref = React.createRef<any>();
      render(
        <Form ref={ref}>
          <div>content</div>
        </Form>
      );
      expect(ref.current).toBeDefined();
    });
  });

  // ──────────────────────────────────────────────
  // 静态属性
  // ──────────────────────────────────────────────
  describe('静态属性', () => {
    it('Form.Item 应为自定义 Item 组件', () => {
      expect(Form.Item).toBe(Item);
    });

    it('Form.OriginalItem 应为 antd Form.Item', () => {
      expect(Form.OriginalItem).toBeDefined();
    });

    it('Form.useForm 应为自定义 useForm hook', () => {
      expect(Form.useForm).toBe(useForm);
    });

    it('Form.useDiffStatus 应为自定义 useDiffStatus hook', () => {
      expect(Form.useDiffStatus).toBe(useDiffStatus);
    });
  });

  // ──────────────────────────────────────────────
  // antd 静态方法复制
  // ──────────────────────────────────────────────
  describe('antd 静态方法复制', () => {
    it('应复制 antd Form 的静态方法', () => {
      expect(Form.List).toBeDefined();
      expect(Form.Provider).toBeDefined();
    });

    it('不应覆盖自定义 useForm', () => {
      expect(Form.useForm).toBe(useForm);
    });

    it('应复制 useFormInstance', () => {
      expect(Form.useFormInstance).toBeDefined();
    });

    it('应复制 useWatch', () => {
      expect(Form.useWatch).toBeDefined();
    });
  });

  // ──────────────────────────────────────────────
  // Form.Item 渲染
  // ──────────────────────────────────────────────
  describe('Form.Item 渲染', () => {
    it('Form.Item 应正确渲染', () => {
      render(
        <Form>
          <Form.Item label="用户名" name="username">
            <input data-testid="input" />
          </Form.Item>
        </Form>
      );
      expect(screen.getByTestId('antd-form-item')).toBeInTheDocument();
      expect(screen.getByTestId('antd-form-item')).toHaveAttribute('data-label', '用户名');
    });

    it('Form.Item 无 diffType 时应直接渲染 children', () => {
      render(
        <Form>
          <Form.Item label="测试" name="test">
            <span data-testid="child-text">hello</span>
          </Form.Item>
        </Form>
      );
      expect(screen.getByTestId('child-text')).toBeInTheDocument();
    });
  });

  // ──────────────────────────────────────────────
  // Form.OriginalItem
  // ──────────────────────────────────────────────
  describe('Form.OriginalItem', () => {
    it('Form.OriginalItem 应能正常渲染', () => {
      render(
        <Form>
          <Form.OriginalItem label="原始Item" name="original">
            <input data-testid="original-input" />
          </Form.OriginalItem>
        </Form>
      );
      expect(screen.getByTestId('antd-form-item')).toBeInTheDocument();
    });
  });

  // ──────────────────────────────────────────────
  // 类型兼容性
  // ──────────────────────────────────────────────
  describe('类型兼容性', () => {
    it('Form 应支持 antd Form 的 props', () => {
      render(
        <Form
          layout="vertical"
          initialValues={{ name: 'test' }}
          onFinish={(values: any) => {}}
        >
          <div>content</div>
        </Form>
      );
      expect(screen.getByTestId('antd-form')).toBeInTheDocument();
    });
  });
});
