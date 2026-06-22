import { call, put, takeEvery, all } from "redux-saga/effects";
import { PayloadAction } from "@reduxjs/toolkit";
import { ReduxActionOption } from "../../utils/reduxUtil";
import {
  Faculty,
  FacultiesListResponse,
  FacultyDetailResponse,
  CreateFacultyBody,
  CreateFacultyResponse,
  UpdateFacultyBody,
  UpdateFacultyResponse,
} from "./types";
import {
  fetchFacultiesRequest,
  fetchFacultiesSuccess,
  fetchFacultiesFailure,
  fetchFacultyByIdRequest,
  fetchFacultyByIdSuccess,
  fetchFacultyByIdFailure,
  createFacultyRequest,
  createFacultySuccess,
  createFacultyFailure,
  updateFacultyRequest,
  updateFacultySuccess,
  updateFacultyFailure,
} from "./slice";
import FacultiesApi from "@/apis/modules/faculties";

function* fetchFacultiesSaga(
  action: PayloadAction<{
    params?: { pageId?: number; perPage?: number; title?: string; code?: string; course_id?: string };
    options?: ReduxActionOption<Faculty[]>;
  }>,
): Generator<any, void, any> {
  try {
    const response: FacultiesListResponse = yield call(
      FacultiesApi.fetchFaculties,
      action.payload.params,
    );

    const faculties = response.data?.items || [];
    const meta = response.data?.meta?.pagination;
    const pagination = {
      total: meta?.total ?? 0,
      page_id: meta?.page ?? 1,
      per_page: meta?.per_page ?? 10,
    };

    yield put(fetchFacultiesSuccess({ faculties, pagination }));

    if (action.payload.options?.onSuccess) {
      action.payload.options.onSuccess(faculties);
    }
  } catch (error: any) {
    const errorMessage = error?.message || "Failed to fetch faculties";
    yield put(fetchFacultiesFailure(errorMessage));
    if (action.payload.options?.onFailure) {
      action.payload.options.onFailure(errorMessage);
    }
  }
}

function* fetchFacultyByIdSaga(
  action: PayloadAction<{ id: number | string; options?: ReduxActionOption<Faculty> }>,
): Generator<any, void, any> {
  try {
    const numericId = Number(action.payload.id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      throw new Error("Invalid faculty id");
    }
    const response: FacultyDetailResponse = yield call(
      FacultiesApi.fetchFacultyById,
      numericId,
    );

    const faculty = response.data?.faculty as Faculty;
    yield put(fetchFacultyByIdSuccess(faculty));

    if (action.payload.options?.onSuccess) {
      action.payload.options.onSuccess(faculty);
    }
  } catch (error: any) {
    const errorMessage = error?.message || "Failed to fetch faculty detail";
    yield put(fetchFacultyByIdFailure(errorMessage));
    if (action.payload.options?.onFailure) {
      action.payload.options.onFailure(errorMessage);
    }
  }
}

function* createFacultySaga(
  action: PayloadAction<{ body: CreateFacultyBody; options?: ReduxActionOption<Faculty> }>,
): Generator<any, void, any> {
  try {
    const response: CreateFacultyResponse = yield call(
      FacultiesApi.createFaculty,
      action.payload.body,
    );
    const faculty = response.data?.faculty as Faculty;
    yield put(createFacultySuccess(faculty));
    if (action.payload.options?.onSuccess) {
      action.payload.options.onSuccess(faculty);
    }
  } catch (error: any) {
    const errorMessage = error?.message || "Failed to create faculty";
    yield put(createFacultyFailure(errorMessage));
    if (action.payload.options?.onFailure) {
      action.payload.options.onFailure(errorMessage);
    }
  }
}

function* updateFacultySaga(
  action: PayloadAction<{ id: number | string; body: UpdateFacultyBody; options?: ReduxActionOption<Faculty> }>,
): Generator<any, void, any> {
  try {
    const response: UpdateFacultyResponse = yield call(
      FacultiesApi.updateFaculty,
      action.payload.id,
      action.payload.body,
    );
    const faculty = response.data?.faculty as Faculty;
    yield put(updateFacultySuccess(faculty));
    if (action.payload.options?.onSuccess) {
      action.payload.options.onSuccess(faculty);
    }
  } catch (error: any) {
    const errorMessage = error?.message || "Failed to update faculty";
    yield put(updateFacultyFailure(errorMessage));
    if (action.payload.options?.onFailure) {
      action.payload.options.onFailure(errorMessage);
    }
  }
}

function* watchFaculties() {
  yield takeEvery(fetchFacultiesRequest.type, fetchFacultiesSaga);
}

function* watchFacultyDetail() {
  yield takeEvery(fetchFacultyByIdRequest.type, fetchFacultyByIdSaga);
}

function* watchCreateFaculty() {
  yield takeEvery(createFacultyRequest.type, createFacultySaga);
}

function* watchUpdateFaculty() {
  yield takeEvery(updateFacultyRequest.type, updateFacultySaga);
}

export default function* facultiesSaga() {
  yield all([watchFaculties(), watchFacultyDetail(), watchCreateFaculty(), watchUpdateFaculty()]);
}