# Thmanya Podcast CMS Documentation

This directory contains the comprehensive documentation for the Thmanya Podcast CMS API, built with [Zudoku](https://zudoku.dev/) for an interactive and beautiful documentation experience.

## 🚀 Quick Start

### Development
```bash
# Start the documentation development server
yarn docs:dev

# The docs will be available at http://localhost:3001
```

### Build for Production
```bash
# Build static documentation site
yarn docs:build

# Serve built documentation
yarn docs:serve
```

## 📁 Documentation Structure

```
docs/
├── pages/
│   ├── docs/                    # Main documentation
│   │   ├── introduction.mdx     # Getting started
│   │   ├── authentication.mdx   # Auth guide
│   │   ├── quick-start.mdx      # Quick start tutorial
│   │   ├── multilingual-content.mdx # i18n guide
│   │   ├── media-management.mdx # File uploads
│   │   ├── soft-delete.mdx      # Soft delete guide
│   │   └── zod-validation.mdx   # Validation guide
│   │
│   └── examples/                # Code examples
│       ├── authentication.mdx   # Auth examples
│       ├── podcast-crud.mdx     # CRUD operations
│       ├── episode-management.mdx # Episode examples
│       ├── media-upload.mdx     # File upload examples
│       └── search-and-filter.mdx # Advanced queries
│
├── public/
│   └── assets/                  # Static assets
│       ├── logo.png
│       ├── favicon.ico
│       └── og-image.png
│
├── zudoku.config.ts            # Zudoku configuration
└── README.md                   # This file
```

## 🎨 Features

### Interactive API Documentation
- **Live API Explorer**: Test endpoints directly from the docs
- **Real-time Validation**: See Zod schema validation in action
- **Multiple Languages**: Full Arabic and English support
- **Code Examples**: Copy-paste ready code in multiple languages

### Comprehensive Guides
- **Getting Started**: Quick onboarding for new developers
- **Authentication**: Complete JWT auth guide with examples
- **Multilingual Content**: Working with Arabic/English content
- **Media Management**: File uploads and hybrid media support
- **Advanced Topics**: Repository patterns, validation, and more

### Modern Design
- **Dark/Light Mode**: Automatic theme switching
- **Mobile Responsive**: Perfect on all devices
- **Fast Search**: Instant documentation search
- **Beautiful UI**: Clean, modern interface built with Radix UI

## 🔧 Configuration

### Zudoku Configuration
The main configuration is in `zudoku.config.ts`:

```typescript
export default defineConfig({
  // Navigation structure
  topNavigation: [
    { id: 'docs', label: 'Documentation' },
    { id: 'api', label: 'API Reference' },
    { id: 'examples', label: 'Examples' },
  ],
  
  // API source (OpenAPI spec)
  apis: {
    type: 'url',
    value: 'http://localhost:3000/api-json',
  },
  
  // Theme customization
  theme: {
    colors: {
      primary: '#0066cc',
      secondary: '#ff6b35',
    },
  },
});
```

### Adding New Documentation

1. **Create MDX file** in appropriate directory:
   ```bash
   touch docs/pages/docs/new-guide.mdx
   ```

2. **Add to sidebar** in `zudoku.config.ts`:
   ```typescript
   sidebar: {
     docs: [
       {
         type: 'category',
         label: 'Getting Started',
         items: [
           'docs/introduction',
           'docs/new-guide',  // Add your new guide
         ],
       },
     ],
   }
   ```

3. **Write content** using MDX:
   ```mdx
   # Your Guide Title
   
   Content goes here with full Markdown and React support.
   
   ```jsx
   // You can even include React components!
   <div className="bg-blue-100 p-4 rounded">
     Interactive examples work great!
   </div>
   ```

## 🌍 Multilingual Support

The documentation supports both Arabic and English content:

### Language-Specific Content
```mdx
import { useLanguage } from '@zudoku/components';

export function LocalizedExample() {
  const { language } = useLanguage();
  
  return (
    <div dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {language === 'ar' ? 'مرحبا' : 'Hello'}
    </div>
  );
}
```

### RTL Support
The documentation automatically handles RTL layout for Arabic content.

## 📚 Writing Guidelines

### MDX Best Practices

1. **Use semantic headings**:
   ```mdx
   # Main Title (H1)
   ## Section (H2)
   ### Subsection (H3)
   ```

2. **Include code examples**:
   ```mdx
   ```bash
   # Command example
   curl -X GET /api/v1/podcasts
   ```

   ```json
   // Response example
   {
     "data": []
   }
   ```

3. **Add interactive elements**:
   ```mdx
   <div className="bg-yellow-100 border-l-4 border-yellow-500 p-4">
     💡 **Tip**: This is a helpful tip for users.
   </div>
   ```

### Content Structure

1. **Start with overview**: What will users learn?
2. **Prerequisites**: What do they need before starting?
3. **Step-by-step guide**: Clear, numbered steps
4. **Code examples**: Real, working examples
5. **Troubleshooting**: Common issues and solutions
6. **Related resources**: Links to other docs

### Code Examples

Always include:
- **Complete examples** (not fragments)
- **Multiple languages** (bash, JavaScript, Python)
- **Expected responses**
- **Error handling**

Example template:
```mdx
### Operation Name

Description of what this operation does.

```bash
curl -X POST http://localhost:3000/api/v1/podcasts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": {
      "ar": "عنوان",
      "en": "Title"
    }
  }'
```

**Response:**
```json
{
  "id": "clh123...",
  "title": {
    "ar": "عنوان", 
    "en": "Title"
  }
}
```

**Error handling:**
```json
{
  "message": "Validation failed",
  "errors": [...]
}
```
```

## 🔗 Integration with API

### OpenAPI Integration
The documentation automatically loads the OpenAPI specification from the running API:

1. **API generates spec**: `/api-json` endpoint serves OpenAPI spec
2. **Zudoku consumes spec**: Automatically creates API reference
3. **Live testing**: Interactive playground for all endpoints

### Schema Validation
Zod schemas are automatically converted to OpenAPI specs, providing:
- **Type information**: Exact parameter types
- **Validation rules**: Min/max values, patterns, etc.
- **Examples**: Real example data
- **Descriptions**: Human-readable field descriptions

## 🚀 Deployment

### Static Site Generation
```bash
# Build static site
yarn docs:build

# Output directory: .zudoku/dist
# Deploy this directory to any static hosting service
```

### Environment Variables
```bash
# API URL for production
ZUDOKU_API_URL=https://api.thmanya.com

# Analytics (optional)
ZUDOKU_GA_ID=GA_MEASUREMENT_ID
```

### Hosting Options
- **Vercel**: Zero-config deployment
- **Netlify**: Drag-and-drop deployment
- **AWS S3**: Static website hosting
- **GitHub Pages**: Free hosting for public repos

## 🔍 Search and SEO

### Search Configuration
```typescript
// In zudoku.config.ts
search: {
  enabled: true,
  provider: 'pagefind',  // Built-in search
}
```

### SEO Optimization
```typescript
metadata: {
  title: 'Thmanya Podcast CMS API',
  description: 'Complete API documentation',
  keywords: ['podcast', 'cms', 'api'],
  openGraph: {
    title: 'API Documentation',
    description: 'Complete guide to our API',
    images: ['/assets/og-image.png'],
  },
}
```

## 🎨 Customization

### Custom Themes
```typescript
theme: {
  colors: {
    primary: '#your-brand-color',
    secondary: '#your-accent-color',
  },
  typography: {
    fontFamily: {
      sans: ['Your Font', 'system-ui'],
    },
  },
}
```

### Custom Components
Create reusable components for consistent documentation:

```tsx
// components/ApiEndpoint.tsx
export function ApiEndpoint({ method, path, description }) {
  return (
    <div className="border rounded p-4 mb-4">
      <code className="bg-blue-100 px-2 py-1 rounded">
        {method.toUpperCase()} {path}
      </code>
      <p className="mt-2">{description}</p>
    </div>
  );
}
```

## 🆘 Troubleshooting

### Common Issues

1. **API spec not loading**:
   - Check API is running on correct port
   - Verify `/api-json` endpoint is accessible
   - Check CORS settings

2. **Build failures**:
   - Ensure all MDX files have valid syntax
   - Check for missing imports in components
   - Verify zudoku.config.ts is valid

3. **Styling issues**:
   - Check Tailwind CSS classes are valid
   - Ensure custom CSS doesn't conflict
   - Verify theme configuration

### Debug Mode
```bash
# Run with debug logging
DEBUG=zudoku:* yarn docs:dev
```

## 📞 Support

- **Documentation Issues**: Create GitHub issue
- **Feature Requests**: Contact development team
- **General Questions**: Email support@thmanya.com

---

*Built with ❤️ using [Zudoku](https://zudoku.dev/) - The modern documentation platform for APIs.*

