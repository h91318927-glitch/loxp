# LOXP Shopify Theme

LOXP official website theme built on Shopify's Horizon v4.5.0.

- Theme source is at the repository root: `layout/`, `sections/`, `templates/`, `assets/`, etc.
- Setup guide: [docs/setup-guide.md](docs/setup-guide.md)
- Requirements: [docs/requirements.md](docs/requirements.md)
- Image guide: [docs/image-guide.md](docs/image-guide.md)

## Data model

Each color is a separate Shopify product. Products belong to the same model by sharing the same `custom.model` product metafield, and colors for a model are grouped in the same series collection. Shopify variants are not required for color selection.

## Notes

- The Warranty and Beta forms currently have empty submission endpoints pending the Cloudflare Workers API. Configure the endpoints in their section settings when available.
- Design exports, the old Dawn reference theme, and the generated theme zip are intentionally not part of this repository.
