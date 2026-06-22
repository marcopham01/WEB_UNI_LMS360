import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useRef, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { UniModal, ExitWarningModal } from "@/components/shared";
import { UniButton } from "@/components/shared/UniButton";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import { UniDatePicker } from "@/components/shared/datepicker/UniDatepicker";
import { Textarea } from "@/components/ui";
import UniFormSection from "@/components/shared/UniFormSection";
import { getAccessToken } from "@/utils/apiUtils";
import axiosInstance from "@/utils/axios";
import { Lecturer } from "@/stores/redux/modules/lecturers";
import { FacultiesApi } from "@/apis";
import { PRESIGNED_UPLOAD } from "@/apis/base/api";

type Option = {
  value: string;
  label: string;
  disabled?: boolean;
};

type Props = {
  open: boolean;
  onClose: () => void;
  statusOptions: Option[];
  statusFilter: string;
  onChangeStatus: (value: string) => void;
  description: string;
  setDescription: (v: string) => void;
  headofDepartment: Lecturer[];
  refetchFaculties: () => void;
};

type FormValues = {
  title: string;
  code: string;
  description: string;
  is_active: boolean;
  logo: string;
  note: string;
  dean_user_id: number | "";
  established_date: string;
  email: string;
  phone: string;
  // office_location: string;
  major_related: string;
  subject_related: string;
};

const generateUUIDV4 = () => {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const processUrl = (url: string) => {
  if (url.startsWith("https")) {
    const urlObject = new URL(url);
    const finalUrl = urlObject.pathname.startsWith("/")
      ? urlObject.pathname.slice(1)
      : urlObject.pathname;
    return decodeURIComponent(finalUrl);
  }

  if (url.startsWith("/")) {
    return url.slice(1);
  }

  return url;
};

export default function AddFacultyModal({
  open,
  onClose,
  description,
  setDescription,
  headofDepartment,
}: Props) {
  const { t } = useTranslation();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
    setValue,
  } = useForm<FormValues>({
    defaultValues: {
      title: "",
      code: "",
      description: "",
      is_active: true,
      logo: "",
      note: "",
      dean_user_id: "",
      established_date: "",
      email: "",
      phone: "",
      // office_location: "",
      major_related:"",
      subject_related:"",
    },
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [abortController, setAbortController] =
    useState<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const queryClient = useQueryClient();
  const [showExitWarning, setShowExitWarning] = useState(false);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortController) {
        abortController.abort();
      }
    };
  }, [abortController]);

  const createFacultyMutation = useMutation({
    mutationFn: (body: any) => FacultiesApi.createFaculty(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["faculties"],
      });

      handleClose();
      toast.success(t("faculties_page.add_modal.toast.create_success"));
    },
    onError: (error: any) => {
      console.error("❌ Create faculty failed:", error);
      toast.error(
        error?.message || t("faculties_page.add_modal.toast.create_error"),
      );
    },
  });

  const getPresignedUrl = async (
    fileUrl: string,
  ): Promise<Record<string, string> | null> => {
    const options = {
      method: "POST",
      url: PRESIGNED_UPLOAD,
      data: { file_paths: [fileUrl] },
      headers: {
        "Content-Type": "application/json",
        Authorization: getAccessToken(),
      },
    };

    try {
      const response = await axiosInstance(options);
      const presigned_urls = response.data.data?.presigned_urls;

      if (!presigned_urls) {
        toast.warning(t("faculties_page.add_modal.toast.presigned_busy"));
        return null;
      }

      return presigned_urls;
    } catch (error: any) {
      toast.error(t("faculties_page.add_modal.toast.system_busy"));
      return null;
    }
  };

  const uploadFile = async (
    file: File,
    presignedUrls: Record<string, string>,
    onProgress?: (progress: number) => void,
  ): Promise<boolean> => {
    try {
      const fileKey = Object.keys(presignedUrls)[0];
      const presignedUrl = presignedUrls[fileKey];

      if (!presignedUrl) {
        throw new Error("No presigned URL found");
      }

      console.log("🚀 Uploading file:", {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        presignedUrl: presignedUrl.substring(0, 100) + "...",
      });

      const controller = new AbortController();
      setAbortController(controller);

      // Try axios first, fallback to fetch if needed
      let response;
      try {
        response = await axiosInstance.put(presignedUrl, file, {
          headers: {
            "Content-Type": file.type,
          },
          signal: controller.signal,
          onUploadProgress: (progressEvent) => {
            if (progressEvent.total) {
              const progress = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total,
              );
              onProgress?.(progress);
            }
          },
        });
      } catch (axiosError: any) {
        // If axios fails, try with fetch as fallback
        console.log("🔄 Axios failed, trying fetch...", axiosError);

        const fetchResponse = await fetch(presignedUrl, {
          method: "PUT",
          body: file,
          headers: {
            "Content-Type": file.type,
          },
          signal: controller.signal,
        });

        if (!fetchResponse.ok) {
          throw new Error(
            `Fetch upload failed: ${fetchResponse.status} ${fetchResponse.statusText}`,
          );
        }

        // Create a mock response object for consistency
        response = { status: fetchResponse.status };
      }

      console.log("✅ Upload successful:", response.status);
      return response.status === 200;
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.log("Upload cancelled");
        return false;
      }

      console.error("❌ Upload error:", {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url?.substring(0, 100) + "...",
          method: error.config?.method,
          headers: error.config?.headers,
        },
      });

      // More specific error messages
      if (
        error.message?.includes("CORS") ||
        error.message?.includes("Access-Control-Allow-Origin")
      ) {
        toast.error(
          "Lỗi CORS: S3 bucket chưa được cấu hình cho localhost. Vui lòng liên hệ admin.",
        );
      } else if (error.response?.status === 403) {
        toast.error("Lỗi quyền truy cập S3. Vui lòng thử lại.");
      } else if (error.response?.status === 404) {
        toast.error("Presigned URL đã hết hạn. Vui lòng thử lại.");
      } else if (
        error.code === "NETWORK_ERROR" ||
        error.message === "Failed to fetch"
      ) {
        toast.error(
          "Lỗi kết nối mạng hoặc CORS. Vui lòng kiểm tra internet và cấu hình S3.",
        );
      } else {
        toast.warning(t("faculties_page.add_modal.toast.upload_failed"));
      }

      return false;
    }
  };

  const uploadFileS3 = async (
    file: File,
    storePath = "danhgia/sogd",
    maxRetries = 3,
  ) => {
    if (!file) {
      throw new Error("File không tồn tại.");
    }

    // Validate file
    const maxSize = 2 * 1024 * 1024; // 2MB
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];

    if (file.size > maxSize) {
      throw new Error("File không được vượt quá 2MB");
    }
    if (!allowedTypes.includes(file.type)) {
      throw new Error("Chỉ chấp nhận file JPG, PNG");
    }

    const originFileName = file.name;
    const uid = generateUUIDV4();
    const fileUrl = `${storePath}/${uid}/${originFileName}`.replace(
      /\s+/g,
      "_",
    );

    // Retry logic
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const presignedUrls = await getPresignedUrl(fileUrl);
        if (!presignedUrls) {
          throw new Error("Failed to get presigned URL.");
        }

        const uploadSuccess = await uploadFile(
          file,
          presignedUrls,
          (progress) => {
            setUploadProgress(progress);
          },
        );

        if (uploadSuccess) {
          const urlWithCredential = presignedUrls[fileUrl];
          const finalUrl = processUrl(decodeURIComponent(urlWithCredential));

          return {
            url: finalUrl,
            fileName: originFileName,
            originUrl: fileUrl,
            urlWithCredential,
          };
        } else {
          throw new Error("Failed to upload file.");
        }
      } catch (error) {
        if (attempt === maxRetries) {
          throw error;
        }
        // Wait before retry (exponential backoff)
        await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
        console.log(`Upload attempt ${attempt} failed, retrying...`);
      }
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      // Validate file type
      const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
      if (!allowedTypes.includes(file.type)) {
        toast.warning("Chỉ chấp nhận file JPG, PNG");
        return;
      }

      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.warning("File không được vượt quá 2MB");
        return;
      }

      setLogoFile(file);
      setUploadProgress(0);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("File selection error:", error);
      toast.error("Có lỗi khi chọn file");
    }
  };

  // upload handled inline during submit in this modal

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      // Simulate file input change
      handleFileSelect({
        target: { files: [file] },
      } as unknown as React.ChangeEvent<HTMLInputElement>);
    }
  };

  const removeFile = () => {
    // Cancel ongoing upload
    if (abortController) {
      abortController.abort();
      setAbortController(null);
    }

    setLogoFile(null);
    setLogoPreview("");
    setUploadProgress(0);
    setValue("logo", "");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCreateSubmit = async (formData: FormValues) => {
    // Upload file trước nếu có
    let uploadedLogoUrl: string | undefined = undefined;
    if (logoFile) {
      setUploadLoading(true);
      try {
        const uploadResult = await uploadFileS3(logoFile, "faculty/logos");
        if (uploadResult) {
          uploadedLogoUrl = uploadResult.url;
        }
      } catch (error) {
        console.error("Upload failed:", error);
        toast.warning("Upload thất bại: " + (error as Error).message);
        setUploadLoading(false);
        return;
      } finally {
        setUploadLoading(false);
      }
    }

    const {
      title,
      code,
      is_active,
      logo,
      note,
      dean_user_id,
      established_date,
      email,
      phone,
      // office_location,
      major_related,
      subject_related,
    } = formData;

    // Convert date DD-MM-YYYY -> ISO (nếu có)
    let formattedDate = "";
    if (established_date) {
      const [d, m, y] = established_date.split("-");
      formattedDate = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}T00:00:00Z`;
    }

  const body: any = {
    title: title?.trim(),
    code: code?.trim(),
    description,
    is_active,
    logo: uploadedLogoUrl || logo,
    note,
    dean_user_id: dean_user_id || undefined,
    email,
    phone,
    // office_location,
    major_related,
    subject_related,
  };

  // ✅ Only include established_date if it exists
  if (formattedDate) {
    body.established_date = null;
  }


    createFacultyMutation.mutate(body);
  };

  const handleClose = () => {
    if (isDirty && !createFacultyMutation.isSuccess) {
      setShowExitWarning(true);
    } else {
      reset();
      setLogoFile(null);
      setLogoPreview("");
      setDescription("");
      onClose();
    }
  };

  const handleConfirmExit = () => {
    reset();
    setLogoFile(null);
    setLogoPreview("");
    setDescription("");
    setShowExitWarning(false);
    onClose();
  };

  const handleCancelExit = () => {
    setShowExitWarning(false);
  };

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("faculties_page.add_modal.title")}
      size="lg"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton
            variant="outline"
            onClick={handleClose}
            className="w-36"
            type="button"
          >
            {t("faculties_page.add_modal.cancel")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="add-faculty-form"
            disabled={
              isSubmitting || uploadLoading || createFacultyMutation.isPending
            }
          >
            {uploadLoading
              ? t("faculties_page.add_modal.submit.uploading")
              : createFacultyMutation.isPending
                ? t("faculties_page.add_modal.submit.creating")
                : t("faculties_page.add_modal.submit.create")}
          </UniButton>
        </div>
      }
    >
      <form id="add-faculty-form" onSubmit={handleSubmit(handleCreateSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <UniInputForm
                label={t("faculties_page.add_modal.form.title.label")}
                required={true}
                type="text"
                placeholder={t(
                  "faculties_page.add_modal.form.title.placeholder",
                )}
                error={errors.title?.message}
                {...register("title", {
                  required: t(
                    "faculties_page.add_modal.form.title.required",
                  ) as string,
                })}
              />
            </div>

            <div>
              <UniInputForm
                label={t("faculties_page.add_modal.form.code.label")}
                required={true}
                type="text"
                placeholder={t(
                  "faculties_page.add_modal.form.code.placeholder",
                )}
                error={errors.code?.message}
                {...register("code", {
                  required: t(
                    "faculties_page.add_modal.form.code.required",
                  ) as string,
                })}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 flex items-center justify-between text-sm font-medium text-gray-700">
                <span>
                  {t("faculties_page.add_modal.form.description.label")}
                </span>
                <span className="dark:text-dark-400 text-xs text-gray-500">
                  {description.length}/100
                </span>
              </div>
              <Textarea
                placeholder={t(
                  "faculties_page.add_modal.form.description.placeholder",
                )}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, 100))}
                className="dark:!border-dark-600 dark:!bg-dark-800 dark:!text-dark-100 dark:placeholder:!text-dark-400 !border-[#F4BD9E] !bg-white"
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.add_modal.form.status.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="is_active"
                rules={{
                  required: t(
                    "faculties_page.add_modal.form.status.required",
                  ) as string,
                }}
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "faculties_page.add_modal.form.status.placeholder",
                    )}
                    options={[
                      {
                        value: "true",
                        label: t("faculties_page.add_modal.form.status.active"),
                      },
                      {
                        value: "false",
                        label: t(
                          "faculties_page.add_modal.form.status.inactive",
                        ),
                      },
                    ]}
                    value={
                      value === true ? "true" : value === false ? "false" : ""
                    }
                    onChange={(v) => onChange(v === "true")}
                  />
                )}
              />
              {errors.is_active?.message && (
                <div className="mt-1 text-xs text-red-500">
                  {errors.is_active.message}
                </div>
              )}
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.add_modal.form.dean.label")}
              </div>
              <Controller
                control={control}
                name="dean_user_id"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "faculties_page.add_modal.form.dean.placeholder",
                    )}
                    options={headofDepartment.map((lecturer) => ({
                      value: lecturer.id.toString(),
                      label: lecturer.user_fullname,
                    }))}
                    value={value ? value.toString() : ""}
                    onChange={(v) => onChange(Number(v))}
                  />
                )}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.add_modal.form.established_date.label")}{" "}
              </div>
              <Controller
                control={control}
                name="established_date"
                rules={{}}
                render={({ field: { value, onChange } }) => (
                  <UniDatePicker
                    placeholder={t(
                      "faculties_page.add_modal.form.established_date.placeholder",
                    )}
                    value={value || ""}
                    onChange={(_, dateStr: string) => onChange(dateStr)}
                    options={{ dateFormat: "d-m-Y" }}
                    error={errors.established_date?.message}
                  />
                )}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.add_modal.form.phone.label")}
              </div>
              <UniInputForm
                type="text"
                placeholder={t(
                  "faculties_page.add_modal.form.phone.placeholder",
                )}
                error={errors.phone?.message}
                {...register("phone")}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.add_modal.form.email.label")}
              </div>
              <UniInputForm
                type="email"
                placeholder={t(
                  "faculties_page.add_modal.form.email.placeholder",
                )}
                error={errors.email?.message}
                {...register("email")}
              />
            </div>

            {/* <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.add_modal.form.office_location.label")}
              </div>
              <UniInputForm
                type="text"
                placeholder={t(
                  "faculties_page.add_modal.form.office_location.placeholder",
                )}
                error={errors.office_location?.message}
                {...register("office_location")}
              />
            </div> */}

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.add_modal.form.major_related.label")}
              </div>
              <UniInputForm
                type="text"
                placeholder={t(
                  "faculties_page.add_modal.form.major_related.placeholder",
                )}
                error={errors.major_related?.message}
                {...register("major_related")}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.add_modal.form.subject_related.label")}
              </div>
              <UniInputForm
                type="text"
                placeholder={t(
                  "faculties_page.add_modal.form.subject_related.placeholder",
                )}
                error={errors.subject_related?.message}
                {...register("subject_related")}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.add_modal.form.note.label")}
              </div>
              <UniInputForm
                type="text"
                placeholder={t(
                  "faculties_page.add_modal.form.note.placeholder",
                )}
                error={errors.note?.message}
                {...register("note")}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-2 text-sm font-medium text-gray-700">
                {t("faculties_page.add_modal.upload.section_title")}
              </div>

              {logoFile && logoPreview ? (
                <div className="space-y-3">
                  {/* Preview */}
                  <div className="relative inline-block">
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="dark:border-dark-600 h-24 w-auto rounded border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={removeFile}
                      className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs text-white hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700"
                    >
                      ×
                    </button>
                  </div>

                  {/* File info */}
                  <div className="dark:bg-dark-700 dark:text-dark-300 rounded bg-gray-50 p-2 text-sm text-gray-600">
                    <p>
                      <strong>
                        {t("faculties_page.add_modal.upload.file_name")}
                      </strong>{" "}
                      {logoFile.name}
                    </p>
                    <p>
                      <strong>
                        {t("faculties_page.add_modal.upload.file_size")}
                      </strong>{" "}
                      {(logoFile.size / 1024).toFixed(1)} KB
                    </p>
                    <p>
                      <strong>
                        {t("faculties_page.add_modal.upload.file_type")}
                      </strong>{" "}
                      {logoFile.type}
                    </p>
                  </div>

                  {/* Upload progress */}
                  {uploadLoading && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="dark:text-dark-300 text-gray-600">
                          {t("faculties_page.add_modal.upload.uploading", {
                            defaultValue: "Đang tải lên...",
                          })}
                        </span>
                        <span className="dark:text-dark-300 text-gray-600">
                          {uploadProgress}%
                        </span>
                      </div>
                      <div className="dark:bg-dark-600 h-2 w-full rounded-full bg-gray-200">
                        <div
                          className="h-2 rounded-full bg-blue-600 transition-all duration-300 dark:bg-blue-500"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="dark:border-dark-600 dark:text-dark-300 dark:hover:border-dark-500 dark:hover:bg-dark-700/50 flex min-h-24 cursor-pointer items-center justify-center rounded border-2 border-dashed border-gray-300 p-4 text-center text-gray-600 transition-colors hover:border-gray-400 hover:bg-gray-50"
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div>
                    <svg
                      className="mx-auto mb-2 h-8 w-8 text-red-500 dark:text-red-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    <div className="mb-1 text-sm font-medium">
                      {t("faculties_page.add_modal.upload.drop_or_click")}
                    </div>
                    <div className="dark:text-dark-400 text-xs text-gray-500">
                      {t("faculties_page.add_modal.upload.hint")}
                    </div>
                  </div>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg"
                onChange={handleFileSelect}
                className="hidden"
              />

              {/* Hướng dẫn */}
              <div className="dark:text-dark-400 mt-2 text-xs text-gray-500">
                {t("faculties_page.add_modal.upload.note")}
              </div>
            </div>
          </div>
        </UniFormSection>
      </form>
      {/* Exit Warning Modal */}
      <ExitWarningModal
        open={showExitWarning}
        onClose={handleCancelExit}
        onConfirm={handleConfirmExit}
      />
    </UniModal>
  );
}
