import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = (props: ToasterProps) => (
  <Sonner
    dir="rtl"
    position="top-center"
    className="toaster group"
    style={
      {
        "--normal-bg": "var(--color-ink)",
        "--normal-text": "var(--color-sheet)",
        "--normal-border": "transparent",
        "--border-radius": "16px",
      } as React.CSSProperties
    }
    toastOptions={{ classNames: { toast: "font-sans !text-[15px] !shadow-xl" } }}
    {...props}
  />
)

export { Toaster }
