import { graphql } from "@/lib/wp/gql";

// Slugs and modified dates for the sitemaps. Small lists are capped (`first`)
// at what each section realistically holds; the others page through with
// `$first`/`$after` instead.

export const GrapeSitemapQuery = graphql(`
  query GrapeSitemap {
    grapes(first: 1000) {
      nodes {
        slug
        modifiedGmt
      }
    }
  }
`);

export const DrinkSitemapQuery = graphql(`
  query DrinkSitemap($first: Int!, $after: String) {
    drinks(first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        slug
        modifiedGmt
      }
    }
  }
`);

export const DrinkTipSitemapQuery = graphql(`
  query DrinkTipSitemap($first: Int!, $after: String) {
    drinktips(first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        slug
        modifiedGmt
      }
    }
  }
`);

export const WordSitemapQuery = graphql(`
  query WordSitemap($first: Int!, $after: String) {
    glossaries(first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        slug
        modifiedGmt
      }
    }
  }
`);

export const RecipeSitemapQuery = graphql(`
  query RecipeSitemap($first: Int!, $after: String) {
    recipes(first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        slug
        modifiedGmt
      }
    }
  }
`);

export const PostSitemapQuery = graphql(`
  query PostSitemap($first: Int!, $after: String) {
    posts(first: $first, after: $after, where: { authorNotIn: [50] }) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        slug
        modifiedGmt
        author {
          node {
            slug
          }
        }
      }
    }
  }
`);

export const PlaylistSitemapQuery = graphql(`
  query PlaylistSitemap {
    playlists(first: 50) {
      nodes {
        slug
      }
    }
  }
`);

export const WineAtlasSitemapQuery = graphql(`
  query WineAtlasSitemap($parent: ID!) {
    pages(where: { parent: $parent }, first: 50) {
      nodes {
        slug
        modifiedGmt
        children(first: 50) {
          nodes {
            slug
            modifiedGmt
          }
        }
      }
    }
  }
`);

export const WineSchoolSitemapQuery = graphql(`
  query WineSchoolSitemap($parent: ID!) {
    pages(where: { parent: $parent }, first: 40) {
      nodes {
        slug
        modifiedGmt
      }
    }
  }
`);

export const SupplierSitemapQuery = graphql(`
  query SupplierSitemap($first: Int!, $after: String) {
    suppliers: leverantRer(first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        slug
        modifiedGmt
      }
    }
  }
`);
