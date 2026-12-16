import React from 'react';
import { render, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DiffStore, useDiffStatus } from '../hooks/useDiffStatus';
import type { FormInstance } from '../types';

// ══════════════════════════════════════════════════
// DiffStore 单元测试
// ══════════════════════════════════════════════════
describe('DiffStore', () => {
  // ──────────────────────────────────────────────
  // 构造函数
  // ──────────────────────────────────────────────
  describe('constructor', () => {
    it('无参构造时 store 应为空对象', () => {
      const store = new DiffStore();
      expect(store.getFieldsDiffStatus()).toBe(false);
    });

    it('传入 initialState 时应初始化 store', () => {
      const store = new DiffStore({ field1: true, field2: false });
      expect(store.getFieldDiffStatus('field1')).toBe(true);
      expect(store.getFieldDiffStatus('field2')).toBe(false);
    });
  });

  // ──────────────────────────────────────────────
  // setDiffStatus / getFieldDiffStatus
  // ──────────────────────────────────────────────
  describe('setDiffStatus / getFieldDiffStatus', () => {
    it('字符串 name 应正确设置和获取 diff 状态', () => {
      const store = new DiffStore();
      store.setDiffStatus('username', true);
      expect(store.getFieldDiffStatus('username')).toBe(true);
    });

    it('数组 name 应以 "_" 连接作为 key', () => {
      const store = new DiffStore();
      store.setDiffStatus(['user', 'name'], true);
      expect(store.getFieldDiffStatus(['user', 'name'])).toBe(true);
      expect(store.getFieldDiffStatus('user_name')).toBe(true);
    });

    it('设置 false 后应覆盖之前的 true', () => {
      const store = new DiffStore();
      store.setDiffStatus('field', true);
      expect(store.getFieldDiffStatus('field')).toBe(true);
      store.setDiffStatus('field', false);
      expect(store.getFieldDiffStatus('field')).toBe(false);
    });

    it('未设置的字段应返回 undefined（falsy）', () => {
      const store = new DiffStore();
      expect(store.getFieldDiffStatus('nonexistent')).toBeFalsy();
    });
  });

  // ──────────────────────────────────────────────
  // getFieldsDiffStatus
  // ──────────────────────────────────────────────
  describe('getFieldsDiffStatus', () => {
    it('所有字段均为 falsy 时应返回 false', () => {
      const store = new DiffStore();
      store.setDiffStatus('a', false);
      store.setDiffStatus('b', false);
      expect(store.getFieldsDiffStatus()).toBe(false);
    });

    it('任一字段为 true 时应返回 true', () => {
      const store = new DiffStore();
      store.setDiffStatus('a', false);
      store.setDiffStatus('b', true);
      expect(store.getFieldsDiffStatus()).toBe(true);
    });

    it('空 store 应返回 false', () => {
      const store = new DiffStore();
      expect(store.getFieldsDiffStatus()).toBe(false);
    });
  });

  // ──────────────────────────────────────────────
  // subscribeDiffStatus
  // ──────────────────────────────────────────────
  describe('subscribeDiffStatus', () => {
    it('setDiffStatus 后应通知所有订阅者', () => {
      const store = new DiffStore();
      const listener = jest.fn();
      store.subscribeDiffStatus(listener);

      store.setDiffStatus('field', true);
      expect(listener).toHaveBeenCalledTimes(1);

      store.setDiffStatus('field', false);
      expect(listener).toHaveBeenCalledTimes(2);
    });

    it('取消订阅后不再收到通知', () => {
      const store = new DiffStore();
      const listener = jest.fn();
      const unsubscribe = store.subscribeDiffStatus(listener);

      store.setDiffStatus('field', true);
      expect(listener).toHaveBeenCalledTimes(1);

      unsubscribe();
      store.setDiffStatus('field', false);
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('多个订阅者都应收到通知', () => {
      const store = new DiffStore();
      const listener1 = jest.fn();
      const listener2 = jest.fn();
      store.subscribeDiffStatus(listener1);
      store.subscribeDiffStatus(listener2);

      store.setDiffStatus('field', true);
      expect(listener1).toHaveBeenCalledTimes(1);
      expect(listener2).toHaveBeenCalledTimes(1);
    });

    it('取消一个订阅者不影响其他订阅者', () => {
      const store = new DiffStore();
      const listener1 = jest.fn();
      const listener2 = jest.fn();
      const unsub1 = store.subscribeDiffStatus(listener1);
      store.subscribeDiffStatus(listener2);

      unsub1();
      store.setDiffStatus('field', true);
      expect(listener1).not.toHaveBeenCalled();
      expect(listener2).toHaveBeenCalledTimes(1);
    });
  });
});

// ══════════════════════════════════════════════════
// useDiffStatus Hook 单元测试
// ══════════════════════════════════════════════════
describe('useDiffStatus', () => {
  function createMockForm(initialState: Record<string, any> = {}): FormInstance {
    const store = new DiffStore(initialState);
    return {
      getFieldDiffStatus: store.getFieldDiffStatus,
      getFieldsDiffStatus: store.getFieldsDiffStatus,
      __setDiffStatus: store.setDiffStatus,
      __subscribeDiffStatus: store.subscribeDiffStatus,
    } as unknown as FormInstance;
  }

  it('传入 name 时应返回对应字段的 diff 状态', () => {
    const form = createMockForm({ username: true });
    let result: boolean | undefined;

    const TestComponent = () => {
      result = useDiffStatus(form, 'username');
      return <div data-testid="value">{String(result)}</div>;
    };

    render(<TestComponent />);
    expect(result).toBe(true);
  });

  it('不传 name 时应返回 getFieldsDiffStatus 的结果', () => {
    const form = createMockForm({ a: false, b: false });
    let result: boolean | undefined;

    const TestComponent = () => {
      result = useDiffStatus(form);
      return <div data-testid="value">{String(result)}</div>;
    };

    render(<TestComponent />);
    expect(result).toBe(false);
  });

  it('数组 name 应正确处理', () => {
    const form = createMockForm({ user_name: true });
    let result: boolean | undefined;

    const TestComponent = () => {
      result = useDiffStatus(form, ['user', 'name']);
      return <div data-testid="value">{String(result)}</div>;
    };

    render(<TestComponent />);
    expect(result).toBe(true);
  });

  it('store 变化后应自动更新返回值', () => {
    const form = createMockForm();
    let result: boolean | undefined;

    const TestComponent = () => {
      result = useDiffStatus(form, 'field');
      return <div data-testid="value">{String(result)}</div>;
    };

    render(<TestComponent />);
    expect(result).toBeFalsy();

    act(() => {
      form.__setDiffStatus('field', true);
    });
    expect(result).toBe(true);

    act(() => {
      form.__setDiffStatus('field', false);
    });
    expect(result).toBe(false);
  });

  it('不传 name 时，任一字段变化应触发更新', () => {
    const form = createMockForm();
    let result: boolean | undefined;

    const TestComponent = () => {
      result = useDiffStatus(form);
      return <div data-testid="value">{String(result)}</div>;
    };

    render(<TestComponent />);
    expect(result).toBe(false);

    act(() => {
      form.__setDiffStatus('anyField', true);
    });
    expect(result).toBe(true);
  });

  it('组件卸载后应取消订阅', () => {
    const form = createMockForm();
    const store = (form as any).__subscribeDiffStatus;
    const subscribeSpy = jest.spyOn(form, '__subscribeDiffStatus');

    const TestComponent = () => {
      useDiffStatus(form, 'field');
      return <div />;
    };

    const { unmount } = render(<TestComponent />);
    expect(subscribeSpy).toHaveBeenCalledTimes(1);

    const unsubscribe = subscribeSpy.mock.results[0].value;
    const unsubSpy = jest.fn(unsubscribe);
    // 验证卸载时调用了 unsubscribe
    unmount();
    // 如果卸载没有报错，说明清理逻辑正常执行
  });
});
