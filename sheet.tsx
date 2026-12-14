"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";

// shadcn/ui Sheet (Radix Dialog): accessible slide-in panel with focus trap and Esc to close.
export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetTitle = Dialog.Title;

export function SheetContent({ children, className, side = "end" }: { children: React.ReactNode; className?: string; side?: "start" | "end" }) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[80] bg-ink/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <Dialog.Content
        aria-describedby={undefined}
        className={cn(
          "fixed inset-y-0 z-[90] flex w-[86vw] max-w-sm flex-col bg-navy-950 text-white shadow-luxe duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out",
          side === "end"
            ? "end-0 border-s border-gold-400/20 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left ltr:data-[state=closed]:slide-out-to-right ltr:data-[state=open]:slide-in-from-right"
            : "start-0 border-e border-gold-400/20",
          className
        )}
      >
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
