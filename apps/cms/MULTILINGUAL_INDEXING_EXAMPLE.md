# Multilingual Search Indexing - How It Works

## 🔄 Automatic Multilingual Indexing

When you create or update an episode/podcast, the system automatically:

1. **Checks for content in each language** (Arabic & English)
2. **Creates separate search records** for each language that has content
3. **Stores language-specific text** for optimal search

## 📝 Example: Creating an Episode

### Input Data (Multilingual Episode)

```json
{
  "title": {
    "ar": "مستقبل الذكاء الاصطناعي",
    "en": "The Future of Artificial Intelligence"
  },
  "summary": {
    "ar": "نناقش في هذه الحلقة مستقبل الذكاء الاصطناعي وتأثيره على حياتنا",
    "en": "In this episode, we discuss the future of AI and its impact on our lives"
  },
  "description": {
    "ar": "حلقة مفصلة حول تطورات الذكاء الاصطناعي",
    "en": "A detailed episode about AI developments"
  },
  "status": "PUBLISHED",
  "podcastId": "podcast-123"
}
```

### What Happens When You Call `searchService.indexEpisode(episodeId)`

The service will create **TWO separate search records**:

#### Record 1: Arabic (ar)

```sql
INSERT INTO search_index (
  doc_id, kind, lang, title_text, body_text, extra_text, ...
) VALUES (
  'episode-456',
  'episode',
  'ar',
  'مستقبل الذكاء الاصطناعي',
  'نناقش في هذه الحلقة مستقبل الذكاء الاصطناعي وتأثيره على حياتنا حلقة مفصلة حول تطورات الذكاء الاصطناعي',
  '',
  ...
);
```

#### Record 2: English (en)

```sql
INSERT INTO search_index (
  doc_id, kind, lang, title_text, body_text, extra_text, ...
) VALUES (
  'episode-456',
  'episode',
  'en',
  'The Future of Artificial Intelligence',
  'In this episode, we discuss the future of AI and its impact on our lives A detailed episode about AI developments',
  '',
  ...
);
```

## 🔍 Search Behavior

### Language-Specific Search

```bash
# Search only Arabic content
curl "http://localhost:3000/search/episodes?q=ذكاء&lang=ar"
# Returns: Arabic record only

# Search only English content
curl "http://localhost:3000/search/episodes?q=artificial&lang=en"
# Returns: English record only
```

### Multilingual Search (with preference)

```bash
# Search all languages, prefer Arabic
curl "http://localhost:3000/search/multilingual?q=intelligence&preferredLang=ar"
# Returns: Both records, but Arabic first (if it matches)
```

## 🎯 Smart Content Detection

The system only creates records for languages that **actually have content**:

### Example: Partial Language Content

```json
{
  "title": {
    "ar": "عنوان بالعربية فقط"
    // No English title
  },
  "summary": {
    "en": "Only English summary"
    // No Arabic summary
  }
}
```

**Result**: Creates **ONE record** for Arabic (because title exists in Arabic) and **ONE record** for English (because summary exists in English).

### Example: Single Language Content

```json
{
  "title": {
    "ar": "عنوان بالعربية فقط"
  },
  "summary": {
    "ar": "ملخص بالعربية"
  }
  // No English content at all
}
```

**Result**: Creates **ONE record** for Arabic only.

## 🔧 Implementation Details

### Language Detection Logic

```typescript
private hasContentForLanguage(episode: any, language: string): boolean {
  const fields = [
    episode.title,
    episode.summary,
    episode.description,
    episode.transcript,
  ];

  // Returns true if ANY field has content in this language
  return fields.some((field) => {
    if (!field) return false;
    if (typeof field === 'object' && field[language]) {
      const content = field[language];
      return content && content.trim().length > 0;
    }
    return false;
  });
}
```

### Text Extraction for Each Language

```typescript
private extractTextFromJsonForLanguage(jsonField: any, language: string): string {
  if (!jsonField) return '';
  if (typeof jsonField === 'object' && jsonField[language]) {
    return jsonField[language] || '';
  }
  return '';
}
```

## 📊 Database Result

After indexing an episode with both Arabic and English content, your `search_index` table will have:

| id    | doc_id      | kind    | lang | title_text              | body_text                      |
| ----- | ----------- | ------- | ---- | ----------------------- | ------------------------------ |
| uuid1 | episode-456 | episode | ar   | مستقبل الذكاء الاصطناعي | نناقش في هذه الحلقة...         |
| uuid2 | episode-456 | episode | en   | The Future of AI        | In this episode, we discuss... |

## 🚀 Usage in Your Code

```typescript
// In your episodes service
async createEpisode(data: CreateEpisodeDto) {
  // 1. Create the episode
  const episode = await this.episodeRepository.create(data);

  // 2. Index in search (automatically handles both languages)
  if (episode.status === 'PUBLISHED') {
    await this.searchService.indexEpisode(episode.id);
    // This will create 1-2 records depending on language content
  }

  return episode;
}

async updateEpisode(id: string, data: UpdateEpisodeDto) {
  // 1. Update the episode
  const episode = await this.episodeRepository.update(id, data);

  // 2. Re-index (removes old records, creates new ones)
  await this.searchService.indexEpisode(id);

  return episode;
}
```

## ✅ Benefits

1. **Automatic**: No manual language handling needed
2. **Efficient**: Only creates records for languages with actual content
3. **Optimized**: Each language gets proper text search configuration
4. **Flexible**: Works with any combination of language content
5. **Clean**: Old records are automatically removed on update

The system is **smart enough** to handle all multilingual scenarios automatically! 🎉
