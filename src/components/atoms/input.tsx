import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react"
import { cn } from "@/lib/utils"

const fieldClass =
  "w-full rounded-input border bg-background px-3 text-body text-foreground outline-none placeholder:text-muted disabled:bg-surface disabled:text-subtle"

type FieldStyle = {
  invalid?: boolean
  fieldSize?: "small" | "default"
  className?: string
}

function fieldClasses({ invalid, fieldSize = "default", className }: FieldStyle) {
  return cn(
    fieldClass,
    fieldSize === "small" ? "h-9" : "h-11",
    invalid ? "border-danger" : "border-border focus:border-primary",
    className,
  )
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & FieldStyle

export function Input({ invalid, fieldSize, className, ...props }: InputProps) {
  return <input className={fieldClasses({ invalid, fieldSize, className })} {...props} />
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & FieldStyle

export function TextArea({ invalid, className, ...props }: TextAreaProps) {
  return (
    <textarea
      className={fieldClasses({
        invalid,
        className: cn("h-24 py-2", className),
      })}
      {...props}
    />
  )
}
