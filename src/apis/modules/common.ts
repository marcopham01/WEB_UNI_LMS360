import ApiService from "@/apis/base/Api.service";
import { ENDPOINT } from "@/apis/base/api";

const GET_WARDS = `${ENDPOINT.V3}/wards`;
const GET_PROVINCES = `${ENDPOINT.V3}/provinces`;

type CommonApiType = {
  getWards: () => Promise<any>;
  getProvinces: () => Promise<any>;
};

export const commonApi: CommonApiType = {
  getWards: () => {
    const options = {
      method: "GET",
    };
    return ApiService.axiosRequest<any>(GET_WARDS, options, {}, {
      showError: false,
      showWarn: false,
    });
  },
  getProvinces: () => {
    const options = {
      method: "GET",
    };
    return ApiService.axiosRequest<any>(GET_PROVINCES, options, {}, {
      showError: false,
      showWarn: false,
    });
  },
};
