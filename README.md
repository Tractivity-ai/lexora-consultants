# The Brief | Lexora Advocates & Consultants

The Brief runs on the Next.js App Router. GSAP and Lenis drive the scroll effects. The supplied `Statue_of_Lady_Justice_descending_80ab435c.mp4` is the source of the silent hero video and last-frame poster. The film plays once, then holds on its final frame. It pauses offscreen and can be replayed by hand. Scroll opens and then settles the frame independently. Reduced motion shows the poster. Data saver requires pressing Play.

Run `npm install` and `npm run dev` in this directory, then open the URL printed by Next.js. For production, run `npm run build` followed by `npm start`.

The page order is The Brief, Practice Areas, The Firm, Mission and Vision, Meet the Partners, Blogs, and Contact.

The desktop practice rail runs from the leading edge of the first card to the trailing edge of the last card. The featured blog is a static editorial pick. Its image opens with a scroll-driven crop, then settles as the headline enters. The remaining articles follow with individual image reveals. The footer groups contact information, consultation and section navigation.

## The Firm image

[`public/media/firm-interior.webp`](public/media/firm-interior.webp) was created with built-in ImageGen and encoded as WebP. It is an editorial illustration, not a photograph of Lexora’s offices.

Prompt: Photorealistic black-and-white landscape editorial photograph for a Nagpur advocates' website, a fictional contemporary Indian legal practice meeting room, low side angle along a dark polished stone conference table, a single closed folio in foreground, warm textured timber panelling rendered in neutral grey, tall mullioned window casting soft diagonal daylight, strong chiaroscuro and crisp architecture, refined and quietly occupied feeling without any people. Strong subject on right, darker left third for white text. No text, logos, statues, gavels, signage or watermark. Wide cinematic 16:9 framing.

## Mission and Vision image

[`public/media/mission-archive.webp`](public/media/mission-archive.webp) was created with built-in ImageGen and encoded as WebP. Scroll opens the image mask, pulls the image back, then reveals each card and row in order. The picture stays in view during the cards on taller screens.

Prompt: Photorealistic black-and-white cinematic editorial still for a law practice mission and values chapter. In a quiet Indian legal archive, a single closed unmarked clothbound case file rests on a dark timber reading table near a tall frosted window. Ordered shelves recede into soft charcoal behind it. Restrained directional window light sweeps diagonally across the desk, rich black tones, clean negative space, fine wood and paper texture, shot on a 50 mm lens, sophisticated film still. Wide 16:9 composition with the folio placed slightly right of center. No people, faces, logos, lettering, gavels, scales, statues, or watermarks.
