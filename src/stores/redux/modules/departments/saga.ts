import { all, call, put, takeEvery } from "redux-saga/effects";
import { PayloadAction } from "@reduxjs/toolkit";
import { ReduxActionOption } from "../../utils/reduxUtil";
import DepartmentsApi from "@/apis/modules/departments";
import {
  Department,
  DepartmentListResponse,
  DepartmentDetailResponse,
  CreateDepartmentBody,
  CreateDepartmentResponse,
  UpdateDepartmentBody,
  UpdateDepartmentResponse,
} from "./types";
import {
  fetchDepartmentsRequest, fetchDepartmentsSuccess, fetchDepartmentsFailure,
  fetchDepartmentByIdRequest, fetchDepartmentByIdSuccess, fetchDepartmentByIdFailure,
  createDepartmentRequest, createDepartmentSuccess, createDepartmentFailure,
  updateDepartmentRequest, updateDepartmentSuccess, updateDepartmentFailure,
  deleteDepartmentRequest, deleteDepartmentSuccess, deleteDepartmentFailure,
} from "./slice";

function* fetchDepartmentsSaga(
  action: PayloadAction<{ params?: any; options?: ReduxActionOption<Department[]> }>,
): Generator<any, void, any> {
  try {
    const res: DepartmentListResponse = yield call(DepartmentsApi.fetchDepartments, action.payload.params);
    const departments = res.data?.items || [];
    const meta = res.data?.meta?.pagination;
    const pagination = {
      total: meta?.total ?? 0,
      page_id: meta?.page ?? 1,
      per_page: meta?.per_page ?? 10,
    };
    yield put(fetchDepartmentsSuccess({ departments, pagination }));
    action.payload.options?.onSuccess?.(departments);
  } catch (e: any) {
    const msg = e?.message || "Failed to fetch departments";
    yield put(fetchDepartmentsFailure(msg));
    action.payload.options?.onFailure?.(msg);
  }
}

function* fetchDepartmentByIdSaga(
  action: PayloadAction<{ id: number | string; options?: ReduxActionOption<Department> }>,
): Generator<any, void, any> {
  try {
    const res: DepartmentDetailResponse = yield call(DepartmentsApi.fetchDepartmentById, action.payload.id);
    const department = res.data?.department as Department;
    yield put(fetchDepartmentByIdSuccess(department));
    action.payload.options?.onSuccess?.(department);
  } catch (e: any) {
    const msg = e?.message || "Failed to fetch department";
    yield put(fetchDepartmentByIdFailure(msg));
    action.payload.options?.onFailure?.(msg);
  }
}

function* createDepartmentSaga(
  action: PayloadAction<{ body: CreateDepartmentBody; options?: ReduxActionOption<Department> }>,
): Generator<any, void, any> {
  try {
    const res: CreateDepartmentResponse = yield call(DepartmentsApi.createDepartment, action.payload.body);
    const dept = res.data?.department as Department;
    yield put(createDepartmentSuccess(dept));
    action.payload.options?.onSuccess?.(dept);
  } catch (e: any) {
    const msg = e?.message || "Failed to create department";
    yield put(createDepartmentFailure(msg));
    action.payload.options?.onFailure?.(msg);
  }
}

function* updateDepartmentSaga(
  action: PayloadAction<{ id: number | string; body: UpdateDepartmentBody; options?: ReduxActionOption<Department> }>,
): Generator<any, void, any> {
  try {
    const res: UpdateDepartmentResponse = yield call(
      DepartmentsApi.updateDepartment,
      action.payload.id,
      action.payload.body,
    );
    const dept = res.data?.department as Department;
    yield put(updateDepartmentSuccess(dept));
    action.payload.options?.onSuccess?.(dept);
  } catch (e: any) {
    const msg = e?.message || "Failed to update department";
    yield put(updateDepartmentFailure(msg));
    action.payload.options?.onFailure?.(msg);
  }
}

function* deleteDepartmentSaga(
  action: PayloadAction<{ id: number | string; options?: ReduxActionOption<boolean> }>,
): Generator<any, void, any> {
  try {
    yield call(DepartmentsApi.deleteDepartment, action.payload.id);
    yield put(deleteDepartmentSuccess(action.payload.id));
    action.payload.options?.onSuccess?.(true as any);
  } catch (e: any) {
    const msg = e?.message || "Failed to delete department";
    yield put(deleteDepartmentFailure(msg));
    action.payload.options?.onFailure?.(msg);
  }
}

export function* departmentsSaga() {
  yield all([
    takeEvery(fetchDepartmentsRequest.type, fetchDepartmentsSaga),
    takeEvery(fetchDepartmentByIdRequest.type, fetchDepartmentByIdSaga),
    takeEvery(createDepartmentRequest.type, createDepartmentSaga),
    takeEvery(updateDepartmentRequest.type, updateDepartmentSaga),
    takeEvery(deleteDepartmentRequest.type, deleteDepartmentSaga),
  ]);
}
