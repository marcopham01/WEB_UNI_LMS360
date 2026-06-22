import type {
  IEditorModel,
  IPlayerModel,
  IContentMetadata,
} from "@lumieducation/h5p-server";

/**
 * Model editor mà H5PEditorUI (webcomponent lumi) mong đợi từ
 * loadContentCallback: IEditorModel + các field client-side (`library`,
 * `metadata`, `params`). `library` là field dùng để mở thẳng 1 loại.
 */
export type IEditorModelWithLibrary = IEditorModel & {
  library?: string;
  metadata?: IContentMetadata;
  params?: any;
};

export interface IContentListEntry {
  contentId: string;
  mainLibrary: string;
  title: string;
  originalNewKey?: string;
}

export interface IContentService {
  delete(contentId: string): Promise<void>;
  getEdit(
    contentId: string,
    library?: string,
  ): Promise<IEditorModelWithLibrary>;
  getPlay(
    contentId: string,
    contextId?: string,
    asUserId?: string,
    readOnlyState?: boolean,
  ): Promise<IPlayerModel>;
  list(): Promise<IContentListEntry[]>;
  save(
    contentId: string,
    requestBody: { library: string; params: any },
  ): Promise<{ contentId: string; metadata: IContentMetadata }>;
  generateDownloadLink(contentId: string): string;

  setCsrfToken(csrfToken: string): void;
  getCsrfToken(): string | undefined;
}

export default class ContentService implements IContentService {
  baseUrl: string;
  currentLevel: number;

  constructor(baseUrl: string = "") {
    this.baseUrl = baseUrl;
    this.currentLevel = 1;
  }

  private csrfToken: string | undefined = undefined;

  delete = async (contentId: string): Promise<void> => {
    const result = await fetch(`${this.baseUrl}/${contentId}`, {
      method: "delete",
      headers: {
        "CSRF-Token": this.csrfToken ?? "",
      },
    });
    if (!result.ok) {
      throw new Error(
        `Error while deleting content: ${result.status} ${
          result.statusText
        } ${await result.text()}`,
      );
    }
  };

  getEdit = async (
    contentId: string,
    library?: string,
  ): Promise<IEditorModelWithLibrary> => {
    const res = await fetch(`${this.baseUrl}/${contentId}/edit`);
    if (!res || !res.ok) {
      throw new Error(`${res.status} ${res.statusText}`);
    }
    const model: IEditorModelWithLibrary = await res.json();
    // Với nội dung MỚI ("new"), model trả về KHÔNG có `library` → H5P core mở
    // H5P Hub (bắt người dùng chọn loại lần 2). Nếu picker đã chọn sẵn loại,
    // gán `model.library` để editor mở THẲNG vào library đó, bỏ qua Hub.
    // Với nội dung đã có (edit thật), KHÔNG truyền library — server tự suy ra
    // theo content nên model.library đã đúng.
    if (contentId === "new" && library) {
      model.library = library;
    }
    return model;
  };

  getPlay = async (
    contentId: string,
    contextId?: string,
    asUserId?: string,
    readOnlyState?: boolean,
  ): Promise<IPlayerModel> => {
    const query = new URLSearchParams();
    if (contextId) {
      query.append("contextId", contextId);
    }
    if (asUserId) {
      query.append("asUserId", asUserId);
    }
    if (readOnlyState === true) {
      query.append("readOnlyState", "yes");
    }

    const queryString = query.toString();

    const res = await fetch(
      `${this.baseUrl}/${contentId}/play${
        queryString ? `?${queryString}` : ""
      }`,
    );
    if (!res || !res.ok) {
      throw new Error(`${res.status} ${res.statusText}`);
    }
    return res.json();
  };

  list = async (): Promise<IContentListEntry[]> => {
    const result = await fetch(this.baseUrl);
    if (result.ok) {
      return result.json();
    }
    throw new Error(
      `Request to REST endpoint returned ${result.status} ${
        result.statusText
      }: ${await result.text()}`,
    );
  };

  save = async (
    contentId: string,
    requestBody: { library: string; params: any },
  ): Promise<{ contentId: string; metadata: IContentMetadata }> => {
    const body = JSON.stringify(requestBody);

    const res = contentId
      ? await fetch(`${this.baseUrl}/${contentId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "CSRF-Token": this.csrfToken ?? "",
          },
          body,
        })
      : await fetch(this.baseUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "CSRF-Token": this.csrfToken ?? "",
          },
          body,
        });

    if (!res || !res.ok) {
      throw new Error(`${res.status} ${res.statusText} - ${await res.text()}`);
    }
    return res.json();
  };

  generateDownloadLink = (contentId: string): string =>
    `${this.baseUrl}/download/${contentId}`;

  setCsrfToken = (csrfToken: string): void => {
    this.csrfToken = csrfToken;
  };
  getCsrfToken = (): string | undefined => {
    return this.csrfToken;
  };
}
