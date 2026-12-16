import React from 'react';
import { Popover } from 'antd'
import { ExclamationCircleFilled } from '@ant-design/icons'
import { getLabel } from '../../../utils'
import { COLOR_RED } from '../../../styles/color'
import { FormItemDiffProps, FormInstance } from '../types'
import Form from '../index'

type PopverChildrenProps = FormItemDiffProps;
const PopoverChildren = (props: PopverChildrenProps) => {
    const { children, valueAreEqual, beforeValue, beforeTitle, afterTitle, diffType, transList, transNode, hideDiff, ...rest } = props
    const value = rest.value;
    const form = Form.useFormInstance() as FormInstance;
    const openDiff = React.useMemo(() => {
        let result = false;
        if (diffType && ['value', 'transcode'].includes(diffType)) {
            if (valueAreEqual) result = !valueAreEqual(value, beforeValue);
            else result = value !== beforeValue;
            if (rest.id) form.__setDiffStatus(rest.id, result)
        }
        return result;
    }, [value, beforeValue, valueAreEqual, diffType])
    return (
        <div style={{ display: 'flex', alignItems: 'center' }}>
            {
                React.cloneElement(children as React.ReactElement, rest)
            }
            {
                openDiff && !hideDiff && (
                    <Popover
                        title='提示'
                        content={() => <Content {...{ beforeValue, beforeTitle, afterTitle, diffType, transList, transNode, value }} />}
                        placement="top"
                        trigger="hover"
                    >
                        <ExclamationCircleFilled style={{ color: COLOR_RED, marginLeft: 5 }} />
                    </Popover>
                )
            }
        </div>
    )
}

type ContentProps = Pick<FormItemDiffProps, 'afterTitle' | 'beforeTitle' | 'beforeValue' | 'diffType' | 'transList' | 'transNode' | 'value'>
const Content = (props: ContentProps) => {
    const { beforeValue, beforeTitle, afterTitle, diffType, transList, transNode, value } = props;
    return <div>
        <div>
            <div>{beforeTitle}</div>
            <div>{<GetLabel type='beforeValue' value={beforeValue} diffType={diffType} transList={transList} transNode={transNode} />}</div>
        </div>
        <div>
            <div>{afterTitle}</div>
            <div style={{ color: COLOR_RED }}>{<GetLabel type='value' value={value} diffType={diffType} transList={transList} transNode={transNode} />}</div>
        </div>
    </div>
}

type GetLabelProps = Pick<FormItemDiffProps, 'value' | 'diffType' | 'transList' | 'transNode'> & { type: 'value' | 'beforeValue' }
const GetLabel = (props: GetLabelProps) => {
    const { value, diffType, transList, transNode: TransNode, type } = props;
    // if (process.env.NODE_ENV === 'development') checkTranValueParams(props);
    if (diffType === 'value') return <>{value}</>;
    if (diffType === 'transcode') {
        return TransNode ? <TransNode
            type={type}
            value={value}
            transList={transList}
        /> : <>
            {
                transList ? getLabel(value, transList, value) : value
            }
        </>
    }
    return null;
}

export default PopoverChildren
