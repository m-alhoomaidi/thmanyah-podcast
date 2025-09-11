// Repository DI tokens
export const REPOSITORY_TOKENS = {
  PODCAST_REPOSITORY: 'PodcastRepository',
  EPISODE_REPOSITORY: 'EpisodeRepository',
  PERSON_REPOSITORY: 'PersonRepository',
  TAG_REPOSITORY: 'TagRepository',
  SEARCH_REPOSITORY: 'SearchRepository',
} as const;

export type RepositoryToken =
  (typeof REPOSITORY_TOKENS)[keyof typeof REPOSITORY_TOKENS];
