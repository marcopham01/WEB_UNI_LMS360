import { RootState } from "../../store";
import { createSelector } from "@reduxjs/toolkit";

export const selectLecturersState = (state: RootState) => (state as any).lecturers;

export const selectLecturersList = (state: RootState) =>
  (state as any).lecturers.list;
export const selectLecturersById = (state: RootState) => (state as any).lecturers.byId;
export const selectLecturersPagination = (state: RootState) =>
  (state as any).lecturers.pagination;
export const selectLecturersFilters = (state: RootState) =>
  (state as any).lecturers.filters;

export const selectLecturersIsLoadingList = (state: RootState) =>
  (state as any).lecturers.isLoadingList;
export const selectLecturersIsLoadingDetail = (state: RootState) =>
  (state as any).lecturers.isLoadingDetail;
export const selectLecturersErrorList = (state: RootState) =>
  (state as any).lecturers.errorList;
export const selectLecturersErrorDetail = (state: RootState) =>
  (state as any).lecturers.errorDetail;

export const makeSelectLecturerById = (id?: number | string) =>
  createSelector([selectLecturersById], (byId) => {
    if (!id) return undefined;
    const key = Number(id);
    return byId[key];
  });

export const selectLecturersPaginationInfo = createSelector(
  [selectLecturersPagination, selectLecturersList],
  (pagination, list) => ({
    ...pagination,
    currentCount: list.length,
    hasMore: pagination.total > list.length,
  }),
);
