"use client";

import { useState } from "react";
import Script from "next/script";
import { Languages } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement: new (
          options: { pageLanguage: string },
          elementId: string,
        ) => unknown;
      };
    };
  }
}

const WIDGET_ELEMENT_ID = "google_translate_element";
const WIDGET_SCRIPT_SRC =
  "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";

function initTranslateWidget() {
  const TranslateElement = window.google?.translate?.TranslateElement;
  if (!TranslateElement) return;
  new TranslateElement({ pageLanguage: "sv" }, WIDGET_ELEMENT_ID);
}

// The Google Translate widget adds roughly 115 KB of JavaScript and a global
// stylesheet. Only visitors who ask for it pay for it, so it is loaded on the
// first click instead of on every page view.
export default function GoogleTranslate() {
  const [isRequested, setIsRequested] = useState(false);

  function handleRequest() {
    // The widget script calls this global once it has loaded, so it has to be
    // in place before the script is added to the page.
    window.googleTranslateElementInit = initTranslateWidget;
    setIsRequested(true);
  }

  if (!isRequested) {
    return (
      <button
        type="button"
        onClick={handleRequest}
        aria-label="Översätt sidan"
        className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
      >
        <Languages />
      </button>
    );
  }

  return (
    <>
      <Languages aria-hidden className="size-4 shrink-0" />
      <span className="overflow-hidden" id={WIDGET_ELEMENT_ID}></span>
      <Script src={WIDGET_SCRIPT_SRC} strategy="afterInteractive" />
    </>
  );
}
