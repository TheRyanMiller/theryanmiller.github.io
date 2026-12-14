# theryanmiller.com

Ryan Miller's personal site, built with Jekyll and hosted by GitHub Pages.

## Local development

```sh
bundle install
bundle exec jekyll serve
```

## Photos

The photography page shows WebP thumbnails from `photos/gallery/thumbs/`, and
the lightbox opens the original. After adding, replacing or removing a photo in
`_data/photos.json`, rebuild the thumbnails and placeholders (needs Pillow):

```sh
python3 tools/gallery-thumbs.py
```
