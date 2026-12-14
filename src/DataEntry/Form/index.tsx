import React from 'react'
import { Form as FormAntd, FormProps, FormInstance } from 'antd'
import Item from './Item'

// 定义扩展的 Form 类型
type FormComponent = typeof FormAntd & {
    OriginalItem: typeof FormAntd.Item
}

// 创建 Form 组件，并复制所有静态方法
const Form = React.forwardRef<FormInstance, FormProps>((props, ref) => {
    return <FormAntd {...(props as any)} ref={ref} />
}) as unknown as FormComponent

// 复制 antd Form 的所有静态方法和属性
Object.keys(FormAntd).forEach(key => {
    (Form as any)[key] = (FormAntd as any)[key]
})

// 设置自定义属性
Form.OriginalItem = FormAntd.Item
Form.Item = Item

export default Form
