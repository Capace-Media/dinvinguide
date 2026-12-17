import parse, {
  type DOMNode,
  domToReact,
  Element,
  type HTMLReactParserOptions,
  Text,
} from "html-react-parser";
import Image from "next/image";
import { isOptimizableImageSrc } from "@/lib/utils/optimizable-image";

const BLOCK_ELEMENTS = [
  "div",
  "section",
  "article",
  "ul",
  "ol",
  "table",
  "blockquote",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
];

const INLINE_PARENTS = ["a", "span", "strong", "em", "b", "i", "u", "code"];

// Helper function to check if a node contains block elements (recursively)
function containsBlockElements(node: DOMNode): boolean {
  if (!(node instanceof Element)) return false;

  for (const child of node.children) {
    if (child instanceof Element && BLOCK_ELEMENTS.includes(child.name)) {
      return true;
    }
    // Recursively check children
    if (containsBlockElements(child as DOMNode)) {
      return true;
    }
  }
  return false;
}

// Page builder shortcodes (`[section]`, `[row]`) that were migrated into the
// content as literal `*section*` / `*row*` text.
const LEFTOVER_SHORTCODES = /\*(?:section|row)\*/g;

export default function handleParse(
  content?: string | null,
  parseClasses?: string,
  noWrapper?: boolean,
) {
  if (!content) {
    return null;
  }

  // Skip preprocessing entirely - let html-react-parser handle it with strict options
  const options: HTMLReactParserOptions = {
    replace: (domNode: DOMNode) => {
      if (domNode instanceof Text && LEFTOVER_SHORTCODES.test(domNode.data)) {
        LEFTOVER_SHORTCODES.lastIndex = 0;
        return <>{domNode.data.replace(LEFTOVER_SHORTCODES, "")}</>;
      }

      if (!(domNode instanceof Element)) return;

      // Force all problematic nesting to be valid
      if (domNode.name === "p") {
        // Check if p contains ANY block elements (even nested ones)
        if (containsBlockElements(domNode)) {
          return (
            <div className={domNode.attribs?.class}>
              {domToReact(domNode.children as DOMNode[], options)}
            </div>
          );
        }
      }

      // Convert div inside inline elements to span
      if (
        domNode.name === "div" &&
        domNode.parent instanceof Element &&
        INLINE_PARENTS.includes(domNode.parent.name)
      ) {
        return (
          <span className={domNode.attribs?.class}>
            {domToReact(domNode.children as DOMNode[], options)}
          </span>
        );
      }

      // ... rest of your existing image/link logic ...
      if (domNode.name === "img") {
        // Just fix the src URL and let Next.js handle the rest. Some WordPress
        // images only have `data-src` (lazy loading); with no URL at all, drop
        // the image rather than crash the whole page.
        let src: string | undefined =
          domNode.attribs?.src || domNode.attribs?.["data-src"];
        // biome-ignore lint/complexity/noUselessFragments: html-react-parser only accepts a React element here; returning null would keep the default <img>
        if (!src) return <></>;

        // Fix URL if needed
        src = src.replace(
          /^.*\/app\/uploads\//,
          "https://cloud.dinvinguide.se/wp-content/uploads/",
        );
        if (src.includes("http://") && !src.includes("https://")) {
          src = src.replace("http://", "https://");
        }
        if (src.includes("https://media.")) {
          src = src.replace("https://media.", "https://cloud.");
        }
        // Transform dinvinguide.se to cloud.dinvinguide.se
        if (src.includes("https://dinvinguide.se/")) {
          src = src.replace(
            "https://dinvinguide.se/",
            "https://cloud.dinvinguide.se/",
          );
        }

        // Parse width and height, provide defaults if not available
        const width = domNode.attribs.width
          ? parseInt(domNode.attribs.width, 10)
          : 800;
        const height = domNode.attribs.height
          ? parseInt(domNode.attribs.height, 10)
          : 600;

        // Check if the image is inside a paragraph
        const isInsideParagraph =
          domNode.parent instanceof Element && domNode.parent.name === "p";

        // Check if we're inside an inline parent element
        const isInsideInlineElement =
          domNode.parent instanceof Element &&
          INLINE_PARENTS.includes(domNode.parent.name);

        const imageComponent = (
          <Image
            // Only hosts in `images.remotePatterns` can be optimized.
            unoptimized={!isOptimizableImageSrc(src)}
            src={src}
            // An image without alt text in WordPress gets an empty one: a
            // generic text tells a screen reader or search engine nothing.
            alt={domNode.attribs.alt?.trim() ?? ""}
            width={width || 300}
            height={height || 300}
            loading="lazy"
            style={{
              width: "100%",
              maxWidth: `${width}px`,
              height: "auto",
              objectFit: "cover",
            }}
            className={domNode.attribs.class}
            sizes={domNode?.attribs?.sizes}
          />
        );

        // If inside paragraph, return Image directly
        // If inside inline element, wrap in span, otherwise wrap in div
        if (isInsideParagraph) {
          return imageComponent;
        } else if (isInsideInlineElement) {
          return (
            <span
              className={domNode.attribs.class}
              style={{
                width: `${width}px`,
                maxWidth: "100%",
                position: "relative",
                display: "inline-block",
              }}
            >
              {imageComponent}
            </span>
          );
        } else {
          return (
            <div
              className={domNode.attribs.class}
              style={{
                width: `${width}px`,
                maxWidth: "100%",
                position: "relative",
              }}
            >
              {imageComponent}
            </div>
          );
        }
      }

      if (domNode.name === "a") {
        const imgChild = domNode.children.find(
          (childNode) =>
            childNode instanceof Element && childNode.name === "img",
        );

        if (imgChild) {
          if (domNode?.attribs?.href?.includes("/app/uploads/")) {
            const originalString = domNode.attribs.href;
            domNode.attribs.href = originalString.replace(
              /^.*\/app\/uploads\//,
              "https://cloud.dinvinguide.se/wp-content/uploads/",
            );
          } else if (
            domNode?.attribs?.href?.includes(
              "dinvinguide.se/wp-content/uploads/",
            ) &&
            !domNode?.attribs?.href?.includes("cloud.dinvinguide.se")
          ) {
            // Only transform if it doesn't already have cloud.dinvinguide.se
            domNode.attribs.href = domNode.attribs.href.replace(
              "dinvinguide.se/wp-content/uploads/",
              "cloud.dinvinguide.se/wp-content/uploads/",
            );
          }

          if (
            domNode?.attribs?.href?.includes("http://") &&
            !domNode?.attribs?.href?.includes("https://")
          ) {
            domNode.attribs.href = domNode.attribs.href.replace(
              "http://",
              "https://",
            );
          }
        }

        if (
          !domNode?.attribs?.href?.includes("https://dinvinguide.se/") &&
          !domNode?.attribs?.href?.includes("www.dinvinguide.se/") &&
          !domNode?.attribs?.href?.includes("dryckeslistan.se/") &&
          domNode?.attribs?.href?.charAt(0) !== "/"
        ) {
          domNode.attribs.target = "_blank";
          domNode.attribs.rel = "noreferrer";
        }

        if (
          !domNode?.attribs?.href?.includes("https://") &&
          !domNode?.attribs?.href?.includes("http://") &&
          domNode?.attribs?.href?.includes("www.")
        ) {
          domNode.attribs.href = `https://${domNode.attribs.href}`;
        }

        if (
          domNode?.attribs?.href?.includes("http://www.") &&
          !domNode?.attribs?.href?.includes("https://")
        ) {
          domNode.attribs.href = domNode.attribs.href.replace(
            "http://www.",
            "https://",
          );
        }
      }
    },
  };

  const parsedContent = parse(content, options);

  return noWrapper ? (
    parsedContent
  ) : (
    <div className={parseClasses ? parseClasses : "parsed"}>
      {parsedContent}
    </div>
  );
}
