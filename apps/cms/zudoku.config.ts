export default {
  // Minimal configuration to avoid search plugin issues

  // API source
  apis: [
    {
      type: 'url',
      input: 'http://localhost:3000/api-json',
      navigationLabel: 'CMS API',
    },
  ],

  // Basic site info
  page: {
    title: 'Thmanya Podcast CMS API',
    description: 'Comprehensive API documentation for the Thmanya Podcast CMS',
  },

  // Simple navigation
  sidebar: {
    docs: [
      {
        type: 'category',
        label: 'Getting Started',
        items: ['docs/introduction', 'docs/authentication', 'docs/quick-start'],
      },
      {
        type: 'category',
        label: 'Features',
        items: ['docs/multilingual-content'],
      },
    ],
    examples: [
      {
        type: 'category',
        label: 'Examples',
        items: ['examples/podcast-crud'],
      },
    ],
  },

  // Simple redirects
  redirects: [
    {
      from: '/',
      to: '/docs/introduction',
    },
  ],
};
