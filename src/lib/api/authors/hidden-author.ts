// WordPress user "cmadmin", the IT account. Its posts are test content, so it
// has no public pages. The GraphQL queries that exclude it spell the ID out
// as `authorNotIn: [50]`, because a query cannot read this constant.
export const HIDDEN_AUTHOR_ID = 50;
