import React from 'react'
import { Form as FormAntd, FormProps } from 'antd'
import Item from './Item'
import { FormInstance } from './types'
import { useDiffStatus } from './hooks/useDiffStatus'
import useForm from './hooks/useForm'

// 定义扩展的 Form 类型
type FormComponent = typeof FormAntd & {
    OriginalItem: typeof FormAntd.Item
    useDiffStatus: typeof useDiffStatus
    useForm: typeof useForm
}

// 创建 Form 组件，并复制所有静态方法
const Form = React.forwardRef<FormInstance, FormProps>((props, ref) => {
    return <FormAntd {...(props as any)} ref={ref} />
}) as unknown as FormComponent

// 复制 antd Form 的所有静态方法和属性
Object.keys(FormAntd).forEach(key => {
    if(!['useForm'].includes(key)) {
        (Form as any)[key] = (FormAntd as any)[key]
    }
})

// 设置自定义属性
Form.OriginalItem = FormAntd.Item
Form.Item = Item
Form.useForm = useForm
Form.useDiffStatus = useDiffStatus

export default Form
