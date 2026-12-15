// Structural on purpose: blocks are rendered for pages, posts, draft previews
// and wine atlas pages, each with its own codegen type.

export interface BlockImage {
  readonly mediaItemUrl?: string | null;
  readonly altText?: string | null;
  readonly mediaDetails?: {
    readonly width?: number | null;
    readonly height?: number | null;
  } | null;
}

export interface PuffItem {
  readonly __typename?: string;
  readonly title?: string | null;
  readonly slug?: string | null;
  readonly featuredImage?: { readonly node?: BlockImage | null } | null;
  readonly acf_recipe?: { readonly desc?: string | null } | null;
  readonly acf_grape?: { readonly kortBeskrivning?: string | null } | null;
}

export interface BlockSection {
  readonly fieldGroupName: string;
  readonly text?: string | null;
  readonly url?: string | null;
  readonly iGalleri?: boolean | null;
  readonly img?: BlockImage | null;
  readonly extraPuff?: readonly (PuffItem | null)[] | null;
}

export interface BlockProps {
  readonly content: BlockSection;
}
