"use client";

import * as React from "react";

import { Textarea, type TextareaProps } from "@/components/ui/textarea";

export const AutoResizeTextarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ onChange, ...props }, forwardedRef) => {
    const innerRef = React.useRef<HTMLTextAreaElement | null>(null);

    const resize = React.useCallback(() => {
      const element = innerRef.current;
      if (!element) {
        return;
      }
      element.style.height = "auto";
      element.style.height = `${element.scrollHeight}px`;
    }, []);

    React.useImperativeHandle(forwardedRef, () => innerRef.current as HTMLTextAreaElement);

    React.useEffect(() => {
      resize();
    }, [resize, props.value]);

    return (
      <Textarea
        {...props}
        ref={(node) => {
          innerRef.current = node;
          if (typeof forwardedRef === "function") {
            forwardedRef(node);
          } else if (forwardedRef) {
            forwardedRef.current = node;
          }
        }}
        onChange={(event) => {
          resize();
          onChange?.(event);
        }}
      />
    );
  }
);
AutoResizeTextarea.displayName = "AutoResizeTextarea";
