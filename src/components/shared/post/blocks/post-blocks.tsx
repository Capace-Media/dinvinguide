import type { ComponentType } from "react";
import type { BlockProps, BlockSection } from "./block-types";
import { componentsMap, extractComponentKey } from "./component-config";

interface BlocksProps {
  blocks: BlockSection[];
}

export default function Blocks({ blocks }: BlocksProps) {
  return (
    <>
      {blocks?.map((section, index) => (
        <Block
          section={section}
          // biome-ignore lint/suspicious/noArrayIndexKey: CMS blocks have no id and the same block type can repeat
          key={section.fieldGroupName + index}
        />
      ))}
    </>
  );
}

interface SectionBlockProps {
  section: BlockSection;
}

function Block({ section }: SectionBlockProps) {
  const Component: ComponentType<BlockProps> | undefined =
    componentsMap[extractComponentKey(section.fieldGroupName)];

  return Component ? (
    <Component content={section} />
  ) : (
    <p>{section.fieldGroupName}</p>
  );
}
