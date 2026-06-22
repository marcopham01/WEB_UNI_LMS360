//omit null undefied ""
export const omitEmpty = <T>(obj: Partial<T>) => {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value != null && value !== ""),
  );
};

//check empty for string|number|undefined|null|Array|Record
export const isEmpty = (obj?: Record<any, any> | Array<any>) => {
  if (typeof obj === "object") {
    if (obj === null) return true;

    if (Array.isArray(obj) && !!obj.length) return false;
    if (Object.keys(obj)?.length > 0) return false;
  }

  if (typeof obj === "undefined") return true;
  return true;
};

//get pageIndex
export const getTablePageIndex = ({
  page = 1,
  pageSize = 5,
  index = 0,
}: {
  page: number;
  pageSize: number;
  index: number;
}) => {
  return index + 1 + (page - 1) * pageSize;
};

export const createSearchParamsUrl = <T>(params: Partial<T>): string => {
  const filteredParams = Object.entries(params)
    .filter(([, value]) => value != null && value !== "")
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value as any)}`,
    )
    .join("&");

  return filteredParams ? `?${filteredParams}` : "";
};

export const getLabelFromOptions = (
  value: any,
  options: Array<Record<string, any>>,
  labelKey: string,
  valueKey: string,
): string => {
  return options.find((o) => o[valueKey] === value)?.[labelKey] || "--";
};
