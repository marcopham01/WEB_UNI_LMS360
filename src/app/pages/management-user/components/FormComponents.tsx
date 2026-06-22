import { Controller } from "react-hook-form";
import { Input, Select, Textarea } from "@/components/ui";
import { UniInputForm } from "@/components/shared/input/UniInputForm";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";
import UniFormSection from "@/components/shared/UniFormSection";

// ================================
// TYPES & INTERFACES
// ================================
interface LecturerFormData {
  // Account Information
  username: string;
  password: string;
  role: "teacher";
  account_status: "active" | "inactive";

  // Personal Information
  fullname: string;
  date_of_birth: string;
  employee_code: string;
  ministry_id: string;
  identity_card: string;
  gender: "male" | "female" | "other";
  identity_card_issue_date: string;
  identity_card_issue_place: string;
  phone: string;
  email: string;
  working_status: "working" | "not_working";
  ethnicity: string;
  nationality: string;
  religion: string;
  address: string;
  ward: string;
  province: string;
  description: string;

  // Academic Information
  faculty_id: number;
  major_id: number;
  specialization: string;
  position: string;
  academic_title: string;
  academic_degree: string;
  employment_type: string;
  status: string;
  hire_date: string;
  teaching_experience: number;
  certificates: string;
  subjects_taught: string[];

  notes: string;
}

interface SelectOptionsProps {
  options: any;
  children?: React.ReactNode;
}

interface FormSectionProps {
  title: string;
  children: React.ReactNode;
}

interface FormFieldProps {
  name: keyof LecturerFormData;
  control: any;
  errors: any;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "file"
    | "select"
    | "radio"
    | "checkbox"
    | "date"
    | "email"
    | "tel"
    | "number";
  placeholder?: string;
  required?: boolean;
  rules?: any;
  children?: React.ReactNode;
  disabled?: boolean;
}

interface FormSelectProps {
  name: keyof LecturerFormData;
  control: any;
  errors: any;
  label: string;
  required?: boolean;
  rules?: any;
  options: any;
  disabled?: boolean;
}

// ================================
// SHARED COMPONENTS
// ================================
export function SelectOptions({ options, children }: SelectOptionsProps) {
  const optionsArray = Array.isArray(options)
    ? options
    : Object.entries(options).map(([value, label]) => ({ value, label }));

  return (
    <>
      {optionsArray.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
      {children}
    </>
  );
}

export function FormSection({ title, children }: FormSectionProps) {
  return (
    <section className="mb-8">
      <div className="mb-4">
        <h3 className="text-primary-600 text-lg font-semibold">{title}</h3>
      </div>
      <div className="grid grid-cols-1 gap-6">{children} </div>
    </section>
  );
}

export function FormField({
  name,
  control,
  errors,
  label,
  type = "text",
  placeholder,
  required = false,
  rules = {},
  children,
  disabled = false,
}: FormFieldProps) {
  return (
    <Controller
      name={name}
      control={control}
      rules={required ? { required: `${label} là bắt buộc`, ...rules } : rules}
      render={({ field: { value, onChange } }) => (
        <UniInputForm
          label={label}
          required={required}
          type={type}
          placeholder={placeholder}
          value={value || ""}
          onChange={onChange}
          error={errors[name]?.message}
          disabled={disabled}
        />
      )}
    />
  );
}

export function FormSelect({
  name,
  control,
  errors,
  label,
  required = false,
  rules = {},
  options,
  disabled = false,
}: FormSelectProps) {
  return (
    <Controller
      name={name}
      control={control}
      rules={required ? { required: `${label} là bắt buộc`, ...rules } : rules}
      render={({ field: { value, onChange } }) => (
        <div>
          <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
            {required ? `${label} *` : label}
          </div>
          <UniSelectForm
            placeholder={`Chọn ${label.toLowerCase()}`}
            options={options as any}
            value={value || ""}
            onChange={onChange}
            disabled={disabled}
          />
          {errors[name]?.message && (
            <div className="mt-1 text-xs text-red-500">
              {errors[name].message}
            </div>
          )}
        </div>
      )}
    />
  );
}

export function FormTextarea({
  name,
  control,
  errors,
  label,
  placeholder,
  rows = 3,
  required = false,
  rules = {},
  disabled = false,
}: {
  name: keyof LecturerFormData;
  control: any;
  errors: any;
  label: string;
  placeholder?: string;
  rows?: number;
  required?: boolean;
  rules?: any;
  disabled?: boolean;
}) {
  return (
    <Controller
      name={name}
      control={control}
      rules={required ? { required: `${label} là bắt buộc`, ...rules } : rules}
      render={({ field: { value, onChange } }) => (
        <div>
          <div className="dark:text-dark-200 mb-1 text-sm font-medium text-gray-700">
            {required ? `${label} *` : label}
          </div>
          <Textarea
            placeholder={placeholder}
            rows={rows}
            value={value || ""}
            onChange={onChange}
            className="dark:!border-dark-600 dark:!bg-dark-800 dark:!text-dark-100 dark:placeholder:!text-dark-400 !border-[#F4BD9E] !bg-white"
            disabled={disabled}
          />
          {errors[name]?.message && (
            <div className="mt-1 text-xs text-red-500">
              {errors[name].message}
            </div>
          )}
        </div>
      )}
    />
  );
}
