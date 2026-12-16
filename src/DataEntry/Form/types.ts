import { FormItemProps, FormInstance as FormInstanceAntd } from 'antd';
import { DiffStore } from './hooks/useDiffStatus';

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
    hideDiff?: boolean
}

export type FormItemDiffProps = FormItemProps & DiffItem & {
    beforeTitle?: React.ReactNode
    afterTitle?: React.ReactNode
    value?: any
}

export type FormInstance <Values = any> = FormInstanceAntd<Values> & {
    getFieldDiffStatus: DiffStore['getFieldDiffStatus']
    getFieldsDiffStatus: DiffStore['getFieldsDiffStatus']
    __setDiffStatus: DiffStore['setDiffStatus']
    __subscribeDiffStatus: DiffStore['subscribeDiffStatus']
}
