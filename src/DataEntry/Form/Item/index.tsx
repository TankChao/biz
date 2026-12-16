import React from 'react'
import { Form } from 'antd'
import { FormItemDiffProps } from '../types'
import PopoverChildren from './PopoverChildren'
import PopoverGroupChildren from './PopoverGroupChildren'


function Item(props: FormItemDiffProps): React.ReactElement {
    const { diffType, transList, transNode, valueAreEqual, beforeTitle, afterTitle, beforeValue, children, hideDiff, ...rest } = props

    let content = children;

    if (diffType) {
        if (['group', 'groupValue', 'groupTranscode'].includes(diffType)) {
            content = (
                <PopoverGroupChildren
                    diffType={diffType}
                    transList={transList}
                    transNode={transNode}
                    valueAreEqual={valueAreEqual}
                    beforeTitle={beforeTitle}
                    afterTitle={afterTitle}
                    beforeValue={beforeValue}
                    hideDiff={hideDiff}
                >{children as React.ReactElement}</PopoverGroupChildren>
            );
        } else if (['value', 'transcode'].includes(diffType)) {
            content = (
                <PopoverChildren
                    diffType={diffType}
                    transList={transList}
                    transNode={transNode}
                    valueAreEqual={valueAreEqual}
                    beforeTitle={beforeTitle}
                    afterTitle={afterTitle}
                    beforeValue={beforeValue}
                    hideDiff={hideDiff}
                >{children as React.ReactElement}</PopoverChildren>
            );
        }
    }

    return (
        <Form.Item {...rest}>
            {content}
        </Form.Item>
    )
}

Item.useStatus = Form.Item.useStatus

Item.defaultProps = {
    hideDiff: false,
    afterTitle: '当前值：',
    beforeTitle: '原始值：'
}

export default Item
