import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Faculty } from "../faculties-datatable/facultyTypes";
import { UniModal } from "@/components/shared";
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

type Props = {
  open: boolean;
  onClose: () => void;
  faculty: Faculty | null;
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

export default function EditFacultyModal({
  open,
  onClose,
  faculty,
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
    getValues,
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
      major_related: "",
      subject_related: "",
    },
  });

  const [description, setDescription] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);

  const queryClient = useQueryClient();

  useEffect(() => {
    if (open && faculty) {
      let formattedDate = "";
      if (faculty.established_date) {
        const date = new Date(faculty.established_date);
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const year = date.getFullYear();
        formattedDate = `${day}-${month}-${year}`;
      }

      let deanUserId = "";
      if (faculty.dean_user_id) {
        if (headofDepartment.length > 0) {
          const deanExists = headofDepartment.some(
            (lecturer) =>
              lecturer.id === faculty.dean_user_id ||
              lecturer.id.toString() === faculty.dean_user_id.toString(),
          );
          deanUserId = deanExists ? faculty.dean_user_id.toString() : "";
        } else {
          deanUserId = faculty.dean_user_id.toString();
        }
      }

      const formValues: any = {
        title: faculty.title || "",
        code: faculty.code || "",
        description: faculty.description || "",
        is_active: faculty.is_active,
        logo: faculty.logo || "",
        note: faculty.note || "",
        dean_user_id: deanUserId,
        established_date: formattedDate,
        email: faculty.email || "",
        phone: faculty.phone || "",
        // office_location: faculty.office_location || "",
        major_related: faculty.major_related || "",
        subject_related: faculty.subject_related || "",
      };

      reset(formValues);
      setDescription(faculty.description || "");
      // no preview UI in edit modal
    } else if (!open) {
      // Clear form when modal closes
      reset({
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
        major_related: "",
        subject_related:"",
      });
      setDescription("");
      setLogoFile(null);
    }
  }, [open, faculty, headofDepartment, reset]);

  // Effect để re-validate dean_user_id khi headofDepartment load sau
  useEffect(() => {
    if (
      open &&
      faculty &&
      faculty.dean_user_id &&
      headofDepartment.length > 0
    ) {
      const currentDeanValue = getValues("dean_user_id");

      // Nếu form chưa có giá trị dean hoặc giá trị hiện tại khác với faculty
      if (!currentDeanValue || currentDeanValue !== faculty.dean_user_id) {
        const deanExists = headofDepartment.some(
          (lecturer) =>
            lecturer.id === faculty.dean_user_id ||
            lecturer.id.toString() === faculty.dean_user_id.toString(),
        );

        if (deanExists) {
          setValue("dean_user_id", faculty.dean_user_id);
        }
      }
    }
  }, [open, faculty, headofDepartment, setValue, getValues]);

  const updateFacultyMutation = useMutation({
    mutationFn: ({ id, body }: { id: number; body: any }) =>
      FacultiesApi.updateFaculty(id, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["faculties"],
      });
      handleClose();
      toast.success(t("faculties_page.edit_modal.toast.update_success"));
    },
    onError: (error: any) => {
      console.error("❌ Update faculty failed:", error);
      toast.error(
        error?.message || t("faculties_page.edit_modal.toast.update_error"),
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
        toast.warning("Hệ thống đang bận. Vui lòng đợi trong giây lát.");
        return null;
      }

      return presigned_urls;
    } catch (error: any) {
      console.error("Presigned URL error:", error);
      toast.error(t("faculties_page.add_modal.toast.system_busy"));
      return null;
    }
  };

  const uploadFile = async (
    file: File,
    presignedUrls: Record<string, string>,
  ): Promise<boolean> => {
    try {
      const fileKey = Object.keys(presignedUrls)[0];
      const presignedUrl = presignedUrls[fileKey];

      if (!presignedUrl) {
        throw new Error("No presigned URL found");
      }

      const response = await axiosInstance.put(presignedUrl, file, {
        headers: {
          "Content-Type": file.type,
        },
      });

      return response.status === 200;
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.warning(t("faculties_page.add_modal.toast.upload_failed"));
      return false;
    }
  };

  const uploadFileS3 = async (file: File, storePath = "faculty/logos") => {
    if (!file) {
      throw new Error("File không tồn tại.");
    }

    const originFileName = file.name;
    const uid = generateUUIDV4();
    const fileUrl = `${storePath}/${uid}/${originFileName}`.replace(
      /\s+/g,
      "_",
    );

    try {
      const presignedUrls = await getPresignedUrl(fileUrl);
      if (!presignedUrls) {
        throw new Error("Failed to get presigned URL.");
      }

      const uploadSuccess = await uploadFile(file, presignedUrls);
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
      throw error;
    }
  };

  // No upload field UI in edit modal; only background upload when a file is present

  const handleUpdateSubmit = async (formValues: FormValues) => {
    if (!faculty) return;

    console.log("🚀 Update form submitted for faculty:", faculty.id);

    // Upload file trước nếu có
    if (logoFile) {
      setUploadLoading(true);
      try {
        const uploadResult = await uploadFileS3(logoFile, "faculty/logos");
        if (uploadResult) {
          setValue("logo", uploadResult.url);
        }
      } catch (error) {
        console.error("Upload failed:", error);
        toast.warning(
          t("faculties_page.edit_modal.toast.upload_failed_with_msg", {
            message: (error as Error).message,
          }),
        );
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
    } = formValues;

    // Fix logo URL - remove duplicated URLs
    let cleanLogo = logo || "";
    if (cleanLogo && cleanLogo.includes("https://")) {
      // Extract only the last valid URL if duplicated
      const urlParts = cleanLogo.split("https://");
      if (urlParts.length > 2) {
        cleanLogo = `https://${urlParts[urlParts.length - 1]}`;
      }
    }

    // Convert date DD-MM-YYYY -> ISO format for API
    let formattedDate = "";
    if (established_date) {
      const [day, month, year] = established_date.split("-");
      formattedDate = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T00:00:00Z`;
    }

    const body = {
      title: title?.trim(),
      code: code?.trim(),
      description,
      is_active,
      logo: cleanLogo,
      note,
      dean_user_id: dean_user_id || undefined,
      established_date: formattedDate, // Use ISO format
      email,
      phone,
      // office_location,
      major_related,
      subject_related,
    };

    console.log("🔥 Update payload:", body);
    updateFacultyMutation.mutate({ id: faculty.id, body });
  };

  const handleClose = () => {
    reset({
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
      major_related: "",
      subject_related: "",
    });
    setLogoFile(null);
    setDescription("");
    onClose();
  };

  if (!faculty) return null;

  return (
    <UniModal
      open={open}
      onClose={handleClose}
      titleText={t("faculties_page.edit_modal.title")}
      size="lg"
      footer={
        <div className="flex w-full items-center gap-3">
          <UniButton
            variant="outline"
            onClick={handleClose}
            className="w-36"
            type="button"
          >
            {t("faculties_page.edit_modal.cancel")}
          </UniButton>
          <UniButton
            variant="primary"
            className="w-full flex-1"
            type="submit"
            form="edit-faculty-form"
            disabled={
              isSubmitting || uploadLoading || updateFacultyMutation.isPending
            }
          >
            {uploadLoading
              ? t("faculties_page.edit_modal.submit.uploading")
              : updateFacultyMutation.isPending
                ? t("faculties_page.edit_modal.submit.updating")
                : t("faculties_page.edit_modal.submit.update")}
          </UniButton>
        </div>
      }
    >
      <form id="edit-faculty-form" onSubmit={handleSubmit(handleUpdateSubmit)}>
        <UniFormSection>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <UniInputForm
                label={t("faculties_page.edit_modal.form.title.label")}
                required={true}
                type="text"
                placeholder={t(
                  "faculties_page.edit_modal.form.title.placeholder",
                )}
                error={errors.title?.message}
                {...register("title", {
                  required: t(
                    "faculties_page.edit_modal.form.title.required",
                  ) as string,
                })}
              />
            </div>

            <div>
              <UniInputForm
                label={t("faculties_page.edit_modal.form.code.label")}
                required={true}
                type="text"
                placeholder={t(
                  "faculties_page.edit_modal.form.code.placeholder",
                )}
                error={errors.code?.message}
                {...register("code", {
                  required: t(
                    "faculties_page.edit_modal.form.code.required",
                  ) as string,
                })}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 flex items-center justify-between text-sm font-medium text-gray-700">
                <span>
                  {t("faculties_page.edit_modal.form.description.label")}
                </span>
                <span className="dark:text-dark-400 text-xs text-gray-500">
                  {description.length}/100
                </span>
              </div>
              <Textarea
                placeholder={t(
                  "faculties_page.edit_modal.form.description.placeholder",
                )}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, 100))}
                className="dark:!border-dark-600 dark:!bg-dark-800 dark:!text-dark-100 dark:placeholder:!text-dark-400 !border-[#F4BD9E] !bg-white"
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.edit_modal.form.status.label")}{" "}
                <span className="text-red-500 dark:text-red-400">*</span>
              </div>
              <Controller
                control={control}
                name="is_active"
                render={({ field: { value, onChange } }) => (
                  <UniSelectForm
                    placeholder={t(
                      "faculties_page.edit_modal.form.status.placeholder",
                    )}
                    options={[
                      {
                        value: "true",
                        label: t(
                          "faculties_page.edit_modal.form.status.active",
                        ),
                      },
                      {
                        value: "false",
                        label: t(
                          "faculties_page.edit_modal.form.status.inactive",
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
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.edit_modal.form.dean.label")}
              </div>
              <Controller
                control={control}
                name="dean_user_id"
                render={({ field: { value, onChange } }) => {
                  // Xác định giá trị hiển thị: ưu tiên faculty.dean_user_id nếu có
                  const displayValue = (() => {
                    // Nếu có faculty và dean_user_id, kiểm tra xem có tồn tại trong options không
                    if (faculty?.dean_user_id && headofDepartment.length > 0) {
                      const deanExists = headofDepartment.some(
                        (lecturer) =>
                          lecturer.id === faculty.dean_user_id ||
                          lecturer.id.toString() ===
                            faculty.dean_user_id.toString(),
                      );
                      if (deanExists) {
                        return faculty.dean_user_id.toString();
                      }
                    }
                    // Fallback về value từ form
                    return value ? value.toString() : "";
                  })();

                  return (
                    <UniSelectForm
                      placeholder={t(
                        "faculties_page.edit_modal.form.dean.placeholder",
                      )}
                      options={headofDepartment.map((lecturer) => ({
                        value: lecturer.id.toString(),
                        label: lecturer.user_fullname,
                      }))}
                      value={displayValue}
                      onChange={(v) => onChange(v ? Number(v) : "")}
                    />
                  );
                }}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.edit_modal.form.established_date.label")}
              </div>
              <Controller
                control={control}
                name="established_date"
                render={({ field: { value, onChange } }) => (
                  <UniDatePicker
                    placeholder={t(
                      "faculties_page.edit_modal.form.established_date.placeholder",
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
                {t("faculties_page.edit_modal.form.phone.label")}
              </div>
              <UniInputForm
                type="text"
                placeholder={t(
                  "faculties_page.edit_modal.form.phone.placeholder",
                )}
                error={errors.phone?.message}
                {...register("phone")}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.edit_modal.form.email.label")}
              </div>
              <UniInputForm
                type="email"
                placeholder={t(
                  "faculties_page.edit_modal.form.email.placeholder",
                )}
                error={errors.email?.message}
                {...register("email")}
              />
            </div>

            {/* <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.edit_modal.form.office_location.label")}
              </div>
              <UniInputForm
                type="text"
                placeholder={t(
                  "faculties_page.edit_modal.form.office_location.placeholder",
                )}
                error={errors.office_location?.message}
                {...register("office_location")}
              />
            </div> */}

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.edit_modal.form.major_related.label")}
              </div>
              <UniInputForm
                type="text"
                placeholder={t(
                  "faculties_page.edit_modal.form.major_related.placeholder",
                )}
                error={errors.major_related?.message}
                {...register("major_related")}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.edit_modal.form.subject_related.label")}
              </div>
              <UniInputForm
                type="text"
                placeholder={t(
                  "faculties_page.edit_modal.form.subject_related.placeholder",
                )}
                error={errors.subject_related?.message}
                {...register("subject_related")}
              />
            </div>

            <div>
              <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
                {t("faculties_page.edit_modal.form.note.label")}
              </div>
              <UniInputForm
                type="text"
                placeholder={t(
                  "faculties_page.edit_modal.form.note.placeholder",
                )}
                error={errors.note?.message}
                {...register("note")}
              />
            </div>

            <div className="dark:text-dark-400 mt-2 text-xs text-gray-500">
              {t("faculties_page.edit_modal.upload_note")}
            </div>
          </div>
        </UniFormSection>
      </form>
    </UniModal>
  );
}
