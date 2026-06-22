import { call, put, takeEvery, all } from "redux-saga/effects";
import { PayloadAction } from "@reduxjs/toolkit";
import { ReduxActionOption } from "../../utils/reduxUtil";
import {
  Lecturer,
  LecturersListResponse,
  LecturerDetailResponse,
} from "./types";
import {
  fetchLecturersRequest,
  fetchLecturersSuccess,
  fetchLecturersFailure,
  fetchLecturerByIdRequest,
  fetchLecturerByIdSuccess,
  fetchLecturerByIdFailure,
} from "./slice";
import LecturersApi from "@/apis/modules/lecturers";

function* fetchLecturersSaga(
  action: PayloadAction<{
    params?: {
      pageId?: number;
      perPage?: number;
      faculty_id?: number;
      major_id?: number;
      employment_type?: string;
      status?: string;
      keyword?: string;
    };
    options?: ReduxActionOption<Lecturer[]>;
  }>,
): Generator<any, void, any> {
  try {
    const response: LecturersListResponse = yield call(
      LecturersApi.fetchLecturers as any,
      action.payload.params,
    );

    const lecturers = response.data?.lecturers || [];
    const pagination = response.data?.pagination || {
      total: 0,
      page: 1,
      per_page: 20,
    };

    yield put(fetchLecturersSuccess({ lecturers, pagination }));

    if (action.payload.options?.onSuccess) {
      action.payload.options.onSuccess(lecturers);
    }
  } catch (error: any) {
    const errorMessage = error?.message || "Failed to fetch lecturers";
    yield put(fetchLecturersFailure(errorMessage));
    if (action.payload.options?.onFailure) {
      action.payload.options.onFailure(errorMessage);
    }
  }
}

function* fetchLecturerByIdSaga(
  action: PayloadAction<{ id: number | string; options?: ReduxActionOption<Lecturer> }>,
): Generator<any, void, any> {
  try {
    const numericId = Number(action.payload.id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      throw new Error("Invalid lecturer id");
    }
    const response: LecturerDetailResponse = yield call(
      [LecturersApi, 'fetchLecturerById'],
      numericId,
    );

    const lecturer = response.data?.lecturer as Lecturer;
    yield put(fetchLecturerByIdSuccess(lecturer));

    if (action.payload.options?.onSuccess) {
      action.payload.options.onSuccess(lecturer);
    }
  } catch (error: any) {
    const errorMessage = error?.message || "Failed to fetch lecturer detail";
    yield put(fetchLecturerByIdFailure(errorMessage));
    if (action.payload.options?.onFailure) {
      action.payload.options.onFailure(errorMessage);
    }
  }
}

function* watchLecturers() {
  yield takeEvery(fetchLecturersRequest.type, fetchLecturersSaga);
}

function* watchLecturerDetail() {
  yield takeEvery(fetchLecturerByIdRequest.type, fetchLecturerByIdSaga);
}

export default function* lecturersSaga() {
  yield all([watchLecturers(), watchLecturerDetail()]);
}



