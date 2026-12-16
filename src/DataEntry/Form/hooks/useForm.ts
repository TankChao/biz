import { useState } from 'react';
import { FormInstance } from '../types';
import { Form as FormAntd, FormInstance as AntdFormInstance } from 'antd';
import { DiffStore } from './useDiffStatus';

const useForm = <Values = any>(form?: AntdFormInstance<Values>):[FormInstance<Values>] => {
    const [formAntd] = FormAntd.useForm(form) as [FormInstance];
    const [diffStore] = useState(() => new DiffStore());
    formAntd.__setDiffStatus = diffStore.setDiffStatus;
    formAntd.__subscribeDiffStatus = diffStore.subscribeDiffStatus;
    formAntd.getFieldDiffStatus = diffStore.getFieldDiffStatus;
    formAntd.getFieldsDiffStatus = diffStore.getFieldsDiffStatus;

    return [formAntd];
};

export default useForm;