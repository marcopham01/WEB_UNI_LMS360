// Export store and types
export { store } from "./store";
export type { RootState, AppDispatch } from "./store";

// Export hooks
export { useAppDispatch, useAppSelector } from "./hooks";

// Export all modules with explicit re-exports to avoid naming conflicts
export * from "./modules/common";
export {
  fetchFacultiesRequest,
  fetchFacultiesSuccess,
  fetchFacultiesFailure,
} from "./modules/faculties";
