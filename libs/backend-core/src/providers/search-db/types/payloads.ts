export type LocalizedText = Record<string, string | undefined>; 

export type EpisodePayload = {
  id: string;
  podcastId: string;
  status: "PUBLISHED" | "IN_REVIEW" | "DRAFT" | string;
  publishAt?: Date | string | null;
  deletedAt?: Date | string | null;

  title?: LocalizedText;
  summary?: LocalizedText;
  description?: LocalizedText;
  transcript?: LocalizedText;

  // optional relations already flattened if needed:
  seasonId?: string | null;
  tags?: string[];
  people?: string[];
};

export type PodcastPayload = {
  id: string;
  status?: "PUBLISHED" | "IN_REVIEW" | "DRAFT" | string;
  publishAt?: Date | string | null;
  deletedAt?: Date | string | null;

  title?: LocalizedText;
  description?: LocalizedText;
  category?: string | null;
};
