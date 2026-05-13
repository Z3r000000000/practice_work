import { LabelHTMLAttributes } from "react";

type Props = LabelHTMLAttributes<HTMLLabelElement>;

export function Label({ className = "", ...rest }: Props) {
  return (
    <label
      className={`mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500 ${className}`}
      {...rest}
    />
  );
}
