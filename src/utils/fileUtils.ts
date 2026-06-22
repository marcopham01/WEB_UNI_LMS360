import { isString } from "./stringUtils";

export const formatBytes = (bytes: any, decimals = 2) => {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
};

export function convertBytesTo(bytes: any, size: any, decimals = 2) {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["b", "kb", "mb", "gb", "tb", "pb", "eb", "zb", "yb"];
  const index = sizes.indexOf(size);
  return parseFloat((bytes / Math.pow(k, index)).toFixed(dm));
}

export const imageTypes = [
  "image/apng",
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const imageExtensions = [
  ".jpeg",
  ".jpg",
  ".png",
  ".gif",
  ".bmp",
  ".tiff",
  ".ppm",
  ".pgm",
  ".pbm",
  ".apng",
  ".avif",
  ".gif",
  ".jfif",
];

export const isImage = (file: File) => {
  return imageTypes.includes(file?.type);
};

export const isImageType = (type: string) => {
  if (!isString(type)) return false;
  return imageTypes.includes(type) || imageExtensions.includes(type);
};

export const importantMineTypes = [
  { ".aac": "audio/aac" },
  { ".abw": "application/x-abiword" },
  { ".arc": "application/x-freearc" },
  { ".avif": "image/avif" },
  { ".avi": "video/x-msvideo" },
  { ".azw": "application/vnd.amazon.ebook" },
  { ".bin": "application/octet-stream" },
  { ".bmp": "image/bmp" },
  { ".bz": "application/x-bzip" },
  { ".bz2": "application/x-bzip2" },
  { ".cda": "application/x-cdf" },
  { ".csh": "application/x-csh" },
  { ".css": "text/css" },
  { ".csv": "text/csv" },
  { ".doc": "application/msword" },
  {
    ".docx":
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  },
  { ".eot": "application/vnd.ms-fontobject" },
  { ".epub": "application/epub+zip" },
  { ".gz": "application/gzip" },
  { ".gif": "image/gif" },
  { ".htm": "text/html" },
  { ".html": "text/html" },
  { ".ico": "image/vnd.microsoft.icon" },
  { ".ics": "text/calendar" },
  { ".jar": "application/java-archive" },
  { ".jpeg": "image/jpeg" },
  { ".jpg": "image/jpeg" },
  { ".js": "text/javascript" },
  { ".json": "application/json" },
  { ".jsonld": "application/ld+json" },
  { ".mid": "audio/midi,audio/x-midi" },
  { ".midi": "audio/midi,audio/x-midi" },
  { ".mjs": "text/javascript" },
  { ".mp3": "audio/mpeg" },
  { ".mp4": "video/mp4" },
  { ".mpeg": "video/mpeg" },
  { ".mpkg": "application/vnd.apple.installer+xml" },
  { ".odp": "application/vnd.oasis.opendocument.presentation" },
  { ".ods": "application/vnd.oasis.opendocument.spreadsheet" },
  { ".odt": "application/vnd.oasis.opendocument.text" },
  { ".oga": "audio/ogg" },
  { ".ogv": "video/ogg" },
  { ".ogx": "application/ogg" },
  { ".opus": "audio/opus" },
  { ".otf": "font/otf" },
  { ".png": "image/png" },
  { ".pdf": "application/pdf" },
  { ".php": "application/x-httpd-php" },
  { ".ppt": "application/vnd.ms-powerpoint" },
  {
    ".pptx":
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  },
  { ".rar": "application/vnd.rar" },
  { ".rtf": "application/rtf" },
  { ".sh": "application/x-sh" },
  { ".svg": "image/svg+xml" },
  { ".swf": "application/x-shockwave-flash" },
  { ".tar": "application/x-tar" },
  { ".tif": "image/tiff" },
  { ".tiff": "image/tiff" },
  { ".ts": "video/mp2t" },
  { ".ttf": "font/ttf" },
  { ".txt": "text/plain" },
  { ".vsd": "application/vnd.visio" },
  { ".wav": "audio/wav" },
  { ".weba": "audio/webm" },
  { ".webm": "video/webm" },
  { ".webp": "image/webp" },
  { ".woff": "font/woff" },
  { ".woff2": "font/woff2" },
  { ".xhtml": "application/xhtml+xml" },
  { ".xls": "application/vnd.ms-excel" },
  {
    ".xlsx":
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  },
  { ".xml": "application/xml" },
  { ".xul": "application/vnd.mozilla.xul+xml" },
  { ".zip": "application/zip" },
  { ".3gp": "video/3gpp" },
  { ".3g2": "video/3gpp2" },
  { ".7z": "application/x-7z-compressed" },
];

export const convertExtensionsToMineTypes = (extensions: any) => {
  return (
    Array.isArray(extensions) &&
    extensions.map((extension) => {
      const object = importantMineTypes.find(
        (obj) => (obj as any)[extension] != null,
      );
      return object ? (object as any)[extension] : extension;
    })
  );
};

// -----------------------------
// PDF helpers
// -----------------------------
export const pdfTypes = ["application/pdf"] as const;
export const pdfExtensions = [".pdf"] as const;
export const isPdf = (file: File) => pdfTypes.includes(file?.type as any);
export const isPdfType = (typeOrExt: string) =>
  typeof typeOrExt === "string" &&
  (pdfTypes.includes(typeOrExt as any) ||
    pdfExtensions.includes(typeOrExt as any));

// -----------------------------
// Office helpers (doc/x/xls/xlsx/ppt/pptx/rtf/csv)
// -----------------------------
export const officeExtensions = [
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".rtf",
  ".csv",
] as const;

export const officeTypes = [
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/rtf",
  "text/csv",
] as const;

export const isOffice = (file: File) => officeTypes.includes(file?.type as any);
export const isOfficeType = (typeOrExt: string) =>
  typeof typeOrExt === "string" &&
  (officeTypes.includes(typeOrExt as any) ||
    officeExtensions.includes(typeOrExt as any));

// -----------------------------
// Accept helpers
// -----------------------------
export const ACCEPT = {
  images: [...imageTypes, ...imageExtensions].join(","),
  pdf: [...pdfTypes, ...pdfExtensions].join(","),
  office: [...officeTypes, ...officeExtensions].join(","),
  imagesAndPdf: [
    ...imageTypes,
    ...imageExtensions,
    ...pdfTypes,
    ...pdfExtensions,
  ].join(","),
  allDocs: [
    ...imageTypes,
    ...imageExtensions,
    ...pdfTypes,
    ...pdfExtensions,
    ...officeTypes,
    ...officeExtensions,
  ].join(","),
} as const;

export function getFileExtension(filename: string) {
  if (typeof filename !== "string") {
    return "";
  }

  const lastDotIndex = filename.lastIndexOf(".");

  if (lastDotIndex === -1 || lastDotIndex === 0) {
    return "";
  }

  return "." + filename.slice(lastDotIndex + 1);
}

export function getFileTypeFromPath(path: string) {
  if (typeof path !== "string") {
    return "";
  }

  const lastDotIndex = path.lastIndexOf(".");

  if (lastDotIndex === -1 || lastDotIndex === 0) {
    return "";
  }

  return path.slice(lastDotIndex + 1);
}

export const getOverFlowSizeString = (maxSize: number) => {
  return `Dung lượng file vượt mức cho phép (> ${formatBytes(maxSize * 1024, 2)})`;
};
export const excelTypes = [
  "application/vnd.ms-excel", // .xls
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
  "application/vnd.ms-excel.sheet.macroEnabled.12", // .xlsm
];

export const excelExtensions = [".xls", ".xlsx", ".xlsm"];

export const isExcel = (file: File) => {
  return excelTypes.includes(file?.type);
};

export const isExcelType = (type: string) => {
  if (!isString(type)) return false;
  return excelTypes.includes(type) || excelExtensions.includes(type);
};

export const download = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;

  document.body.appendChild(a);
  a.click();

  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
export const downloadUrl = async (url: string, fileName: string) => {
  try {
    const response = await fetch(url, { mode: "cors" });
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = fileName || "image.jpg";

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(blobUrl); // Now it's safe to revoke
  } catch (error) {
    console.error("Download failed:", error);
  }
};

/**
 * @param {string} path
 * @param {string} fileName
 */
export const loadAndDownloadFile = async (path: string, fileName: string) => {
  try {
    const response = await fetch(`${process.env.PUBLIC_URL}/${path}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch the file: ${response.statusText}`);
    }

    const blob = await response.blob();
    download(blob, fileName);
  } catch (error) {
    console.error("Error loading file:", error);
  }
};

export const validateFile = (file: File, allowedTypes: any) => {
  const fileExtension = getFileExtension(file.name);
  const mimeType = file.type;

  const isValidExtension = allowedTypes.extensions.includes(fileExtension);
  const isValidMimeType = allowedTypes.mimeTypes.includes(mimeType);

  return isValidExtension && isValidMimeType;
};

/**
 * @param {File} file
 * @returns {string|null}
 */
export function generatePreviewUrl(file: File) {
  try {
    if (!file) {
      throw new Error("No file provided.");
    }

    const objectUrl = URL.createObjectURL(file);
    return objectUrl;
  } catch (error) {
    console.error("Failed to generate preview URL:", error);
    return null;
  }
}

export function generatePreviewUrlAsync(file: File) {
  return new Promise((resolve) => {
    if (!file) {
      console.error("No file provided.");
      return resolve(null);
    }

    const reader = new FileReader();

    reader.onload = () => {
      resolve(reader.result);
    };

    reader.onerror = (error) => {
      console.error("Failed to generate preview URL:", error);
      resolve(null);
    };

    reader.readAsDataURL(file);
  });
}

export function getBase64Content(file: File) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = () => {
      // Remove the header part, e.g., "data:image/png;base64,"
      const base64String = (reader.result as any)?.split(",")[1];
      resolve(base64String);
    };

    reader.onerror = (error) => reject(error);
  });
}

// application/xml
export function base64ToBlob(
  base64String: string,
  mimeType = "application/octet-stream",
) {
  try {
    const byteCharacters = atob(base64String);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  } catch (error) {
    console.error("Error converting base64 to Blob:", error);
    return null;
  }
}
