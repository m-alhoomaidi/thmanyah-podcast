/**
 * Common enums used across CMS and Discovery services
 */

export enum AdminRole {
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
}

export enum PublishStatus {
  DRAFT = 'DRAFT',
  IN_REVIEW = 'IN_REVIEW',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum MediaSourceType {
  INTERNAL = 'INTERNAL',
  YOUTUBE = 'YOUTUBE',
  SPOTIFY = 'SPOTIFY',
  APPLE_PODCASTS = 'APPLE_PODCASTS',
  GOOGLE_PODCASTS = 'GOOGLE_PODCASTS',
  SOUNDCLOUD = 'SOUNDCLOUD',
  EXTERNAL_URL = 'EXTERNAL_URL',
}

export enum MediaType {
  IMAGE = 'image',
  AUDIO = 'audio',
  VIDEO = 'video',
  DOCUMENT = 'document',
}

export enum LanguageCode {
  ARABIC = 'ar',
  ENGLISH = 'en',
}

export enum EpisodeSortField {
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  PUBLISH_AT = 'publishAt',
  TITLE = 'title',
  DURATION = 'durationSec',
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}
