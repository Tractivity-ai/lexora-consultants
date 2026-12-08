# The Brief | Lexora Advocates & Consultants

The Brief runs on the Next.js App Router. GSAP and Lenis drive the scroll effects. The supplied `Statue_of_Lady_Justice_descending_80ab435c.mp4` is the source of the silent hero video and last-frame poster. The accelerated landing starts loading during the logo opening. The settling footage is reused for section-scale background fades on the dark areas of Practice Areas, The Firm, Mission and Vision, Blogs, and Contact. The figure is stationary within the pinned practice sequence and scrolls with its section elsewhere. Photography and foreground content are layered above the figure. Playback pauses outside the visible scenes. Reduced motion and data saver show the hero poster.

Run `npm install` and `npm run dev` in this directory, then open the URL printed by Next.js. For production, run `npm run build` followed by `npm start`.

The page order is The Brief, Practice Areas, The Firm, Mission and Vision, Meet the Partners, Blogs, and Contact.

The desktop practice rail runs from the leading edge of the first card to the trailing edge of the last card. Each partner has a full-width editorial spread. The room, portrait and profile copy move separately on scroll. Desktop hover adds a gentle push-in. The featured blog is a static editorial pick. Its image opens with a scroll-driven crop, then settles as the headline enters. The remaining articles follow with side wipes. Blog hover and focus move the image and article arrow. The footer groups contact information, directions, WhatsApp, Instagram, LinkedIn, consultation and section navigation. Footer vectors come from Simple Icons and Bootstrap Icons, with license files in `public/icons/`.

## Partner backdrops

Built-in ImageGen generated the fictional interiors. The site composites them behind Lexora’s existing partner cutouts.

- [Raza](public/media/partner-raza-backdrop.webp). Generate one landscape 4:3 photoreal editorial architecture photograph to use behind a real law firm partner cutout. A fictional Nagpur legal archive with a warm honed-limestone wall and soft, restrained walnut shelving confined to the far left, beautifully detailed materials and soft window daylight entering from the upper left. Center must be softly lit, plain and uncluttered from top to bottom for the portrait and mobile center crop. Refined Indian modernist interior, slightly defocused architectural photography, natural muted color. No people, no text, no signage, no logos, no statues, no watermark.
- [Kumbhalkar](public/media/partner-kumbhalkar-backdrop.webp). Generate one landscape 4:3 photoreal editorial architecture photograph to use behind a real law firm partner cutout. A fictional Nagpur practice reading room, cool ivory plaster, vertical reeded glass toward the far right, subtle dark timber framing and filtered soft daylight. Center must be softly lit, plain and uncluttered from top to bottom for a portrait and mobile center crop. Quiet contemporary Indian architectural photography, real materials, understated natural color and soft depth of field. No people, no text, no signage, no logos, no statues, no watermark.
- [Thakur](public/media/partner-thakur-backdrop.webp). Generate one landscape 4:3 photoreal editorial architecture photograph to use behind a real law firm partner cutout. A fictional contemporary Nagpur law practice meeting room with a quiet warm stone wall, a softly blurred arched opening on the far left and a slender warm oak detail on the far right. Natural indirect daylight. Center must be softly lit, plain and uncluttered from top to bottom for a portrait and mobile center crop. Understated architectural photography, real stone and timber texture, warm neutral color. No people, text, signage, logos, statues or watermark.

## Blog artwork

Built-in ImageGen created three dedicated editorial stills. They are stored as WebP, separate from the Practice Areas images.

- [Property review](public/media/blog-property.webp). Cinematic black-and-white landscape editorial photograph for a property due diligence article. A folded cadastral plot map with fine geometric marks lies across a dark desk, steel drafting compass resting on the paper, frost-glass window light raking across paper fibres. Subject clustered around centre and right, clean negative space, very sharp genuine photographic detail, natural film grain. Wide 16:9, no readable text, models, logos, hands or watermark.
- [Commercial contracts](public/media/blog-contracts.webp). Cinematic black-and-white landscape editorial photograph for an article on commercial contracts and legal risk. Neatly stacked contract pages and a dark fountain pen in the foreground on a long sober boardroom table, a row of empty seats receding into soft charcoal, light from a side window. Hard highlights, realistic paper texture, refined neutral tones. Wide 16:9, no legible writing, branding, people or watermark.
- [Arbitration](public/media/blog-arbitration.webp). Cinematic black-and-white landscape editorial photograph for an arbitration and settlement article. Low eye-level view across a circular dark timber conference table, two empty chairs facing each other with a single closed folio between them, misty window daylight and calm symmetry. Crisp film-still realism, restrained monochrome architecture. Wide 16:9, no people, no gavels, no typography, no watermark.

## The Firm image

[`public/media/firm-interior.webp`](public/media/firm-interior.webp) was created with built-in ImageGen and encoded as WebP. It is an editorial illustration, not a photograph of Lexora’s offices.

Prompt: Photorealistic black-and-white landscape editorial photograph for a Nagpur advocates' website, a fictional contemporary Indian legal practice meeting room, low side angle along a dark polished stone conference table, a single closed folio in foreground, warm textured timber panelling rendered in neutral grey, tall mullioned window casting soft diagonal daylight, strong chiaroscuro and crisp architecture, refined and quietly occupied feeling without any people. Strong subject on right, darker left third for white text. No text, logos, statues, gavels, signage or watermark. Wide cinematic 16:9 framing.

## Mission and Vision image

[`public/media/mission-archive.webp`](public/media/mission-archive.webp) was created with built-in ImageGen and encoded as WebP. Scroll opens the image mask, pulls the image back, then reveals each card and row in order. The picture stays in view during the cards on taller screens.

Prompt: Photorealistic black-and-white cinematic editorial still for a law practice mission and values chapter. In a quiet Indian legal archive, a single closed unmarked clothbound case file rests on a dark timber reading table near a tall frosted window. Ordered shelves recede into soft charcoal behind it. Restrained directional window light sweeps diagonally across the desk, rich black tones, clean negative space, fine wood and paper texture, shot on a 50 mm lens, sophisticated film still. Wide 16:9 composition with the folio placed slightly right of center. No people, faces, logos, lettering, gavels, scales, statues, or watermarks.
