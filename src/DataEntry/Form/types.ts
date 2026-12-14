import { FormItemProps } from 'antd';

export type NamePath = string | string[] | number | number[];

type TransItem = {
    label: React.ReactNode
    value: any
}

type TransNodePorps = {
    type: 'value' | 'beforeValue'
    value: any
    transList?: TransItem[]
}

type DiffItem = {
    diffType?: 'value' | 'transcode' | 'group' | 'groupValue' | 'groupTranscode'
    beforeValue?: any
    valueAreEqual?: (value: any, beforeValue: any) => boolean
    transList?: TransItem[]
    transNode?: React.ComponentType<TransNodePorps>
}

export type FormItemDiffProps = FormItemProps & DiffItem & {
    beforeTitle?: React.ReactNode
    afterTitle?: React.ReactNode
    value?: any
}
