import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react"
import { Input, TextArea } from "@/components/atoms/input"
import { cn } from "@/lib/utils"

type Shared = {
  label: string
  hint?: ReactNode
  error?: string
  fieldSize?: "small" | "default"
}

type TextFieldProps = Shared &
  (
    | ({ multiline?: false } & InputHTMLAttributes<HTMLInputElement>)
    | ({ multiline: true } & TextareaHTMLAttributes<HTMLTextAreaElement>)
  )

export function TextField({ label, hint, error, fieldSize = "default", className, multiline, ...props }: TextFieldProps) {
  const invalid = Boolean(error)
  const message = error ?? hint

  return (
    <label className={cn("flex w-full flex-col gap-1", className)}>
      <span className="text-body font-medium text-foreground">{label}</span>
      {multiline ? (
        <TextArea invalid={invalid} {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : (
        <Input invalid={invalid} fieldSize={fieldSize} {...(props as InputHTMLAttributes<HTMLInputElement>)} />
      )}
      {message ? (
        <span className={cn("text-caption", error ? "text-danger" : "text-subtle")}>{message}</span>
      ) : null}
    </label>
  )
}
