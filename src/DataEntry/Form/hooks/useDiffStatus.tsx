import { useState, useEffect } from 'react';
import { NamePath, FormInstance } from '../types';

type Listener = () => void;
export class DiffStore {
  private store: Record<string, any> = {};
  private listeners: Set<Listener> = new Set();

  constructor(initialState?: Record<string, any>) {
    this.store = initialState || {};
  };

  setDiffStatus = (name: NamePath, value: boolean): void => {
    this.store[Array.isArray(name) ? name.join('_') : name] = value;
    this.listeners.forEach(listener => listener());
  };

  getFieldDiffStatus = (name: NamePath): boolean => {
    return this.store[Array.isArray(name) ? name.join('_') : name];
  };

  getFieldsDiffStatus = () => {
    return Object.values(this.store).some(e => e);
  };

  subscribeDiffStatus = (listener: Listener) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
export const useDiffStatus = (form: FormInstance, name?: NamePath) => {
  const nameId = Array.isArray(name) ? name.join('_') : name;
  const [value, setValue] = useState(nameId ? form.getFieldDiffStatus(nameId) : form.getFieldsDiffStatus());
  useEffect(() => {
    const updateValue = () => setValue(nameId ? form.getFieldDiffStatus(nameId) : form.getFieldsDiffStatus());
    updateValue();
    const unsubscribe = form.__subscribeDiffStatus(updateValue);
    return unsubscribe;
  }, [form]);
  return value;
}