/**
 * Injection tokens for discovery service dependencies
 */

// Analytics module tokens
export const SEARCH_QUERY_REPOSITORY = Symbol('SearchQueryRepository');
export const SEARCH_ANALYTICS_REPOSITORY = Symbol('SearchAnalyticsRepository');
export const POPULAR_SEARCH_REPOSITORY = Symbol('PopularSearchRepository');
export const SEARCH_SUGGESTION_REPOSITORY = Symbol(
  'SearchSuggestionRepository',
);
export const SEARCH_METRICS_REPOSITORY = Symbol('SearchMetricsRepository');
export const SEARCH_INDEX_REPOSITORY = Symbol('SearchIndexRepository');

// Search module tokens
export const SEARCH_REPOSITORY = Symbol('SearchRepository');
