# InkweCham Product & Physical Stock — Safe Integration Contract

## Repository audit findings (22 December 2026)

The tracked file trees for `main`, `integration/inkwecham-ai-foundation`, `feature/inkwecham-ai-workspace-voice`, `rebuild/issue-13-khesh-boundary`, and `video-generator-v1` were inspected.

- The integration branch currently has a foundation dashboard and KHESH demo workspace.
- The workspace/voice branch has a demo chat with browser speech playback; it does not contain a live AI model connection.
- The tracked trees do not currently expose a product catalogue, inventory module, product image assets, or a product database migration.
- The continuity document names existing products, but a continuity note is not proof that product records or images are present in this repository.
- The nested video-generator application is present and must remain preserved as a separate specialist capability.
- No product records or stock quantities were created by this change.

This repository inspection does not prove that product information is absent from a connected Supabase project, another branch, uploaded files, or an external commerce system. Those sources must be checked before data migration.

## Data model added (schema foundation only)

Migration `20261222000200_create_inkwecham_product_stock_foundation.sql` introduces namespaced tables:

- `inkwecham_products`: owner-controlled product identity and approved listing details.
- `inkwecham_product_variants`: real variations such as size and colour.
- `inkwecham_product_images`: references to uploaded source images; image bytes are not fabricated or seeded.
- `inkwecham_inventory_movements`: append-only stock events; quantities are not invented.
- `inkwecham_product_ai_suggestions`: AI output remains pending until owner review.

Stock is derived from movement records. No opening balance, sample product, product price, image, or stock quantity is inserted by this migration.

## Important limitations

- This migration has NOT been applied to Supabase.
- Existing connected Supabase schemas and storage buckets have NOT been inspected.
- Product photos and historical product details have NOT been recovered from outside the inspected Git trees.
- No AI image-recognition provider is connected.
- No storefront or admin UI is connected to these tables yet.
- No migration, RLS, build, or end-to-end test has been run against a live environment.

## Safe next sequence

1. Inspect the connected Supabase schema and storage inventory before applying this migration.
2. Reconcile any existing product tables instead of creating duplicate records.
3. Obtain the owner's actual product photos and confirm product identity/variations.
4. Enter opening stock only from a verified physical count, with evidence and owner approval.
5. Build an authenticated product-admin UI against the reconciled schema.
6. Add AI image analysis as a suggestion workflow; never infer hidden fabric specifications or stock from photographs.
7. Connect only owner-approved products to the storefront.
8. Test stock movement arithmetic, ownership/RLS, image access, product approval, and mobile workflows.

## Business rules

- Actual physical stock is the source of truth.
- Product photographs show appearance, not quantity, fabric weight, fibre composition, cost, or availability.
- AI suggestions are not authoritative until approved.
- Preserve product-specific prices, lead times, deposit terms, and guarantees.
- Never seed demo stock into production.
