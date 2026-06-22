import { RootState } from "../../store";
import { createSelector } from "@reduxjs/toolkit";

export const selectFacultiesState = (state: RootState) => state.faculties;

export const selectFacultiesList = (state: RootState) =>
  state.faculties.list;
export const selectFacultiesById = (state: RootState) => state.faculties.byId;
export const selectFacultiesPagination = (state: RootState) =>
  state.faculties.pagination;
export const selectFacultiesFilters = (state: RootState) =>
  state.faculties.filters;

export const selectFacultiesIsLoadingList = (state: RootState) =>
  state.faculties.isLoadingList;
export const selectFacultiesIsLoadingDetail = (state: RootState) =>
  state.faculties.isLoadingDetail;
export const selectFacultiesErrorList = (state: RootState) =>
  state.faculties.errorList;
export const selectFacultiesErrorDetail = (state: RootState) =>
  state.faculties.errorDetail;

export const makeSelectFacultyById = (id?: number | string) =>
  createSelector([selectFacultiesById], (byId) => {
    if (!id) return undefined;
    const key = Number(id);
    return byId[key];
  });

export const selectFacultiesPaginationInfo = createSelector(
  [selectFacultiesPagination, selectFacultiesList],
  (pagination, list) => ({
    ...pagination,
    currentCount: list.length,
    hasMore: pagination.total > list.length,
  }),
);


