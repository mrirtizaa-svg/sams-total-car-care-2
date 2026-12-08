# Photography and provenance

The 20 original LeadConnector asset URLs supplied in the redesign directive are preserved in `config/photos.json`. Attempts to retrieve all 20 failed in this environment (DNS/network access unavailable; the hero URLs and reference website URLs were also inaccessible through web retrieval). No original business photo is represented as retrieved or verified.

`public/photos/reference-detailing.webp` is the photograph uploaded by the requester in this conversation: a technician polishing a black vehicle. It is used for private design review only, labelled reference photography, not Sam's actual work. Its source/usage rights must be confirmed before public use. The iOS and Apple reference screenshots are design inspiration only and are not embedded in the website.

The studio hero uses `public/photos/studio-supercar.webp`, a byte-for-byte copy of the supplied transparent WebP (SHA-256 43a6592d2e6902549f7bd3cd6ff7d0df9233212e9d7200c278882ae42c496b70). The image is illustrative concept imagery, not customer work. The three vehicle-type photographs are supplied reference assets. The studio architecture and grounding are CSS; the car is never programmatically drawn. No vehicle SVGs, synthetic before/after results or fictitious gallery images are included. The remaining layouts use editorial typography instead of visual placeholders. The gallery lists the pending original collection; it will display the approved photographs with filters and lightboxes when imported. Do not infer that a particular service was performed from the photo alone.

## Import approved originals

1. Obtain the original photos with written permission for the intended use from Sam's/asset owner. Save the original filenames (e.g. `sams-solstice2.jpg`) in a local directory. Confirm appropriate image captions and any visible personal information.
2. Run `python tools/import_photos.py /path/to/approved-originals --confirm-rights` (requires Pillow). This checks files, downscales without upscaling and stores WebP versions. It updates the approval manifest only for imported originals. A fresh server start reads the new manifest.
3. Inspect the crops on all pages. Supply genuinely matched before/after pairs with evidence and permission before building a comparison. The current review deliberately omits the comparison.
4. Remove or replace the uploaded reference photograph before public launch unless its rights and usage are approved.
