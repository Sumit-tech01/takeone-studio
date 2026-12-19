"use client";

import * as React from "react";
import { useToast } from "@/components/ui/use-toast";
import { Toast as ToastPrim, ToastViewport } from "@/components/ui/toast";

export function Toaster() {
  const { state } = useToast();
  return (
    <>
      {state.toasts.map(({ id, title, description, action, ...restProps }) => (
        <ToastPrim key={id} {...restProps}>
          {title && <ToastPrimTitle>{title}</ToastPrimTitle>}
          {description && <ToastPrimDescription>{description}</ToastPrimDescription>}
          {action && <ToastPrimAction>{action}</ToastPrimAction>}
          <ToastPrimClose />
        </ToastPrim>
      ))}
      <ToastViewport />
    </>
  );
}

function ToastPrimTitle(props: { children: React.ReactNode }) {
  return <span className="text-sm font-semibold">{props.children}</span>;
}
function ToastPrimDescription(props: { children: React.ReactNode }) {
  return <span className="text-sm opacity-90">{props.children}</span>;
}
function ToastPrimAction(props: { children: React.ReactNode }) {
  return <span>{props.children}</span>;
}
function ToastPrimClose(props: { className?: string }) {
  return (
    <button className="absolute right-1 top-1 rounded-md p-1 text-secondary/50 outline-none hover:bg-secondary hover:text-secondary/100" {...props} />
  );
}
