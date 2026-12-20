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

## Other assets

Jekyll inlines the styles and gallery script from `_includes/`. The two
[IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) Latin WOFF2
files in `static/fonts/` come from Google Fonts. Keep their [license](static/fonts/OFL.txt)
with them.

After replacing the 512 px headshot or an article PNG, regenerate the WebP
variants with `cwebp`. Keep the PNGs for browsers and feed readers that use
the fallback.

```sh
for width in 256 384; do
  cwebp -q 84 -m 6 -resize "$width" 0 static/img/headshot.webp -o "static/img/headshot-$width.webp"
done
for image in static/img/posts/*.png; do
  cwebp -z 9 -metadata icc "$image" -o "${image%.png}.webp"
done
```
