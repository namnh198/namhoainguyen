import Link from "next/link";
import type { ComponentProps } from "react";

import styles from "@/components/arc/button/button.module.css";

/** Navigation that looks like an Arc button. Arc's Button renders a <button>, which must not wrap a link. */
export function ButtonLink({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: "primary" | "secondary" | "ghost" }) {
  return <Link {...props} className={[styles.button, styles[variant], styles.md, className].filter(Boolean).join(" ")} />;
}
