import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';

// ========== Mock 依赖 ==========
let _mockFormItem: any;

// Mock antd
jest.mock('antd', () => {
  const MockForm = React.forwardRef(({ children, ...props }: any, ref: any) => (
    <form data-testid="antd-form" {...props}>{children}</form>
  ));

  const MockFormItem = ({ children, label, name, ...rest }: any) => (
    <div data-testid="antd-form-item" data-name={name} data-label={label}>
      {typeof children === 'function' ? children() : children}
    </div>
  );
  MockFormItem.useStatus = jest.fn().mockReturnValue({ status: undefined, errors: [] });
  _mockFormItem = MockFormItem;

  (MockForm as any).Item = MockFormItem;
  (MockForm as any).List = jest.fn();
  (MockForm as any).Provider = jest.fn();
  (MockForm as any).useForm = jest.fn();
  (MockForm as any).useFormInstance = jest.fn();
  (MockForm as any).useWatch = jest.fn();

  const MockConfigProvider = ({ children }: any) => <div data-testid="config-provider">{children}</div>;
  const MockPopover = ({ content, children, title, placement, trigger }: any) => (
    <div data-testid="popover" data-title={title} data-placement={placement} data-trigger={trigger}>
      {children}
      <div data-testid="popover-content">{typeof content === 'function' ? content() : content}</div>
    </div>
  );

  return {
    Form: MockForm,
    ConfigProvider: MockConfigProvider,
    Popover: MockPopover,
  };
});

// Mock @ant-design/icons
jest.mock('@ant-design/icons', () => ({
  ExclamationCircleFilled: ({ style, ...rest }: any) => (
    <span data-testid="exclamation-icon" style={style} {...rest} />
  ),
}));

// Mock utils/getLabel
jest.mock('../../../utils', () => ({
  getLabel: (value: string, list: any[], defaultLabel: any) => {
    const found = list.find((item: any) => item.value === value);
    return found ? found.label : defaultLabel;
  },
}));

// Mock styles/color
jest.mock('../../../styles/color', () => ({
  COLOR_RED: '#ec3d45',
}));

// ========== 导入被测组件 ==========
import Form from '../index';
import Item from '../Item';
import PopoverChildren from '../Item/PopoverChildren';
import PopoverGroupChildren from '../Item/PopoverGroupChildren';

// ========== 测试开始 ==========

describe('Form 组件', () => {
  describe('基本渲染', () => {
    it('应该正确渲染 antd Form', () => {
      render(<Form />);
      expect(screen.getByTestId('antd-form')).toBeInTheDocument();
    });

    it('应该透传 props 给 antd Form', () => {
      render(<Form layout="horizontal" />);
      const form = screen.getByTestId('antd-form');
      expect(form).toHaveAttribute('layout', 'horizontal');
    });

    it('应该渲染 children', () => {
      render(
        <Form>
          <div data-testid="child">child content</div>
        </Form>
      );
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });
  });

  describe('ref 转发', () => {
    it('应该转发 ref 到底层 Form', () => {
      const ref = React.createRef<any>();
      render(<Form ref={ref} />);
      expect(ref.current).toBeDefined();
    });
  });

  describe('静态方法', () => {
    it('Form.Item 应该是自定义的 Item 组件', () => {
      expect(Form.Item).toBe(Item);
    });

    it('Form.OriginalItem 应该是 antd 原始的 Form.Item', () => {
      expect(Form.OriginalItem).toBe(_mockFormItem);
    });

    it('应该保留 antd Form 的静态方法', () => {
      expect(Form.useForm).toBeDefined();
      expect(Form.useWatch).toBeDefined();
      expect(Form.List).toBeDefined();
      expect(Form.Provider).toBeDefined();
    });
  });
});

describe('Form.Item 组件', () => {
  describe('基本渲染', () => {
    it('没有 diffType 时应直接渲染 children', () => {
      render(
        <Item label="test" name="field1">
          <input data-testid="child-input" />
        </Item>
      );
      expect(screen.getByTestId('antd-form-item')).toBeInTheDocument();
      expect(screen.getByTestId('child-input')).toBeInTheDocument();
    });

    it('应该透传 FormItemProps 给 antd Form.Item', () => {
      render(
        <Item label="用户名" name="username" required>
          <input />
        </Item>
      );
      const item = screen.getByTestId('antd-form-item');
      expect(item).toHaveAttribute('data-label', '用户名');
      expect(item).toHaveAttribute('data-name', 'username');
    });
  });

  describe('diffType 分发', () => {
    it('diffType 为 "value" 时应渲染 PopoverChildren', () => {
      render(
        <Item diffType="value" beforeValue="old" value="new" name="field1">
          <input data-testid="diff-input" />
        </Item>
      );
      expect(screen.getByTestId('diff-input')).toBeInTheDocument();
    });

    it('diffType 为 "transcode" 时应渲染 PopoverChildren', () => {
      render(
        <Item diffType="transcode" beforeValue="old" value="new" name="field1" transList={[{ value: 'new', label: '新值' }]}>
          <input data-testid="trans-input" />
        </Item>
      );
      expect(screen.getByTestId('trans-input')).toBeInTheDocument();
    });

    it('diffType 为 "group" 时应渲染 PopoverGroupChildren', () => {
      render(
        <Item diffType="group" name="group1">
          <div data-testid="group-child">group content</div>
        </Item>
      );
      expect(screen.getByTestId('group-child')).toBeInTheDocument();
    });

    it('diffType 为 "groupValue" 时应渲染 PopoverGroupChildren', () => {
      render(
        <Item diffType="groupValue" beforeValue="old" value="new" name="field1">
          <input data-testid="gv-input" />
        </Item>
      );
      expect(screen.getByTestId('gv-input')).toBeInTheDocument();
    });

    it('diffType 为 "groupTranscode" 时应渲染 PopoverGroupChildren', () => {
      render(
        <Item diffType="groupTranscode" beforeValue="old" value="new" name="field1">
          <input data-testid="gt-input" />
        </Item>
      );
      expect(screen.getByTestId('gt-input')).toBeInTheDocument();
    });
  });

  describe('useStatus', () => {
    it('应该暴露 useStatus 方法', () => {
      expect(Item.useStatus).toBeDefined();
    });
  });
});

describe('PopoverChildren 组件', () => {
  // 抑制 React 受控组件警告（value 被 cloneElement 传递给 input 时产生）
  let consoleErrorSpy: jest.SpyInstance;
  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });
  describe('diff 检测', () => {
    it('value 和 beforeValue 不同时应显示警告图标', () => {
      render(
        <PopoverChildren diffType="value" value="new" beforeValue="old" namePath="field1">
          <input data-testid="child" />
        </PopoverChildren>
      );
      expect(screen.getByTestId('exclamation-icon')).toBeInTheDocument();
    });

    it('value 和 beforeValue 相同时不应显示警告图标', () => {
      render(
        <PopoverChildren diffType="value" value="same" beforeValue="same" namePath="field1">
          <input data-testid="child" />
        </PopoverChildren>
      );
      expect(screen.queryByTestId('exclamation-icon')).not.toBeInTheDocument();
    });

    it('自定义 valueAreEqual 返回 true 时不应显示图标', () => {
      const customEqual = jest.fn().mockReturnValue(true);
      render(
        <PopoverChildren diffType="value" value="a" beforeValue="b" valueAreEqual={customEqual} namePath="field1">
          <input data-testid="child" />
        </PopoverChildren>
      );
      expect(screen.queryByTestId('exclamation-icon')).not.toBeInTheDocument();
      expect(customEqual).toHaveBeenCalledWith('a', 'b');
    });

    it('自定义 valueAreEqual 返回 false 时应显示图标', () => {
      const customEqual = jest.fn().mockReturnValue(false);
      render(
        <PopoverChildren diffType="value" value="a" beforeValue="a" valueAreEqual={customEqual} namePath="field1">
          <input data-testid="child" />
        </PopoverChildren>
      );
      expect(screen.getByTestId('exclamation-icon')).toBeInTheDocument();
    });

    it('没有 diffType 时不应显示图标', () => {
      render(
        <PopoverChildren value="new" beforeValue="old" namePath="field1">
          <input data-testid="child" />
        </PopoverChildren>
      );
      expect(screen.queryByTestId('exclamation-icon')).not.toBeInTheDocument();
    });
  });

  describe('diffType 为 "value"', () => {
    it('Popover 内容应直接显示原始值', () => {
      render(
        <PopoverChildren
          diffType="value"
          value="新值"
          beforeValue="旧值"
          beforeTitle="修改前"
          afterTitle="修改后"
          namePath="field1"
        >
          <input data-testid="child" />
        </PopoverChildren>
      );
      const popoverContent = screen.getByTestId('popover-content');
      expect(popoverContent).toHaveTextContent('旧值');
      expect(popoverContent).toHaveTextContent('新值');
    });

    it('Popover 应显示 beforeTitle 和 afterTitle', () => {
      render(
        <PopoverChildren
          diffType="value"
          value="新值"
          beforeValue="旧值"
          beforeTitle="原始值"
          afterTitle="当前值"
          namePath="field1"
        >
          <input data-testid="child" />
        </PopoverChildren>
      );
      const popoverContent = screen.getByTestId('popover-content');
      expect(popoverContent).toHaveTextContent('原始值');
      expect(popoverContent).toHaveTextContent('当前值');
    });
  });

  describe('diffType 为 "transcode"', () => {
    it('应使用 transList 转换显示值', () => {
      const transList = [
        { value: '1', label: '启用' },
        { value: '0', label: '禁用' },
      ];
      render(
        <PopoverChildren
          diffType="transcode"
          value="1"
          beforeValue="0"
          transList={transList}
          beforeTitle="修改前"
          afterTitle="修改后"
          namePath="field1"
        >
          <input data-testid="child" />
        </PopoverChildren>
      );
      const popoverContent = screen.getByTestId('popover-content');
      expect(popoverContent).toHaveTextContent('禁用');
      expect(popoverContent).toHaveTextContent('启用');
    });

    it('transList 未匹配时应显示原始值', () => {
      const transList = [
        { value: '1', label: '启用' },
      ];
      render(
        <PopoverChildren
          diffType="transcode"
          value="99"
          beforeValue="88"
          transList={transList}
          namePath="field1"
        >
          <input data-testid="child" />
        </PopoverChildren>
      );
      const popoverContent = screen.getByTestId('popover-content');
      expect(popoverContent).toHaveTextContent('88');
      expect(popoverContent).toHaveTextContent('99');
    });

    it('应使用 transNode 自定义渲染', () => {
      const TransNode = (props: any) => (
        <span data-testid={'trans-node-' + props.type}>{'自定义:' + props.value}</span>
      );
      render(
        <PopoverChildren
          diffType="transcode"
          value="new"
          beforeValue="old"
          transNode={TransNode}
          namePath="field1"
        >
          <input data-testid="child" />
        </PopoverChildren>
      );
      expect(screen.getByTestId('trans-node-beforeValue')).toBeInTheDocument();
      expect(screen.getByTestId('trans-node-value')).toBeInTheDocument();
    });
  });

  describe('children 克隆', () => {
    it('应将额外 props 传递给 children', () => {
      const ChildComponent = (props: any) => <input data-testid="cloned" data-value={props.value} />;
      render(
        <PopoverChildren diffType="value" value="test-value" beforeValue="old" namePath="field1">
          <ChildComponent />
        </PopoverChildren>
      );
      const cloned = screen.getByTestId('cloned');
      expect(cloned).toHaveAttribute('data-value', 'test-value');
    });
  });

  describe('样式', () => {
    it('警告图标应使用红色样式', () => {
      render(
        <PopoverChildren diffType="value" value="new" beforeValue="old" namePath="field1">
          <input />
        </PopoverChildren>
      );
      const icon = screen.getByTestId('exclamation-icon');
      expect(icon).toHaveStyle({ color: '#ec3d45' });
    });
  });
});

describe('PopoverGroupChildren 组件', () => {
  // 抑制 React 受控组件警告
  let consoleErrorSpy: jest.SpyInstance;
  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });
  describe('基本渲染', () => {
    it('diffType 为 "group" 时应渲染 children 和 Context Provider', () => {
      render(
        <PopoverGroupChildren diffType="group" namePath="group1">
          <div data-testid="group-content">group</div>
        </PopoverGroupChildren>
      );
      expect(screen.getByTestId('group-content')).toBeInTheDocument();
    });

    it('diffType 不为 "group" 时不应使用 Context Provider', () => {
      render(
        <PopoverGroupChildren diffType="groupValue" value="new" beforeValue="old" namePath="field1">
          <input data-testid="child" />
        </PopoverGroupChildren>
      );
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });
  });

  describe('group diff 检测', () => {
    it('初始状态 groupValue 为空时不应显示图标', () => {
      render(
        <PopoverGroupChildren diffType="group" namePath="group1">
          <div data-testid="group-parent">parent</div>
        </PopoverGroupChildren>
      );
      expect(screen.queryByTestId('exclamation-icon')).not.toBeInTheDocument();
    });
  });

  describe('groupValue/groupTranscode 注册', () => {
    it('diffType 为 "groupValue" 时应注册到父级 context', () => {
      const TestWrapper = () => (
        <PopoverGroupChildren diffType="group" namePath="group1">
          <PopoverGroupChildren diffType="groupValue" value="new" beforeValue="old" namePath="child1">
            <input data-testid="child-input" />
          </PopoverGroupChildren>
        </PopoverGroupChildren>
      );
      render(<TestWrapper />);
      expect(screen.getByTestId('child-input')).toBeInTheDocument();
    });

    it('diffType 为 "groupTranscode" 时应注册到父级 context', () => {
      const TestWrapper = () => (
        <PopoverGroupChildren diffType="group" namePath="group1">
          <PopoverGroupChildren diffType="groupTranscode" value="new" beforeValue="old" namePath="child1">
            <input data-testid="child-input" />
          </PopoverGroupChildren>
        </PopoverGroupChildren>
      );
      render(<TestWrapper />);
      expect(screen.getByTestId('child-input')).toBeInTheDocument();
    });
  });

  describe('namePath 处理', () => {
    it('namePath 为数组时应正确处理', () => {
      render(
        <PopoverGroupChildren diffType="groupValue" value="new" beforeValue="old" namePath={['field', 'sub']}>
          <input data-testid="child" />
        </PopoverGroupChildren>
      );
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });

    it('namePath 为字符串时应正确处理', () => {
      render(
        <PopoverGroupChildren diffType="groupValue" value="new" beforeValue="old" namePath="field1">
          <input data-testid="child" />
        </PopoverGroupChildren>
      );
      expect(screen.getByTestId('child')).toBeInTheDocument();
    });
  });

  describe('children 克隆', () => {
    it('应将额外 props 传递给 children', () => {
      const ChildComponent = (props: any) => <input data-testid="cloned" data-value={props.value} />;
      render(
        <PopoverGroupChildren diffType="groupValue" value="test-value" beforeValue="old" namePath="field1">
          <ChildComponent />
        </PopoverGroupChildren>
      );
      const cloned = screen.getByTestId('cloned');
      expect(cloned).toHaveAttribute('data-value', 'test-value');
    });
  });
});

describe('Form 组件集成测试', () => {
  it('使用 Form.Item 应渲染自定义 Item', () => {
    render(
      <Form>
        <Form.Item label="字段1" name="field1">
          <input data-testid="form-input" />
        </Form.Item>
      </Form>
    );
    expect(screen.getByTestId('antd-form')).toBeInTheDocument();
    expect(screen.getByTestId('antd-form-item')).toBeInTheDocument();
    expect(screen.getByTestId('form-input')).toBeInTheDocument();
  });

  it('使用 Form.Item 带 diffType="value" 应显示 diff 功能', () => {
    const CustomItem = Form.Item as any;
    render(
      <Form>
        <CustomItem
          label="字段1"
          name="field1"
          diffType="value"
          value="新值"
          beforeValue="旧值"
          beforeTitle="修改前"
          afterTitle="修改后"
        >
          <input data-testid="diff-input" />
        </CustomItem>
      </Form>
    );
    expect(screen.getByTestId('diff-input')).toBeInTheDocument();
    expect(screen.getByTestId('exclamation-icon')).toBeInTheDocument();
  });

  it('使用 Form.Item 不带 diffType 不应显示 diff 图标', () => {
    render(
      <Form>
        <Form.Item label="字段1" name="field1">
          <input data-testid="normal-input" />
        </Form.Item>
      </Form>
    );
    expect(screen.getByTestId('normal-input')).toBeInTheDocument();
    expect(screen.queryByTestId('exclamation-icon')).not.toBeInTheDocument();
  });

  it('使用 Form.OriginalItem 应使用 antd 原始 Item', () => {
    const OriginalItem = Form.OriginalItem as any;
    render(
      <Form>
        <OriginalItem label="原始字段" name="original">
          <input data-testid="original-input" />
        </OriginalItem>
      </Form>
    );
    expect(screen.getByTestId('antd-form-item')).toBeInTheDocument();
    expect(screen.getByTestId('original-input')).toBeInTheDocument();
  });
});