import { getFileTypeFromPath } from "@/utils/fileUtils";

/**
 * Định dạng tài liệu được phép upload cho "Tài liệu số".
 * Gộp ảnh / pdf / office / audio / video / nén — vượt ra ngoài ACCEPT.allDocs
 * (vốn chỉ có ảnh+pdf+office) nên ta tự dựng chuỗi `accept` đầy đủ ở đây.
 */
export const DOC_ACCEPT_EXTENSIONS = [
  // images
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".webp",
  ".bmp",
  ".svg",
  // documents
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".txt",
  ".csv",
  ".rtf",
  // audio
  ".mp3",
  ".wav",
  ".ogg",
  ".aac",
  // video
  ".mp4",
  ".webm",
  ".avi",
  ".mov",
  ".mkv",
  // archives
  ".zip",
  ".rar",
  ".7z",
] as const;

export const DOC_ACCEPT = DOC_ACCEPT_EXTENSIONS.join(",");

/** Nhãn nhóm định dạng hiển thị trong vùng kéo-thả. */
export const DOC_FORMAT_LABEL =
  "PDF, DOC(X), XLS(X), PPT(X), JPG, PNG, MP3, MP4, ZIP…";

export type DocFileGroup =
  | "image"
  | "pdf"
  | "doc"
  | "sheet"
  | "slide"
  | "audio"
  | "video"
  | "archive"
  | "other";

const GROUP_BY_EXT: Record<string, DocFileGroup> = {
  jpg: "image",
  jpeg: "image",
  png: "image",
  gif: "image",
  webp: "image",
  bmp: "image",
  svg: "image",
  pdf: "pdf",
  doc: "doc",
  docx: "doc",
  txt: "doc",
  rtf: "doc",
  xls: "sheet",
  xlsx: "sheet",
  csv: "sheet",
  ppt: "slide",
  pptx: "slide",
  mp3: "audio",
  wav: "audio",
  ogg: "audio",
  aac: "audio",
  mp4: "video",
  webm: "video",
  avi: "video",
  mov: "video",
  mkv: "video",
  zip: "archive",
  rar: "archive",
  "7z": "archive",
};

/** Phân nhóm tài liệu theo phần mở rộng của đường dẫn/URI. */
export function getDocGroup(pathOrName: string): DocFileGroup {
  const ext = getFileTypeFromPath(
    (pathOrName || "").split("?")[0],
  ).toLowerCase();
  return GROUP_BY_EXT[ext] ?? "other";
}

/** Emoji icon đơn giản theo nhóm — đồng bộ với phong cách label "📘 / 📝". */
export const DOC_GROUP_ICON: Record<DocFileGroup, string> = {
  image: "🖼️",
  pdf: "📕",
  doc: "📄",
  sheet: "📊",
  slide: "📑",
  audio: "🎵",
  video: "🎬",
  archive: "🗜️",
  other: "📎",
};
