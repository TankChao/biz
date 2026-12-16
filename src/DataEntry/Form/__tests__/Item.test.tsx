import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Item from '../Item';
import Form from '../index';

// ── Mock PopoverChildren ──
jest.mock('../Item/PopoverChildren', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="popover-children" data-diff-type={props.diffType} data-hide-diff={String(props.hideDiff)}>
      <span data-testid="popover-before-title">{String(props.beforeTitle)}</span>
      <span data-testid="popover-after-title">{String(props.afterTitle)}</span>
      {props.children}
    </div>
  ),
}));

// ── Mock PopoverGroupChildren ──
jest.mock('../Item/PopoverGroupChildren', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="popover-group-children" data-diff-type={props.diffType} data-hide-diff={String(props.hideDiff)}>
      <span data-testid="group-before-title">{String(props.beforeTitle)}</span>
      <span data-testid="group-after-title">{String(props.afterTitle)}</span>
      {props.children}
    </div>
  ),
}));

// ── Mock antd Form ──
jest.mock('antd', () => {
  const FormItem = ({ children, label, ...rest }: any) => (
    <div data-testid="form-item" data-label={label}>
      {children}
    </div>
  );
  FormItem.useStatus = jest.fn(() => ({ status: '', errors: [] }));
  return {
    Form: Object.assign(
      ({ children, ...rest }: any) => <form data-testid="antd-form">{children}</form>,
      {
        Item: FormItem,
        useForm: jest.fn(() => [{}]),
        useFormInstance: jest.fn(() => ({
          __setDiffStatus: jest.fn(),
          __subscribeDiffStatus: jest.fn(),
          getFieldDiffStatus: jest.fn(),
          getFieldsDiffStatus: jest.fn(),
        })),
      }
    ),
  };
});

// ══════════════════════════════════════════════════
// Item 组件单元测试
// ══════════════════════════════════════════════════
describe('Item', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ──────────────────────────────────────────────
  // 基础渲染
  // ──────────────────────────────────────────────
  describe('基础渲染', () => {
    it('无 diffType 时应直接渲染 children', () => {
      render(
        <Item label="用户名" name="username">
          <input data-testid="input" />
        </Item>
      );
      expect(screen.getByTestId('form-item')).toBeInTheDocument();
      expect(screen.getByTestId('input')).toBeInTheDocument();
      expect(screen.queryByTestId('popover-children')).not.toBeInTheDocument();
      expect(screen.queryByTestId('popover-group-children')).not.toBeInTheDocument();
    });

    it('应将 label 传递给 Form.Item', () => {
      render(
        <Item label="测试标签" name="test">
          <input />
        </Item>
      );
      expect(screen.getByTestId('form-item')).toHaveAttribute('data-label', '测试标签');
    });

    it('应渲染 antd Form.Item 包裹', () => {
      render(
        <Item name="field">
          <span>content</span>
        </Item>
      );
      expect(screen.getByTestId('form-item')).toBeInTheDocument();
    });
  });

  // ──────────────────────────────────────────────
  // diffType = 'value' / 'transcode' → PopoverChildren
  // ──────────────────────────────────────────────
  describe('diffType 为 value/transcode（PopoverChildren）', () => {
    it('diffType="value" 应渲染 PopoverChildren', () => {
      render(
        <Item diffType="value" name="field" beforeValue="old" value="new" id="field">
          <input />
        </Item>
      );
      expect(screen.getByTestId('popover-children')).toBeInTheDocument();
      expect(screen.getByTestId('popover-children')).toHaveAttribute('data-diff-type', 'value');
    });

    it('diffType="transcode" 应渲染 PopoverChildren', () => {
      render(
        <Item diffType="transcode" name="field" beforeValue="1" value="2" id="field">
          <input />
        </Item>
      );
      expect(screen.getByTestId('popover-children')).toBeInTheDocument();
      expect(screen.getByTestId('popover-children')).toHaveAttribute('data-diff-type', 'transcode');
    });

    it('显式传入 beforeTitle/afterTitle 应正确传递给 PopoverChildren', () => {
      render(
        <Item
          diffType="value"
          name="field"
          beforeValue="old"
          value="new"
          id="field"
          beforeTitle="原始值："
          afterTitle="当前值："
        >
          <input />
        </Item>
      );
      expect(screen.getByTestId('popover-before-title')).toHaveTextContent('原始值：');
      expect(screen.getByTestId('popover-after-title')).toHaveTextContent('当前值：');
    });

    it('自定义 beforeTitle/afterTitle 应覆盖默认值', () => {
      render(
        <Item
          diffType="value"
          name="field"
          beforeValue="old"
          value="new"
          id="field"
          beforeTitle="Before:"
          afterTitle="After:"
        >
          <input />
        </Item>
      );
      expect(screen.getByTestId('popover-before-title')).toHaveTextContent('Before:');
      expect(screen.getByTestId('popover-after-title')).toHaveTextContent('After:');
    });

    it('hideDiff 应传递给 PopoverChildren', () => {
      render(
        <Item diffType="value" name="field" beforeValue="old" value="new" id="field" hideDiff>
          <input />
        </Item>
      );
      expect(screen.getByTestId('popover-children')).toHaveAttribute('data-hide-diff', 'true');
    });

    it('hideDiff 为 false 时应正确传递', () => {
      render(
        <Item diffType="value" name="field" beforeValue="old" value="new" id="field" hideDiff={false}>
          <input />
        </Item>
      );
      expect(screen.getByTestId('popover-children')).toHaveAttribute('data-hide-diff', 'false');
    });
  });

  // ──────────────────────────────────────────────
  // diffType = 'group' / 'groupValue' / 'groupTranscode' → PopoverGroupChildren
  // ──────────────────────────────────────────────
  describe('diffType 为 group 系列（PopoverGroupChildren）', () => {
    it('diffType="group" 应渲染 PopoverGroupChildren', () => {
      render(
        <Item diffType="group" name="group" id="group">
          <div>group content</div>
        </Item>
      );
      expect(screen.getByTestId('popover-group-children')).toBeInTheDocument();
      expect(screen.getByTestId('popover-group-children')).toHaveAttribute('data-diff-type', 'group');
    });

    it('diffType="groupValue" 应渲染 PopoverGroupChildren', () => {
      render(
        <Item diffType="groupValue" name="gv" id="gv" beforeValue="old" value="new">
          <div>content</div>
        </Item>
      );
      expect(screen.getByTestId('popover-group-children')).toBeInTheDocument();
      expect(screen.getByTestId('popover-group-children')).toHaveAttribute('data-diff-type', 'groupValue');
    });

    it('diffType="groupTranscode" 应渲染 PopoverGroupChildren', () => {
      render(
        <Item diffType="groupTranscode" name="gt" id="gt" beforeValue="1" value="2">
          <div>content</div>
        </Item>
      );
      expect(screen.getByTestId('popover-group-children')).toBeInTheDocument();
      expect(screen.getByTestId('popover-group-children')).toHaveAttribute('data-diff-type', 'groupTranscode');
    });

    it('group 类型显式传入 beforeTitle/afterTitle 应正确传递', () => {
      render(
        <Item diffType="group" name="group" id="group" beforeTitle="原始值：" afterTitle="当前值：">
          <div>content</div>
        </Item>
      );
      expect(screen.getByTestId('group-before-title')).toHaveTextContent('原始值：');
      expect(screen.getByTestId('group-after-title')).toHaveTextContent('当前值：');
    });

    it('group 类型 hideDiff 应传递', () => {
      render(
        <Item diffType="group" name="group" id="group" hideDiff>
          <div>content</div>
        </Item>
      );
      expect(screen.getByTestId('popover-group-children')).toHaveAttribute('data-hide-diff', 'true');
    });

    it('group 类型 hideDiff 为 false 时应正确传递', () => {
      render(
        <Item diffType="group" name="group" id="group" hideDiff={false}>
          <div>content</div>
        </Item>
      );
      expect(screen.getByTestId('popover-group-children')).toHaveAttribute('data-hide-diff', 'false');
    });
  });

  // ──────────────────────────────────────────────
  // defaultProps
  // ──────────────────────────────────────────────
  describe('defaultProps', () => {
    it('hideDiff 默认值应为 false', () => {
      expect(Item.defaultProps?.hideDiff).toBe(false);
    });

    it('afterTitle 默认值应为 "当前值："', () => {
      expect(Item.defaultProps?.afterTitle).toBe('当前值：');
    });

    it('beforeTitle 默认值应为 "原始值："', () => {
      expect(Item.defaultProps?.beforeTitle).toBe('原始值：');
    });
  });

  // ──────────────────────────────────────────────
  // useStatus 静态属性
  // ──────────────────────────────────────────────
  describe('静态属性', () => {
    it('Item.useStatus 应存在', () => {
      expect(Item.useStatus).toBeDefined();
    });
  });

  // ──────────────────────────────────────────────
  // 其他 Form.Item 属性透传
  // ──────────────────────────────────────────────
  describe('属性透传', () => {
    it('应透传 Form.Item 的标准属性（如 name, label 等）', () => {
      render(
        <Item name="username" label="用户名">
          <input />
        </Item>
      );
      const formItem = screen.getByTestId('form-item');
      expect(formItem).toHaveAttribute('data-label', '用户名');
    });

    it('diff 相关属性不应透传给 Form.Item', () => {
      // 通过不报错来验证 diff 属性被正确解构
      render(
        <Item
          diffType="value"
          beforeValue="old"
          value="new"
          valueAreEqual={(a: any, b: any) => a === b}
          transList={[{ value: '1', label: 'One' }]}
          id="field"
          name="field"
          label="Field"
        >
          <input />
        </Item>
      );
      expect(screen.getByTestId('form-item')).toBeInTheDocument();
      expect(screen.getByTestId('popover-children')).toBeInTheDocument();
    });

    it('children 应正确传递给内部组件', () => {
      render(
        <Item diffType="value" name="field" beforeValue="old" value="new" id="field">
          <input data-testid="my-input" />
        </Item>
      );
      expect(screen.getByTestId('my-input')).toBeInTheDocument();
    });
  });
});
