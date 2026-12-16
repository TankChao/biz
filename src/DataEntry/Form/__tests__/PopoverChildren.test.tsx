import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// ── Mock antd ──
const mockSetDiffStatus = jest.fn();
const MockFormItem = ({ children }: any) => <div>{children}</div>;
MockFormItem.useStatus = jest.fn(() => ({ status: '', errors: [] }));

jest.mock('antd', () => {
  const MockForm = ({ children }: any) => <div>{children}</div>;
  const MockPopover = ({ children, content, title }: any) => (
    <div data-testid="popover">
      <div data-testid="popover-title">{title}</div>
      <div data-testid="popover-content">{typeof content === 'function' ? content() : content}</div>
      <div data-testid="popover-trigger">{children}</div>
    </div>
  );
  Object.assign(MockForm, {
    Item: MockFormItem,
    useFormInstance: jest.fn(() => ({
      __setDiffStatus: mockSetDiffStatus,
    })),
    useForm: jest.fn(() => [{}]),
  });
  return { 
    Form: MockForm,
    Popover: MockPopover,
  };
});

// ── Mock @ant-design/icons ──
jest.mock('@ant-design/icons', () => ({
  ExclamationCircleFilled: (props: any) => <span data-testid="exclamation-icon" {...props} />,
}));

// ── Mock utils ──
jest.mock('../../../utils', () => ({
  getLabel: jest.fn((value: any, list: any, defaultLabel: any) => {
    const item = list.find((i: any) => i.value === value);
    return item ? item.label : defaultLabel;
  }),
}));

// ── Mock styles/color ──
jest.mock('../../../styles/color', () => ({
  COLOR_RED: '#ec3d45',
}));

import PopoverChildren from '../Item/PopoverChildren';

// ══════════════════════════════════════════════════
// PopoverChildren 单元测试
// ══════════════════════════════════════════════════
describe('PopoverChildren', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ──────────────────────────────────────────────
  // openDiff 逻辑
  // ──────────────────────────────────────────────
  describe('openDiff 判断逻辑', () => {
    it('value !== beforeValue 时 openDiff 应为 true，显示 Popover', () => {
      render(
        <PopoverChildren diffType="value" value="new" beforeValue="old" id="field1">
          <div data-testid="child-input">input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover')).toBeInTheDocument();
    });

    it('value === beforeValue 时 openDiff 应为 false，不显示 Popover', () => {
      render(
        <PopoverChildren diffType="value" value="same" beforeValue="same" id="field2">
          <div data-testid="child-input">input</div>
        </PopoverChildren>
      );
      expect(screen.queryByTestId('popover')).not.toBeInTheDocument();
    });

    it('valueAreEqual 返回 false 时 openDiff 应为 true', () => {
      const valueAreEqual = jest.fn(() => false);
      render(
        <PopoverChildren
          diffType="value"
          value="objA" beforeValue="objB"
          valueAreEqual={valueAreEqual}
          id="field3"
        >
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover')).toBeInTheDocument();
      expect(valueAreEqual).toHaveBeenCalledWith('objA', 'objB');
    });

    it('valueAreEqual 返回 true 时 openDiff 应为 false', () => {
      const valueAreEqual = jest.fn(() => true);
      render(
        <PopoverChildren
          diffType="value"
          value="a"
          beforeValue="b"
          valueAreEqual={valueAreEqual}
          id="field4"
        >
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.queryByTestId('popover')).not.toBeInTheDocument();
    });

    it('diffType 为 transcode 时也应判断 openDiff', () => {
      render(
        <PopoverChildren diffType="transcode" value="2" beforeValue="1" id="field5">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover')).toBeInTheDocument();
    });

    it('diffType 不在 [value, transcode] 中时 openDiff 应为 false', () => {
      render(
        <PopoverChildren diffType="group" value="new" beforeValue="old" id="field6">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.queryByTestId('popover')).not.toBeInTheDocument();
    });

    it('diffType 为 undefined 时 openDiff 应为 false', () => {
      render(
        <PopoverChildren value="new" beforeValue="old" id="field6b">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.queryByTestId('popover')).not.toBeInTheDocument();
    });

    it('value 为 null 和 beforeValue 为 undefined 时应判断为不同', () => {
      render(
        <PopoverChildren diffType="value" value={null} beforeValue={undefined} id="field6c">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover')).toBeInTheDocument();
    });

    it('value 和 beforeValue 都为 0 时应判断为相同', () => {
      render(
        <PopoverChildren diffType="value" value={0} beforeValue={0} id="field6d">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.queryByTestId('popover')).not.toBeInTheDocument();
    });

    it('value 为 0 和 beforeValue 为 "" 时应判断为不同（!==）', () => {
      render(
        <PopoverChildren diffType="value" value={0} beforeValue="" id="field6e">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover')).toBeInTheDocument();
    });
  });

  // ──────────────────────────────────────────────
  // hideDiff 控制
  // ──────────────────────────────────────────────
  describe('hideDiff 控制', () => {
    it('openDiff 为 true 且 hideDiff 为 false 时应显示 Popover 和 icon', () => {
      render(
        <PopoverChildren diffType="value" value="new" beforeValue="old" hideDiff={false} id="field7">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover')).toBeInTheDocument();
      expect(screen.getByTestId('exclamation-icon')).toBeInTheDocument();
    });

    it('openDiff 为 true 但 hideDiff 为 true 时不应显示 Popover', () => {
      render(
        <PopoverChildren diffType="value" value="new" beforeValue="old" hideDiff={true} id="field8">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.queryByTestId('popover')).not.toBeInTheDocument();
      expect(screen.queryByTestId('exclamation-icon')).not.toBeInTheDocument();
    });

    it('openDiff 为 false 时无论 hideDiff 如何都不显示 Popover', () => {
      render(
        <PopoverChildren diffType="value" value="same" beforeValue="same" hideDiff={false} id="field9">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.queryByTestId('popover')).not.toBeInTheDocument();
    });
  });

  // ──────────────────────────────────────────────
  // form.__setDiffStatus 调用
  // ──────────────────────────────────────────────
  describe('form.__setDiffStatus 调用', () => {
    it('openDiff 为 true 时应调用 __setDiffStatus(id, true)', () => {
      render(
        <PopoverChildren diffType="value" value="new" beforeValue="old" id="testField">
          <div>input</div>
        </PopoverChildren>
      );
      expect(mockSetDiffStatus).toHaveBeenCalledWith('testField', true);
    });

    it('openDiff 为 false 时应调用 __setDiffStatus(id, false)', () => {
      render(
        <PopoverChildren diffType="value" value="same" beforeValue="same" id="testField2">
          <div>input</div>
        </PopoverChildren>
      );
      expect(mockSetDiffStatus).toHaveBeenCalledWith('testField2', false);
    });

    it('无 id 时不应调用 __setDiffStatus', () => {
      render(
        <PopoverChildren diffType="value" value="new" beforeValue="old">
          <div>input</div>
        </PopoverChildren>
      );
      expect(mockSetDiffStatus).not.toHaveBeenCalled();
    });

    it('diffType 不在 [value, transcode] 中时不应调用 __setDiffStatus', () => {
      render(
        <PopoverChildren diffType="group" value="new" beforeValue="old" id="groupField">
          <div>input</div>
        </PopoverChildren>
      );
      expect(mockSetDiffStatus).not.toHaveBeenCalled();
    });
  });

  // ──────────────────────────────────────────────
  // GetLabel 渲染逻辑
  // ──────────────────────────────────────────────
  describe('GetLabel 渲染', () => {
    it('diffType="value" 时应直接渲染 value 和 beforeValue', () => {
      render(
        <PopoverChildren diffType="value" value="testValue" beforeValue="testBefore" id="field10">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover-content')).toHaveTextContent('testValue');
      expect(screen.getByTestId('popover-content')).toHaveTextContent('testBefore');
    });

    it('diffType="transcode" 且有 transList 时应使用 getLabel 转换', () => {
      const transList = [
        { value: '1', label: 'One' },
        { value: '2', label: 'Two' },
      ];
      render(
        <PopoverChildren diffType="transcode" value="2" beforeValue="1" transList={transList} id="field11">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover-content')).toHaveTextContent('Two');
      expect(screen.getByTestId('popover-content')).toHaveTextContent('One');
    });

    it('diffType="transcode" 且有 transNode 时应渲染 TransNode 组件', () => {
      const TransNode = ({ type, value }: any) => (
        <span data-testid={`transnode-${type}`}>Trans: {value}</span>
      );
      render(
        <PopoverChildren diffType="transcode" value="val" beforeValue="before" transNode={TransNode} id="field12">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('transnode-value')).toHaveTextContent('Trans: val');
      expect(screen.getByTestId('transnode-beforeValue')).toHaveTextContent('Trans: before');
    });

    it('diffType="transcode" 且无 transList/transNode 时应返回原始 value', () => {
      render(
        <PopoverChildren diffType="transcode" value="rawValue" beforeValue="rawBefore" id="field13">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover-content')).toHaveTextContent('rawValue');
      expect(screen.getByTestId('popover-content')).toHaveTextContent('rawBefore');
    });

    it('transList 中找不到匹配时应返回 defaultLabel（即 value 本身）', () => {
      const transList = [{ value: '1', label: 'One' }];
      render(
        <PopoverChildren diffType="transcode" value="999" beforeValue="888" transList={transList} id="field14">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover-content')).toHaveTextContent('999');
      expect(screen.getByTestId('popover-content')).toHaveTextContent('888');
    });

    it('transNode 优先于 transList', () => {
      const TransNode = ({ type, value }: any) => (
        <span data-testid={`priority-${type}`}>Node: {value}</span>
      );
      const transList = [{ value: 'val', label: 'FromList' }];
      render(
        <PopoverChildren
          diffType="transcode"
          value="val"
          beforeValue="before"
          transNode={TransNode}
          transList={transList}
          id="field14b"
        >
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('priority-value')).toHaveTextContent('Node: val');
      expect(screen.queryByText('FromList')).not.toBeInTheDocument();
    });

    it('diffType="value" 时 value 为数字应正确渲染', () => {
      render(
        <PopoverChildren diffType="value" value={42} beforeValue={0} id="field14c">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover-content')).toHaveTextContent('42');
      expect(screen.getByTestId('popover-content')).toHaveTextContent('0');
    });
  });

  // ──────────────────────────────────────────────
  // children 克隆
  // ──────────────────────────────────────────────
  describe('children 克隆', () => {
    it('应将 rest props（value, id 等）传递给 children', () => {
      const ChildComponent = (props: any) => (
        <div data-testid="child" data-value={props.value} data-id={props.id}>child</div>
      );
      render(
        <PopoverChildren diffType="value" value="testVal" beforeValue="testBefore" id="testId">
          <ChildComponent />
        </PopoverChildren>
      );
      expect(screen.getByTestId('child')).toHaveAttribute('data-value', 'testVal');
      expect(screen.getByTestId('child')).toHaveAttribute('data-id', 'testId');
    });

    it('children 应被正确渲染在容器中', () => {
      render(
        <PopoverChildren diffType="value" value="new" beforeValue="old" id="field15">
          <div data-testid="div-child">Div Content</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('div-child')).toBeInTheDocument();
    });

    it('容器应使用 flex 布局', () => {
      const { container } = render(
        <PopoverChildren diffType="value" value="new" beforeValue="old" id="field15b">
          <div>input</div>
        </PopoverChildren>
      );
      const outerDiv = container.firstChild as HTMLElement;
      expect(outerDiv.style.display).toBe('flex');
      expect(outerDiv.style.alignItems).toBe('center');
    });
  });

  // ──────────────────────────────────────────────
  // Content 组件
  // ──────────────────────────────────────────────
  describe('Content 组件', () => {
    it('应显示 beforeTitle 和 afterTitle', () => {
      render(
        <PopoverChildren
          diffType="value"
          value="new"
          beforeValue="old"
          beforeTitle="原值："
          afterTitle="现值："
          id="field16"
        >
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover-content')).toHaveTextContent('原值：');
      expect(screen.getByTestId('popover-content')).toHaveTextContent('现值：');
    });

    it('Popover title 应为 "提示"', () => {
      render(
        <PopoverChildren diffType="value" value="new" beforeValue="old" id="field17">
          <div>input</div>
        </PopoverChildren>
      );
      expect(screen.getByTestId('popover-title')).toHaveTextContent('提示');
    });

    it('afterTitle 对应的值应使用红色样式', () => {
      const { container } = render(
        <PopoverChildren diffType="value" value="new" beforeValue="old" id="field17b">
          <div>input</div>
        </PopoverChildren>
      );
      const redDiv = container.querySelector('[style*="color"]');
      expect(redDiv).toBeTruthy();
    });
  });
});


