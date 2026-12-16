---
title: Form 表单
nav:
  title: 组件
  order: 1
group:
  title: 数据录入
toc: content
---

# Form

基于 antd Form 的表单组件，继承了 antd Form 的所有功能，并扩展了 `Form.Item` 以支持数据差异对比（diff）展示。当表单值发生变化时，可以通过 Popover 展示变更前后数据的对比。

## 何时使用

- 需要对比表单字段修改前后的值时
- 需要在数据变更时提供可视化提示（如红色高亮 + 感叹号图标）
- 适用于审批、编辑对比、版本差异等场景

## 基础使用

Form 的使用方式与 antd Form 完全一致，所有 antd Form 的 API 均可直接使用。

```tsx
import { Form, Input, Button } from 'antd';

export default () => {
  const [form] = Form.useForm();

  const handleFinish = (values: any) => {
    console.log('表单提交:', values);
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      initialValues={{ username: 'admin', email: 'admin@example.com' }}
      style={{ maxWidth: 480 }}
    >
      <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
        <Input placeholder="请输入用户名" />
      </Form.Item>

      <Form.Item name="email" label="邮箱" rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}>
        <Input placeholder="请输入邮箱" />
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit">
          提交
        </Button>
      </Form.Item>
    </Form>
  );
};
```


## Diff 对比功能

通过 `Form.Item` 的 `diffType` 属性，可以开启数据差异对比功能。当字段值发生变化时，会在输入框旁显示一个感叹号图标，鼠标悬停可查看变更前后数据的对比。

### diffType: 'value' - 原始值对比

最基础的对比模式，直接对比修改前后的原始值。

```tsx
import { Form } from '@kachina/biz';
import { Input, Button } from 'antd';
import { useState } from 'react';

export default () => {
  const [form] = Form.useForm();
  const [beforeData] = useState({
    username: 'admin',
    email: 'admin@example.com'
  });

  return (
    <div>
      <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
        <div>原始数据：</div>
        <div>用户名：{beforeData.username}</div>
        <div>邮箱：{beforeData.email}</div>
      </div>
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          username: beforeData.username,
          email: 'newadmin@example.com'
        }}
        style={{ maxWidth: 480 }}
      >
        <Form.Item
          name="username"
          label="用户名"
          diffType="value"
          beforeValue={beforeData.username}
          beforeTitle="修改前"
          afterTitle="修改后"
        >
          <Input placeholder="请输入用户名" />
        </Form.Item>

        <Form.Item
          name="email"
          label="邮箱"
          diffType="value"
          beforeValue={beforeData.email}
          beforeTitle="修改前"
          afterTitle="修改后"
        >
          <Input placeholder="请输入邮箱" />
        </Form.Item>
      </Form>
      <div style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
        💡 提示：修改邮箱字段后，会看到红色感叹号图标，悬停可查看对比
      </div>
    </div>
  );
};
```


### diffType: 'transcode' - 转码值对比

当表单值需要转换为可读标签展示时（如字典值），使用 `transcode` 模式可以对比转码后的标签。

```tsx
import { Form } from '@kachina/biz';
import { Select, Button } from 'antd';
import { useState } from 'react';

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
  { label: '审核中', value: 2 }
];

export default () => {
  const [form] = Form.useForm();
  const [beforeData] = useState({
    status: 1
  });

  return (
    <div>
      <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
        <div>原始数据：</div>
        <div>状态：{statusOptions.find(o => o.value === beforeData.status)?.label} ({beforeData.status})</div>
      </div>
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          status: 0
        }}
        style={{ maxWidth: 480 }}
      >
        <Form.Item
          name="status"
          label="状态"
          diffType="transcode"
          beforeValue={beforeData.status}
          transList={statusOptions}
          beforeTitle="修改前"
          afterTitle="修改后"
        >
          <Select options={statusOptions} placeholder="请选择状态" />
        </Form.Item>
      </Form>
      <div style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
        💡 提示：修改状态后，Popover 中会展示转码后的标签对比（如"启用 → 禁用"）
      </div>
    </div>
  );
};
```


### diffType: 'transcode' + 自定义 transNode

通过 `transNode` 可以自定义转码渲染组件，实现更复杂的展示逻辑。

```tsx
import { Form } from '@kachina/biz';
import { Select, Tag } from 'antd';
import { useState } from 'react';

const levelOptions = [
  { label: '低', value: 'low', color: 'green' },
  { label: '中', value: 'medium', color: 'orange' },
  { label: '高', value: 'high', color: 'red' }
];

const CustomTransNode = ({ type, value, transList }) => {
  const item = transList.find(o => o.value === value);
  if (!item) return <span>-</span>;
  return <Tag color={item.color}>{item.label}</Tag>;
};

export default () => {
  const [form] = Form.useForm();
  const [beforeData] = useState({
    level: 'low'
  });

  return (
    <div>
      <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
        <div>原始数据：</div>
        <div>优先级：<Tag color="green">低</Tag></div>
      </div>
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          level: 'high'
        }}
        style={{ maxWidth: 480 }}
      >
        <Form.Item
          name="level"
          label="优先级"
          diffType="transcode"
          beforeValue={beforeData.level}
          transList={levelOptions}
          transNode={CustomTransNode}
          beforeTitle="修改前"
          afterTitle="修改后"
        >
          <Select options={levelOptions} placeholder="请选择优先级" />
        </Form.Item>
      </Form>
      <div style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
        💡 提示：使用自定义 transNode 可以在 Popover 中渲染 Tag 等复杂组件
      </div>
    </div>
  );
};
```


### diffType: 'group' - 分组对比

当多个字段需要作为一个整体进行对比时，使用 `group` 模式。父级 Item 设置 `diffType="group"`，子级 Item 设置 `diffType="groupValue"` 或 `diffType="groupTranscode"`。

```tsx
import { Form } from '@kachina/biz';
import { Input, Select, Button } from 'antd';
import { useState } from 'react';

const typeOptions = [
  { label: '个人', value: 'personal' },
  { label: '企业', value: 'enterprise' }
];

export default () => {
  const [form] = Form.useForm();
  const [beforeData] = useState({
    accountType: 'personal',
    accountName: '张三',
    accountId: '123456'
  });

  return (
    <div>
      <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
        <div>原始数据：</div>
        <div>账户类型：{typeOptions.find(o => o.value === beforeData.accountType)?.label}</div>
        <div>账户名称：{beforeData.accountName}</div>
        <div>账户ID：{beforeData.accountId}</div>
      </div>
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          accountType: 'enterprise',
          accountName: '科技有限公司',
          accountId: '123456'
        }}
        style={{ maxWidth: 480 }}
      >
        <Form.Item
          label="账户信息"
          diffType="group"
          beforeTitle="修改前"
          afterTitle="修改后"
        >
        <div style={{ display: 'flex', alignItems: 'center' }}>
        <Form.Item
            name="accountId"
            diffType="groupValue"
            beforeValue={beforeData.accountId}
            noStyle
          >
            <Input placeholder="请输入账户ID" />
          </Form.Item>
          <Form.Item
            name="accountType"
            diffType="groupTranscode"
            beforeValue={beforeData.accountType}
            transList={typeOptions}
            noStyle
            rules={[{ required: true, message: '请选择账户类型' }]}
          >
            <Select options={typeOptions} placeholder="请选择账户类型" style={{ width: 80, marginLeft: 5 }} allowClear />
          </Form.Item>
        </div>
        </Form.Item>
      </Form>
      <div style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
        💡 提示：修改任意子字段后，父级会显示一个感叹号，悬停可查看所有子字段的对比
      </div>
    </div>
  );
};
```


### 自定义对比逻辑

通过 `valueAreEqual` 可以自定义对比逻辑，适用于数组、对象等复杂类型的对比。以下示例使用 Select 多选模式，通过 `valueAreEqual` 忽略数组顺序进行对比。

```tsx
import { Form } from '@kachina/biz';
import { Select, Button, Tag } from 'antd';
import { useState } from 'react';
import _ from 'lodash';

const tagOptions = [
  { label: '标签A', value: 'tagA' },
  { label: '标签B', value: 'tagB' },
  { label: '标签C', value: 'tagC' },
  { label: '标签D', value: 'tagD' },
];

// 数组对比工具函数：忽略顺序
const isArrayEqual = (arr1: any[], arr2: any[]) => {
  if(arr1 === undefined || arr2 === undefined) return true;
  if (_.isArray(arr1) && _.isArray(arr2)) {
    return _.isEqual(_.sortBy(arr1), _.sortBy(arr2));
  }
  return false; 
};


const GetTag = (props: any) => { 
  const { type, value, transList=[] } = props;
  return (value || []).map((val:string) => {
    return <Tag key={val} color={type === 'value' ? 'red' : 'default'} style={{ marginRight: 5 }} >
      {
        transList.find(o => o.value === val)?.label || ''
      }
      </Tag>
  })
}

export default () => {
  const [form] = Form.useForm();
  const [beforeData] = useState({
    tags: ['tagA', 'tagB']
  });

  return (
    <div>
      <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
        <div>原始数据：</div>
        <div>标签：{beforeData.tags.join(', ')}</div>
      </div>
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          tags: ['tagB', 'tagA']
        }}
        style={{ maxWidth: 480 }}
      >
        <Form.Item
          name="tags"
          label="标签（多选）"
          diffType="transcode"
          beforeValue={beforeData.tags}
          valueAreEqual={isArrayEqual}
          transNode={GetTag}
          transList={tagOptions}
          beforeTitle="修改前"
          afterTitle="修改后"
        >
          <Select
            mode="multiple"
            options={tagOptions}
            placeholder="请选择标签"
          />
        </Form.Item>
      </Form>
      <div style={{ marginTop: 8, color: '#999', fontSize: 12 }}>
        💡 提示：初始值 ['tagB', 'tagA'] 与 beforeValue ['tagA', 'tagB'] 内容相同但顺序不同，不会触发 diff 提示。尝试增删选项后才会显示感叹号。
      </div>
    </div>
  );
};

```

### useDiffStatus 获取比对状态

通过 `useDiffStatus` 可以获取当前字段的比对状态，或当前表格所有的比对状态的结果。

```tsx
import { Form } from '@kachina/biz';
import { Select, Button, Tag, Input } from 'antd';
import { useState } from 'react';
import _ from 'lodash';

const tagOptions = [
  { label: '标签A', value: 'tagA' },
  { label: '标签B', value: 'tagB' },
  { label: '标签C', value: 'tagC' },
  { label: '标签D', value: 'tagD' },
];

// 数组对比工具函数：忽略顺序
const isArrayEqual = (arr1: any[], arr2: any[]) => {
  if(arr1 === undefined || arr2 === undefined) return true;
  if (_.isArray(arr1) && _.isArray(arr2)) {
    return _.isEqual(_.sortBy(arr1), _.sortBy(arr2));
  }
  return false; 
};


const GetTag = (props: any) => { 
  const { type, value, transList=[] } = props;
  return (value || []).map((val:string) => {
    return <Tag key={val} color={type === 'value' ? 'red' : 'default'} style={{ marginRight: 5 }} >
      {
        transList.find(o => o.value === val)?.label || ''
      }
      </Tag>
  })
}

export default () => {
  const [form] = Form.useForm();
  const [beforeData] = useState({
    tags: ['tagA', 'tagB'],
    input: '123',
  });
  const tagsStatus = Form.useDiffStatus(form, 'tags');
  const inputStatus = Form.useDiffStatus(form, ['input']);
  const allStatus = Form.useDiffStatus(form);
 
  return (
    <div>
      <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
        <div>原始数据：</div>
        <div>标签：{beforeData.tags.join(', ')}</div>
        <div>输入框：{beforeData.input}</div>
        
        <div>标签 比对状态：{JSON.stringify(tagsStatus)}</div>
        <div>输入框 比对状态：{JSON.stringify(inputStatus)}</div>
        <div>全部 比对状态：{JSON.stringify(allStatus)}</div>
      </div>
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          tags: ['tagB']
        }}
        style={{ maxWidth: 480 }}
      >
        <Form.Item
          name="tags"
          label="标签（多选）"
          diffType="transcode"
          beforeValue={beforeData.tags}
          valueAreEqual={isArrayEqual}
          transNode={GetTag}
          transList={tagOptions}
        >
          <Select
            mode="multiple"
            options={tagOptions}
            placeholder="请选择标签"
          />
        </Form.Item>
        <Form.Item
          name="input"
          label="输入框"
          diffType="value"
          beforeValue={beforeData.input}
        >
          <Input />
        </Form.Item>
      </Form>
    </div>
  );
};

```


## API

### Form

antd Form 的完整 API，请参考 [antd Form 文档](https://5x.ant.design/components/form-cn#api)。

### FormInstance

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| <span>getFieldDiffStatus</span> | 获取对应字段的比对状态 | `(name: NamePath) => boolean` | - |
| <span>getFieldsDiffStatus</span> | 获取当前表单的比对状态 | `() => boolean` | - |

### Form.Item

继承 antd Form.Item 的所有属性，并扩展了以下属性：

<div style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 16px; border-radius: 8px; margin-bottom: 16px; color: white;'>
  <h3 style='margin: 0 0 8px 0; color: white;'>🎨 新增属性（Diff 对比功能）</h3>
  <p style='margin: 0; opacity: 0.9;'>以下属性为本组件扩展的差异对比功能，用于在表单值变更时展示前后对比</p>
</div>

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| <span style='background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 2px 8px; border-radius: 4px; color: white; font-weight: bold;'>diffType</span> | 差异对比类型 | `'value' \| 'transcode' \| 'group' \| 'groupValue' \| 'groupTranscode'` | - |
| <span style='background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 2px 8px; border-radius: 4px; color: white; font-weight: bold;'>beforeValue</span> | 修改前的值，用于与当前值对比 | `any` | - |
| <span style='background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); padding: 2px 8px; border-radius: 4px; color: white; font-weight: bold;'>valueAreEqual</span> | 自定义对比函数，返回 true 表示值相等 | `(value: any, beforeValue: any) => boolean` | - |
| <span style='background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); padding: 2px 8px; border-radius: 4px; color: white; font-weight: bold;'>transList</span> | 转码列表，用于将 value 转换为可读标签 | `{ label: React.ReactNode; value: any }[]` | - |
| <span style='background: linear-gradient(135deg, #30cfd0 0%, #330867 100%); padding: 2px 8px; border-radius: 4px; color: white; font-weight: bold;'>transNode</span> | 自定义转码渲染组件 | `React.ComponentType<TransNodeProps>` | - |
| <span style='background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%); padding: 2px 8px; border-radius: 4px; color: #333; font-weight: bold;'>beforeTitle</span> | Popover 中"修改前"的标题 | `React.ReactNode` | - |
| <span style='background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%); padding: 2px 8px; border-radius: 4px; color: #333; font-weight: bold;'>afterTitle</span> | Popover 中"修改后"的标题 | `React.ReactNode` | - |
| <span style='background: linear-gradient(135deg, #dceeaa 0%, #778b3e 100%); padding: 2px 8px; border-radius: 4px; color: #333; font-weight: bold;'>hideDiff</span> | 是否隐藏比对图标 | `boolean` | false |


### diffType 详解

| 类型 | 说明 | 使用场景 |
| --- | --- | --- |
| `value` | 直接对比原始值 | 普通文本、数字等基础类型字段 |
| `transcode` | 对比转码后的标签值 | 字典值、枚举值等需要转换为可读标签的字段 |
| `group` | 分组对比（父级） | 多个字段作为一个整体进行对比，需配合子级使用 |
| `groupValue` | 分组内的原始值对比（子级） | 作为 group 的子字段，直接对比原始值 |
| `groupTranscode` | 分组内的转码值对比（子级） | 作为 group 的子字段，对比转码后的标签值 |

### TransNodeProps

自定义转码组件接收的属性：

```typescript
interface TransNodeProps {
  type: 'value' | 'beforeValue';  // 当前渲染的是修改前还是修改后的值
  value: any;                      // 当前值
  transList?: TransItem[];         // 转码列表
}

interface TransItem {
  label: React.ReactNode;
  value: any;
}
```

### Form.useDiffStatus

返回对应字段的比对状态，或当前表单的比对状态；

(form: FormInstance, name?: NamePath) => boolean

```typescript
const tagsStatus = Form.useDiffStatus(form, 'tags');
const inputStatus = Form.useDiffStatus(form, ['input']);
const allStatus = Form.useDiffStatus(form);
```


## 注意事项

1. `diffType` 必须与 `beforeValue` 配合使用，否则无法触发对比
2. `group` 模式需要嵌套使用：父级设置 `diffType="group"`，子级设置 `diffType="groupValue"` 或 `diffType="groupTranscode"`
3. 当值发生变化时，会在输入框旁显示红色感叹号图标（<span style="color: #ec3d45">ⓘ</span>），鼠标悬停可查看对比详情
4. 对比后的"修改后"值会以红色（<span style="color: #ec3d45">#ec3d45</span>）高亮显示
5. `valueAreEqual` 优先级高于默认的 `!==` 对比，适用于复杂对象的深度对比
6. `transList` 和 `transNode` 仅在 `diffType` 为 `transcode` 或 `groupTranscode` 时生效
