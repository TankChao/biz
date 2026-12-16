import { renderHook, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import useForm from '../hooks/useForm';
import { DiffStore } from '../hooks/useDiffStatus';

// ── Mock antd Form.useForm ──
// 每次调用返回一个新的 form 对象，模拟真实行为
jest.mock('antd', () => ({
  Form: {
    useForm: jest.fn((externalForm?: any) => {
      if (externalForm) return [externalForm];
      return [{
        getFieldValue: jest.fn(),
        getFieldsValue: jest.fn(),
        setFieldValue: jest.fn(),
        setFieldsValue: jest.fn(),
        resetFields: jest.fn(),
        validateFields: jest.fn(),
      }];
    }),
  },
}));

// ══════════════════════════════════════════════════
// useForm Hook 单元测试
// ══════════════════════════════════════════════════
describe('useForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ──────────────────────────────────────────────
  // 基本返回结构
  // ──────────────────────────────────────────────
  describe('返回值', () => {
    it('应返回包含 form 实例的数组', () => {
      const { result } = renderHook(() => useForm());
      expect(Array.isArray(result.current)).toBe(true);
      expect(result.current).toHaveLength(1);
    });

    it('form 实例应为对象', () => {
      const { result } = renderHook(() => useForm());
      expect(typeof result.current[0]).toBe('object');
      expect(result.current[0]).not.toBeNull();
    });
  });

  // ──────────────────────────────────────────────
  // Diff 相关方法注入
  // ──────────────────────────────────────────────
  describe('diff 方法注入', () => {
    it('form 实例应包含 __setDiffStatus 方法', () => {
      const { result } = renderHook(() => useForm());
      expect(typeof result.current[0].__setDiffStatus).toBe('function');
    });

    it('form 实例应包含 __subscribeDiffStatus 方法', () => {
      const { result } = renderHook(() => useForm());
      expect(typeof result.current[0].__subscribeDiffStatus).toBe('function');
    });

    it('form 实例应包含 getFieldDiffStatus 方法', () => {
      const { result } = renderHook(() => useForm());
      expect(typeof result.current[0].getFieldDiffStatus).toBe('function');
    });

    it('form 实例应包含 getFieldsDiffStatus 方法', () => {
      const { result } = renderHook(() => useForm());
      expect(typeof result.current[0].getFieldsDiffStatus).toBe('function');
    });
  });

  // ──────────────────────────────────────────────
  // Diff 功能集成测试
  // ──────────────────────────────────────────────
  describe('diff 功能集成', () => {
    it('__setDiffStatus 设置后，getFieldDiffStatus 应返回正确值', () => {
      const { result } = renderHook(() => useForm());
      const form = result.current[0];

      act(() => {
        form.__setDiffStatus('username', true);
      });
      expect(form.getFieldDiffStatus('username')).toBe(true);
    });

    it('__setDiffStatus 支持数组 name', () => {
      const { result } = renderHook(() => useForm());
      const form = result.current[0];

      act(() => {
        form.__setDiffStatus(['user', 'name'], true);
      });
      expect(form.getFieldDiffStatus(['user', 'name'])).toBe(true);
      expect(form.getFieldDiffStatus('user_name')).toBe(true);
    });

    it('getFieldsDiffStatus 应在任一字段有 diff 时返回 true', () => {
      const { result } = renderHook(() => useForm());
      const form = result.current[0];

      expect(form.getFieldsDiffStatus()).toBe(false);

      act(() => {
        form.__setDiffStatus('field1', true);
      });
      expect(form.getFieldsDiffStatus()).toBe(true);
    });

    it('getFieldsDiffStatus 在所有字段无 diff 时返回 false', () => {
      const { result } = renderHook(() => useForm());
      const form = result.current[0];

      act(() => {
        form.__setDiffStatus('field1', true);
      });
      expect(form.getFieldsDiffStatus()).toBe(true);

      act(() => {
        form.__setDiffStatus('field1', false);
      });
      expect(form.getFieldsDiffStatus()).toBe(false);
    });

    it('__subscribeDiffStatus 应在状态变化时触发回调', () => {
      const { result } = renderHook(() => useForm());
      const form = result.current[0];
      const listener = jest.fn();

      act(() => {
        form.__subscribeDiffStatus(listener);
      });

      act(() => {
        form.__setDiffStatus('field', true);
      });
      expect(listener).toHaveBeenCalledTimes(1);

      act(() => {
        form.__setDiffStatus('field', false);
      });
      expect(listener).toHaveBeenCalledTimes(2);
    });

    it('取消订阅后不再触发回调', () => {
      const { result } = renderHook(() => useForm());
      const form = result.current[0];
      const listener = jest.fn();

      let unsubscribe: () => void;
      act(() => {
        unsubscribe = form.__subscribeDiffStatus(listener);
      });

      act(() => {
        form.__setDiffStatus('field', true);
      });
      expect(listener).toHaveBeenCalledTimes(1);

      act(() => {
        unsubscribe!();
      });

      act(() => {
        form.__setDiffStatus('field', false);
      });
      expect(listener).toHaveBeenCalledTimes(1);
    });
  });

  // ──────────────────────────────────────────────
  // 传入外部 form 实例
  // ──────────────────────────────────────────────
  describe('外部 form 实例', () => {
    it('传入外部 form 时应增强该实例', () => {
      const externalForm = {
        getFieldValue: jest.fn(),
        setFieldValue: jest.fn(),
      } as any;

      const { result } = renderHook(() => useForm(externalForm));
      const form = result.current[0];

      expect(typeof form.__setDiffStatus).toBe('function');
      expect(typeof form.getFieldDiffStatus).toBe('function');
      expect(typeof form.getFieldsDiffStatus).toBe('function');
      expect(typeof form.__subscribeDiffStatus).toBe('function');
    });

    it('外部 form 的 diff 功能应正常工作', () => {
      const externalForm = {
        getFieldValue: jest.fn(),
      } as any;

      const { result } = renderHook(() => useForm(externalForm));
      const form = result.current[0];

      act(() => {
        form.__setDiffStatus('testField', true);
      });
      expect(form.getFieldDiffStatus('testField')).toBe(true);
    });
  });

  // ──────────────────────────────────────────────
  // 多实例隔离
  // ──────────────────────────────────────────────
  describe('多实例隔离', () => {
    it('不同 useForm 实例的 diff 状态应相互隔离', () => {
      const { result: result1 } = renderHook(() => useForm());
      const { result: result2 } = renderHook(() => useForm());

      const form1 = result1.current[0];
      const form2 = result2.current[0];

      // 两个 form 实例应该是不同的对象
      expect(form1).not.toBe(form2);

      act(() => {
        form1.__setDiffStatus('field', true);
      });

      expect(form1.getFieldDiffStatus('field')).toBe(true);
      expect(form2.getFieldDiffStatus('field')).toBeFalsy();
    });

    it('不同实例的 getFieldsDiffStatus 应独立', () => {
      const { result: result1 } = renderHook(() => useForm());
      const { result: result2 } = renderHook(() => useForm());

      const form1 = result1.current[0];
      const form2 = result2.current[0];

      act(() => {
        form1.__setDiffStatus('field1', true);
      });

      expect(form1.getFieldsDiffStatus()).toBe(true);
      expect(form2.getFieldsDiffStatus()).toBe(false);
    });
  });
});
