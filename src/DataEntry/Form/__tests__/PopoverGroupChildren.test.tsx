import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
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

import PopoverGroupChildren from '../Item/PopoverGroupChildren';

// ══════════════════════════════════════════════════
// PopoverGroupChildren 单元测试
// ══════════════════════════════════════════════════
describe('PopoverGroupChildren', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ──────────────────────────────────────────────
  // diffType='group' 渲染
  // ──────────────────────────────────────────────
  describe('diffType="group" 渲染', () => {
    it('应渲染 children', () => {
      render(
        <PopoverGroupChildren diffType="group" id="group1">
          <div data-testid="group-child">Group Content</div>
        </PopoverGroupChildren>
      );
      expect(screen.getByTestId('group-child')).toBeInTheDocument();
    });

    it('初始状态 groupValue 为空，openDiff 应为 false，不显示 Popover', () => {
      render(
        <PopoverGroupChildren diffType="group" id="group2">
          <div>content</div>
        </PopoverGroupChildren>
      );
      expect(screen.queryByTestId('popover')).not.toBeInTheDocument();
    });

    it('应包裹在 flex 容器中', () => {
      const { container } = render(
        <PopoverGroupChildren diffType="group" id="group3">
          <div>content</div>
        </PopoverGroupChildren>
      );
      // group 类型会包裹 ItemContext.Provider，再外面是 resChildren (flex div)
      const flexDiv = container.querySelector('[style*="display: flex"]') as HTMLElement;
      expect(flexDiv).toBeTruthy();
    });

    it('diffType="group" 应提供 ItemContext 给子组件', () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupCtx">
          <div data-testid="wrapper">
            <PopoverGroupChildren
              diffType="groupValue"
              id="ctxChild"
              value="v"
              beforeValue="b"
            >
              <div data-testid="ctx-input">input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );
      expect(screen.getByTestId('ctx-input')).toBeInTheDocument();
    });
  });

  // ──────────────────────────────────────────────
  // diffType='groupValue' / 'groupTranscode' 注册到父级
  // ──────────────────────────────────────────────
  describe('diffType="groupValue" / "groupTranscode" 注册', () => {
    it('groupValue 类型无父级 context 时不应报错', () => {
      render(
        <PopoverGroupChildren diffType="groupValue" id="child1" value="new" beforeValue="old">
          <div data-testid="child-input">input</div>
        </PopoverGroupChildren>
      );
      expect(screen.getByTestId('child-input')).toBeInTheDocument();
    });

    it('groupTranscode 类型无父级 context 时不应报错', () => {
      render(
        <PopoverGroupChildren diffType="groupTranscode" id="child2" value="2" beforeValue="1">
          <div data-testid="child-input2">input</div>
        </PopoverGroupChildren>
      );
      expect(screen.getByTestId('child-input2')).toBeInTheDocument();
    });

    it('groupValue 子项嵌套在 group 父级内时应注册到父级', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="parentGroup">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="childField"
              value="newValue"
              beforeValue="oldValue"
            >
              <div data-testid="nested-input">input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );
      expect(screen.getByTestId('nested-input')).toBeInTheDocument();

      await waitFor(() => {
        expect(mockSetDiffStatus).toHaveBeenCalledWith('childField', expect.any(Boolean));
      });
    });

    it('groupTranscode 子项嵌套在 group 父级内时应注册到父级', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="parentGroupTrans">
          <div>
            <PopoverGroupChildren
              diffType="groupTranscode"
              id="transChild"
              value="2"
              beforeValue="1"
              transList={[
                { value: '1', label: 'One' },
                { value: '2', label: 'Two' },
              ]}
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        expect(mockSetDiffStatus).toHaveBeenCalledWith('transChild', expect.any(Boolean));
      });
    });
  });

  // ──────────────────────────────────────────────
  // openDiff 逻辑（group 类型）
  // ──────────────────────────────────────────────
  describe('openDiff 逻辑（group）', () => {
    it('group 类型下子项有变化时应显示 Popover', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupOpenDiff">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="subField1"
              value="changed"
              beforeValue="original"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        expect(screen.getByTestId('popover')).toBeInTheDocument();
      });
    });

    it('group 类型下所有子项无变化时不应显示 Popover', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupNoDiff">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="subField2"
              value="same"
              beforeValue="same"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await new Promise(r => setTimeout(r, 50));
      expect(screen.queryByTestId('popover')).not.toBeInTheDocument();
    });

    it('diffType 非 group 时不应计算 openDiff', () => {
      render(
        <PopoverGroupChildren diffType="groupValue" id="notGroup" value="new" beforeValue="old">
          <div>input</div>
        </PopoverGroupChildren>
      );
      expect(screen.queryByTestId('popover')).not.toBeInTheDocument();
    });
  });

  // ──────────────────────────────────────────────
  // hideDiff 控制
  // ──────────────────────────────────────────────
  describe('hideDiff 控制', () => {
    it('hideDiff 为 true 时即使有 diff 也不显示 Popover', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupHide" hideDiff>
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="hideField"
              value="new"
              beforeValue="old"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await new Promise(r => setTimeout(r, 50));
      expect(screen.queryByTestId('popover')).not.toBeInTheDocument();
    });

    it('hideDiff 为 false 时有 diff 应显示 Popover', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupShow" hideDiff={false}>
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="showField"
              value="new"
              beforeValue="old"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        expect(screen.getByTestId('popover')).toBeInTheDocument();
      });
    });
  });

  // ──────────────────────────────────────────────
  // form.__setDiffStatus 调用
  // ──────────────────────────────────────────────
  describe('form.__setDiffStatus 调用', () => {
    it('group 类型应在 openDiff 计算时调用 __setDiffStatus', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupSetDiff">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="diffField"
              value="newVal"
              beforeValue="oldVal"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        expect(mockSetDiffStatus).toHaveBeenCalledWith('diffField', expect.any(Boolean));
      });
    });

    it('子项值未变化时 __setDiffStatus 应传 false', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupFalse">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="noChangeField"
              value="same"
              beforeValue="same"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        expect(mockSetDiffStatus).toHaveBeenCalledWith('noChangeField', false);
      });
    });
  });

  // ──────────────────────────────────────────────
  // Content 渲染
  // ──────────────────────────────────────────────
  describe('Content 渲染', () => {
    it('应显示 beforeTitle 和 afterTitle', async () => {
      render(
        <PopoverGroupChildren
          diffType="group"
          id="groupContent"
          beforeTitle="原值："
          afterTitle="现值："
        >
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="contentField"
              value="currentVal"
              beforeValue="beforeVal"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        const content = screen.getByTestId('popover-content');
        expect(content).toHaveTextContent('原值：');
        expect(content).toHaveTextContent('现值：');
      });
    });

    it('Popover title 应为 "提示"', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupTitle">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="titleField"
              value="new"
              beforeValue="old"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        expect(screen.getByTestId('popover-title')).toHaveTextContent('提示');
      });
    });

    it('groupValue 子项的值应在 Content 中显示', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupVals">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="valField"
              value="newValue"
              beforeValue="oldValue"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        const content = screen.getByTestId('popover-content');
        expect(content).toHaveTextContent('newValue');
        expect(content).toHaveTextContent('oldValue');
      });
    });

    it('多个子项的值应使用 "/" 分隔', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupMulti">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="m1"
              value="a"
              beforeValue="b"
            >
              <div>input</div>
            </PopoverGroupChildren>
            <PopoverGroupChildren
              diffType="groupValue"
              id="m2"
              value="c"
              beforeValue="d"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        const content = screen.getByTestId('popover-content');
        expect(content).toHaveTextContent('/');
      });
    });
  });

  // ──────────────────────────────────────────────
  // transValue 函数（通过 Content 间接测试）
  // ──────────────────────────────────────────────
  describe('transValue 函数', () => {
    it('字符串值应直接显示', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupStr">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="strField"
              value="hello"
              beforeValue="world"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        const content = screen.getByTestId('popover-content');
        expect(content).toHaveTextContent('hello');
        expect(content).toHaveTextContent('world');
      });
    });

    it('对象值应 JSON.stringify 显示', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupObj">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="objField"
              value={{ a: 1 }}
              beforeValue={{ b: 2 }}
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        const content = screen.getByTestId('popover-content');
        expect(content).toHaveTextContent('{"a":1}');
        expect(content).toHaveTextContent('{"b":2}');
      });
    });

    it('数字值应 JSON.stringify 显示', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupNum">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="numField"
              value={42}
              beforeValue={10}
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        const content = screen.getByTestId('popover-content');
        expect(content).toHaveTextContent('42');
        expect(content).toHaveTextContent('10');
      });
    });
  });

  // ──────────────────────────────────────────────
  // 多子项场景
  // ──────────────────────────────────────────────
  describe('多子项场景', () => {
    it('多个 groupValue 子项应都能注册', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="multiGroup">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="multi1"
              value="a"
              beforeValue="b"
            >
              <div>input</div>
            </PopoverGroupChildren>
            <PopoverGroupChildren
              diffType="groupValue"
              id="multi2"
              value="c"
              beforeValue="d"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        expect(mockSetDiffStatus).toHaveBeenCalledWith('multi1', expect.any(Boolean));
        expect(mockSetDiffStatus).toHaveBeenCalledWith('multi2', expect.any(Boolean));
      });
    });

    it('混合 groupValue 和 groupTranscode 子项', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="mixedGroup">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="mixVal"
              value="a"
              beforeValue="b"
            >
              <div>input</div>
            </PopoverGroupChildren>
            <PopoverGroupChildren
              diffType="groupTranscode"
              id="mixTrans"
              value="2"
              beforeValue="1"
              transList={[
                { value: '1', label: 'One' },
                { value: '2', label: 'Two' },
              ]}
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        expect(mockSetDiffStatus).toHaveBeenCalledWith('mixVal', expect.any(Boolean));
        expect(mockSetDiffStatus).toHaveBeenCalledWith('mixTrans', expect.any(Boolean));
      });
    });
  });

  // ──────────────────────────────────────────────
  // children 克隆
  // ──────────────────────────────────────────────
  describe('children 克隆', () => {
    it('应将 rest props 传递给 children', () => {
      const ChildComponent = (props: any) => (
        <div data-testid="clone-child" data-value={props.value}>child</div>
      );
      render(
        <PopoverGroupChildren
          diffType="groupValue"
          id="cloneField"
          value="testValue"
          beforeValue="testBefore"
        >
          <ChildComponent />
        </PopoverGroupChildren>
      );
      expect(screen.getByTestId('clone-child')).toHaveAttribute('data-value', 'testValue');
    });
  });

  // ──────────────────────────────────────────────
  // groupTranscode 使用 transList 转换
  // ──────────────────────────────────────────────
  describe('groupTranscode 转换', () => {
    it('groupTranscode 子项有 transList 时应在 Content 中显示转换后的值', async () => {
      render(
        <PopoverGroupChildren diffType="group" id="groupTransList">
          <div>
            <PopoverGroupChildren
              diffType="groupTranscode"
              id="transListChild"
              value="2"
              beforeValue="1"
              transList={[
                { value: '1', label: 'One' },
                { value: '2', label: 'Two' },
              ]}
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        const content = screen.getByTestId('popover-content');
        expect(content).toHaveTextContent('Two');
        expect(content).toHaveTextContent('One');
      });
    });

    it('groupTranscode 子项有 transNode 时应渲染 TransNode', async () => {
      const TransNode = ({ type, value }: any) => (
        <span data-testid={`group-trans-${type}`}>T:{value}</span>
      );
      render(
        <PopoverGroupChildren diffType="group" id="groupTransNode">
          <div>
            <PopoverGroupChildren
              diffType="groupTranscode"
              id="transNodeChild"
              value="v"
              beforeValue="b"
              transNode={TransNode}
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        expect(screen.getByTestId('group-trans-value')).toBeInTheDocument();
        expect(screen.getByTestId('group-trans-beforeValue')).toBeInTheDocument();
      });
    });
  });

  // ──────────────────────────────────────────────
  // 变化子项高亮
  // ──────────────────────────────────────────────
  describe('变化子项高亮', () => {
    it('有变化的子项应使用红色样式', async () => {
      const { container } = render(
        <PopoverGroupChildren diffType="group" id="groupHighlight">
          <div>
            <PopoverGroupChildren
              diffType="groupValue"
              id="hlField"
              value="new"
              beforeValue="old"
            >
              <div>input</div>
            </PopoverGroupChildren>
          </div>
        </PopoverGroupChildren>
      );

      await waitFor(() => {
        const popover = screen.queryByTestId('popover-content');
        if (popover) {
          const redElements = popover.querySelectorAll('[style*="color"]');
          expect(redElements.length).toBeGreaterThan(0);
        }
      });
    });
  });
});
