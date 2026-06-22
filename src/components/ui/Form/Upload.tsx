// Import Dependencies
import {
  useRef,
  InputHTMLAttributes,
  ReactNode,
  ChangeEvent,
  forwardRef,
} from "react";
import { useMergedRef } from "@/hooks";
import { ACCEPT } from "@/utils/fileUtils";

interface UploadProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "hidden" | "onChange" | "children"
  > {
  onChange?: (file: File[]) => void;
  children: (props: any) => ReactNode;
  disabled?: boolean;
  inputProps?: Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "hidden" | "ref"
  >;
  acceptPreset?: keyof typeof ACCEPT;
}

// ----------------------------------------------------------------------

const Upload = forwardRef<HTMLInputElement, UploadProps>((props, ref) => {
  const {
    onChange = () => {},
    children,
    accept,
    acceptPreset,
    name,
    form,
    disabled,
    capture,
    inputProps,
    ...rest
  } = props;

  const inputRef = useRef<HTMLInputElement>(null);

  const onClick = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.click();
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.currentTarget.files;
    if (!files) return;

    onChange(Array.from(files));
  };

  const mergedRef = useMergedRef(ref, inputRef);

  return (
    <>
      {children({ onClick, disabled, ...rest })}

      <input
        hidden
        type="file"
        accept={accept ?? (acceptPreset ? ACCEPT[acceptPreset] : undefined)}
        onChange={handleChange}
        ref={mergedRef}
        name={name}
        form={form}
        capture={capture}
        disabled={disabled}
        {...inputProps}
      />
    </>
  );
});

Upload.displayName = "Upload";

export { Upload };
