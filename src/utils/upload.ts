import { v4 as uuidv4 } from "uuid";

import axios from "axios";
import { toast } from "sonner";
import { isString } from "./stringUtils";
import ApiService from "@/apis/base/Api.service";
import { ENDPOINT, PRESIGNED_UPLOAD } from "@/apis/base/api";

export type FilePathS3 = {
  url: string;
  fileName: string;
};

const apiBaseUrl = PRESIGNED_UPLOAD;

// =============================================================================
// DEV: storage-agnostic disk upload (POST gd/v3/dev_files) — dùng cho "Tài liệu
// số" khi local KHÔNG dùng được S3 presigned (EXAM_STORAGE_USE_TYPE=gfilestore).
// Backend lưu file vào storage hiện hành: ĐĨA ở local / S3 ở staging.
// STAGING/PROD: có thể đổi về uploadFileS3() presigned (xem USE_PRESIGNED_S3
// trong useDocs.ts). Trả về { url: <storage key>, fileName } — CÙNG dạng key
// như uploadFileS3 để phần còn lại không phải đổi.
// =============================================================================
const DEV_FILES_UPLOAD = `${ENDPOINT.V3}/dev_files`;

/** Build link xem/tải file đã upload qua dev_files từ storage key. */
export const devFileUrl = (key: string) =>
  `${ENDPOINT.V3}/dev_files?key=${encodeURIComponent(key)}`;

/**
 * Upload 1 file lên ĐĨA qua backend (storage-agnostic). Mirror chữ ký
 * uploadFileS3: trả { url: <storage key>, fileName }. `url` ở đây là KEY (không
 * phải link ký sẵn) — đúng convention h5p_docs.uri lưu key, FE tự dựng link xem
 * bằng devFileUrl(key).
 */
export const uploadFileDisk = async (
  file: File,
  storePath = "upload/uni/docs",
  overrideFileName: string | undefined = undefined,
): Promise<FilePathS3 | undefined> => {
  if (!file) {
    toast.error("File không tồn tại.");
    return;
  }
  const originFileName = overrideFileName ?? file.name;
  const uid = uuidv4();
  const key = `${storePath}/${uid}/${originFileName}`;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("key", key);

  // QUAN TRỌNG: KHÔNG tự set "Content-Type" cho FormData. axiosClient mặc định
  // application/json; ta set undefined để axios/trình duyệt tự thêm
  // multipart/form-data kèm boundary đúng chuẩn.
  const res = await ApiService.axiosRequest<{ data: { key: string } }>(
    DEV_FILES_UPLOAD,
    {
      method: "POST",
      data: formData,
      headers: { "Content-Type": undefined },
    },
  );
  const savedKey = res?.data?.key ?? key;
  return { url: savedKey, fileName: originFileName };
};

/**
 * @param {string} url
 * @returns {string}
 */
export const processUrl = (url: string) => {
  const urlObject = new URL(url);
  const finalUrl = urlObject.pathname.startsWith("/")
    ? urlObject.pathname.slice(1)
    : urlObject.pathname;
  return finalUrl;
};

export const blobToFile = (blob: Blob, fileName = "anonymous") => {
  const file = new File([blob], fileName, { type: blob.type });
  return file;
};

export const urlToFileName = (link: string) => {
  try {
    const urlParts = link.split("/");
    let fileName = urlParts[urlParts.length - 1];
    if (isString(fileName) && fileName.includes("?")) {
      fileName = fileName.split("?")[0];
    }
    return fileName;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const convertUrlToFile = async (url: string, type = null) => {
  try {
    const response = await axios.get(url, {
      responseType: "blob",
      headers: {
        "Cache-Control": "no-cache",
      },
    });
    const blob = response.data;

    const filename = urlToFileName(url);

    const file = new File([blob], filename || "anonymous", {
      type: type || blob.type,
    });
    return file;
  } catch (error) {
    console.error("Error converting image to file:", error);
    return null;
  }
};

export const convertUrlToBlob = async (url: string) => {
  try {
    const response = await axios.get(url, {
      responseType: "blob",
      headers: {
        "Cache-Control": "no-cache",
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error converting image to blob:", error);
    return null;
  }
};

export const getFullLink = (path: string) => {
  try {
    const link = new URL(path);
    return link.toString();
  } catch (error) {
    console.error("Error getting full link:", error);
    return null;
  }
};

/**
 * @param {string} path
 * @returns {string}
 */
export const base64ToBlobUrl = (base64String: string) => {
  const cleanBase64 = base64String.replace(
    /^data:application\/pdf;base64,/,
    "",
  );
  try {
    const byteCharacters = atob(cleanBase64);
    const byteNumbers = Array.from(byteCharacters).map((char) =>
      char.charCodeAt(0),
    );
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/pdf" });

    return URL.createObjectURL(blob);
  } catch (error) {
    console.error("Failed to decode Base64:", error);
    return null;
  }
};

const getPresignedUrl = async (fileUrl: string) => {
  const options = {
    method: "POST",
    data: { file_paths: [fileUrl] },
    headers: {
      "Content-Type": "application/json",
    },
  };

  try {
    const response = await ApiService.axiosRequest(apiBaseUrl, options);
    console.log(response);
    if (!response.data?.data.presigned_urls) {
      toast.warning("Hệ thống đang bận. Vui lòng đợi trong giây lát.");
      return null;
    }

    return response.data?.data?.presigned_urls;
  } catch (error) {
    console.log(error);
    toast.warning("Hệ thống đang bận. Vui lòng kiểm tra lại.");
    return null;
  }
};

const uploadFile = async (file: File, presignedUrls: string) => {
  const options = {
    headers: {
      "Content-Type": file.type,
    },
  };

  try {
    const getKey = Object.keys(presignedUrls)[0];
    const url = presignedUrls[getKey as any];

    if (url) {
      //No token
      const response = await axios.put(url, file, options);

      if (response.status === 200) {
        return true;
      }
    }

    throw new Error("Upload failed");
  } catch (error) {
    console.log(error);
    toast.warning("Tải file thất bại. Vui lòng thực hiện lại.");
    return false;
  }
};

export const uploadFileS3 = async (
  file: File,
  storePath = "upload/uni",
  overrideFileName = undefined,
) => {
  if (!file) {
    toast.error("File không tồn tại.");
    return;
  }

  const originFileName = overrideFileName ?? file.name;
  const uid = uuidv4();

  return new Promise<FilePathS3>((resolve, reject) => {
    const fileUrl = `${storePath}/${uid}/${originFileName}`;

    getPresignedUrl(fileUrl)
      .then((presignedUrls) => {
        if (!presignedUrls) {
          reject("Failed to get presigned URL.");
          return;
        }

        uploadFile(file, presignedUrls)
          .then((uploadSuccess) => {
            if (uploadSuccess) {
              const urlWithCredential = presignedUrls[fileUrl];

              const finalUrl = processUrl(urlWithCredential);
              resolve({ url: finalUrl, fileName: originFileName });
            } else {
              reject("Failed to upload file.");
            }
          })
          .catch((error) => reject(error));
      })
      .catch((error) => reject(error));
  });
};
