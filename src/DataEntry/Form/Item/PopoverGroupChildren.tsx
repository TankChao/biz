import React from 'react';
import { Popover } from 'antd'
import { ExclamationCircleFilled } from '@ant-design/icons'
import { getLabel } from '../../../utils'
import { COLOR_RED } from '../../../styles/color'
import { FormItemDiffProps, NamePath, FormInstance } from '../types'
import Form from '../index'

const ItemContext = React.createContext<ContextGroupValue>({})

type GroupValue = {
    nameId: string
    value: any
    isChange: boolean
    diffType?: FormItemDiffProps['diffType']
    transList?: FormItemDiffProps['transList']
    valueAreEqual?: FormItemDiffProps['valueAreEqual']
    beforeValue?: FormItemDiffProps['beforeValue']
    transNode?: FormItemDiffProps['transNode']
}

type ContextGroupValue = {
    setGroupValue?: React.Dispatch<React.SetStateAction<GroupValue[]>>
}
const PopoverGroupChildren = (props: FormItemDiffProps) => {
    const { children, valueAreEqual, beforeValue, beforeTitle, afterTitle, diffType, transList, transNode, hideDiff, ...rest } = props
    const value = rest.value;
    const nameId = rest.id as string;
    const [groupValue, setGroupValue] = React.useState<GroupValue[]>([]) // groupValue 给 父Item使用，setGroupValue传给子Item使用
    const { setGroupValue: parentSetGroupValue } = React.useContext<ContextGroupValue>(ItemContext)

    const form = Form.useFormInstance() as FormInstance;

    const openDiff = React.useMemo(() => {
        if (diffType === 'group') {
            let result = false
            groupValue.forEach(item => {
                let res = false
                if (item.valueAreEqual) res = !item.valueAreEqual(item.value, item.beforeValue);
                res = item.value !== item.beforeValue
                result ||= res;
                form.__setDiffStatus(item.nameId, res);
            })
            return result;
        }
        return false;
    }, [diffType, groupValue])

    React.useEffect(() => {
        if (diffType && parentSetGroupValue && ['groupValue', 'groupTranscode'].includes(diffType)) {
            parentSetGroupValue(data => {
                const item = data.find(item => item.nameId === nameId);
                if (item) {
                    // 更新
                    item.diffType = diffType;
                    item.value = value;
                    item.valueAreEqual = valueAreEqual;
                    item.transList = transList;
                    item.transNode = transNode;
                    item.beforeValue = beforeValue;
                    item.isChange = valueAreEqual ? !valueAreEqual(item.value, item.beforeValue) : item.value !== item.beforeValue;
                } else {
                    // 新增
                    data.push({
                        nameId,
                        diffType,
                        value,
                        valueAreEqual,
                        transList,
                        transNode,
                        beforeValue,
                        isChange: valueAreEqual ? !valueAreEqual(value, beforeValue) : value !== beforeValue,
                    })
                }
                return [...data]
            })
        }
    }, [valueAreEqual, beforeValue, value, groupValue, transNode, diffType, transList])

    const resChildren = <div style={{ display: 'flex', alignItems: 'center' }}>
        {
            React.cloneElement(children as React.ReactElement, rest || {})
        }
        {
            openDiff && !hideDiff && (
                <Popover
                    title='提示'
                    content={() => <Content {...{ groupValue, beforeTitle, afterTitle }} />}
                    placement="top"
                    trigger="hover"
                >
                    <ExclamationCircleFilled style={{ color: COLOR_RED, marginLeft: 5 }} />
                </Popover>
            )
        }
    </div>
    return (
        diffType === 'group' ? <ItemContext.Provider value={{ setGroupValue }}>
            {resChildren}
        </ItemContext.Provider> : resChildren
    )
}


type ContentProps = Pick<FormItemDiffProps, 'beforeTitle' | 'afterTitle'> & {
    groupValue: GroupValue[]
}
const Content = (props: ContentProps) => {
    const { groupValue, beforeTitle, afterTitle } = props;
    return <div>
        <div>
            <div>{beforeTitle}</div>
            <div>
                {
                    groupValue.map((item, idx) => {
                        const TransNode = item.transNode;
                        const res = item.diffType === 'groupValue' ? transValue(item.beforeValue) :
                            TransNode ? <TransNode type='beforeValue' value={item.beforeValue} transList={item.transList} /> :
                                item.transList ? transValue(getLabel(item.beforeValue, item.transList, item.beforeValue)) : transValue(item.beforeValue)
                        return <span key={item.nameId}>
                            {
                                idx === groupValue.length - 1 ? res :
                                    <span>{res}<span>/</span></span>
                            }
                        </span>
                    })
                }
            </div>
        </div>
        <div>
            <div>{afterTitle}</div>
            <div style={{ color: COLOR_RED }}>
                {
                    groupValue.map((item, idx) => {
                        const TransNode = item.transNode;
                        const res = item.diffType === 'groupValue' ? transValue(item.value) :
                            TransNode ? <TransNode type='value' value={item.value} transList={item.transList} /> :
                                item.transList ? transValue(getLabel(item.value, item.transList, item.value)) : transValue(item.value)
                        return <span key={item.nameId}>
                            {
                                idx === groupValue.length - 1 ?
                                    <span style={{ color: item.isChange ? COLOR_RED : '#000' }}>{res}</span> :
                                    <span style={{ color: item.isChange ? COLOR_RED : '#000' }}>
                                        {res}<span>/</span>
                                    </span>
                            }
                        </span>
                    })
                }
            </div>
        </div>
    </div>
}

const transValue = (value: any) => {
    if (value === null || value === undefined) return '-';
    return typeof value === 'string' ? value : JSON.stringify(value)
}

export default PopoverGroupChildren
