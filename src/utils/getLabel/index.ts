type List = { value: string | number | boolean; label: React.ReactNode }[];
const getLabel = (value: string | number | boolean, list: List, defaultLabel: React.ReactNode) => {
    return list.find(item => item.value === value)?.label || defaultLabel;
}

export default getLabel;