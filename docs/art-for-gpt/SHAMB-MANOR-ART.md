# Murder at Shamb Manor: pictures to paint

A 1920s murder mystery board game: the house from straight above at night, warm lamps, dark wood, green and brass. Our own manor: not the published board game’s board, cards or logo.

**How it works:** every picture below has a guide in `manor-templates/<slot>-guide`: that is how the game draws it today. Paint a real picture with the
same layout and take out every pink mark. A picture that isn't there yet simply keeps today's drawing, so they can come in any order.

- Deliver PNG at the size in the table (twice the size is fine, same shape). File name = slot name.
- "Transparent" = a real see-through background, no white box, no glow cut off at the edge.
- No words in any picture unless the table asks for them. No real brand logos, no pictures copied from a show, film or other game.
- Rooms come in three shapes (`-tall` = phone held upright, no ending = wide, `-fold` = nearly square): the same room, composed again for each shape, never stretched.
- Hand them back like always: `art-inbox/manor/` on GitHub, or Drive with an UPLOADS note.

**Prompt to paste (one picture per message, with its guide attached):**
> Paint this as a finished game picture. Style: A 1920s murder mystery board game: the house from straight above at night, warm lamps, dark wood, green and brass. Our own manor: not the published board game’s board, cards or logo. Keep the layout, camera and proportions of the attached guide exactly, remove every pink line and label, add real texture, light and depth. Size <width>×<height>. Subject: <the "what" text from the table>.

| slot | size | what |
|---|---|---|
| `board` | 2048×2048 | the ground floor of an old manor seen straight from above at night, exactly on the template: nine square rooms, corridors with a red runner between them, doors where marked; furniture against the walls and in the middle, warm lamp light, no people, no text |
| `back` | 360×520 | the back of a playing card: deep green, a brass magnifying glass and a paw print, ornate border |
| `envelope` | 900×620 | a black envelope with a red wax seal (a paw print in the wax), seen from the front, transparent |
| `logo` | 1200×560 | the words MURDER AT SHAMB MANOR as a gold and black 1920s mystery title, transparent |

For Claude: check the size, save lossless WebP to `assets/art/manor/<slot>.webp`, PNG original to `assets/originals/art/manor/`, build, look at it in the game. Guides and this list come from `node tools/art-templates.mjs manor`.
