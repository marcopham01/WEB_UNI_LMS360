export const isAvailableArray = <T = any>(value: any): value is T[] => {
  return isArray(value) && value.length > 0;
};

export const isArray = <T = any>(value: any): value is T[] => {
  return value !== null && Array.isArray(value);
};

export function arraysEqualWithoutOrder<T = any>(arr1: any, arr2: any) {
  if (!isArray<T>(arr1) || !isArray<T>(arr2)) return false;

  const setOne = new Set<T>(arr1);
  const setTwo = new Set<T>(arr2);

  return (
    setOne.size === setTwo.size && arr1.every((value) => setTwo.has(value))
  );
}
