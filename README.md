<div align="center">

<img src="assets/logo.webp" alt="Crema logo" width="64" />

# Crema Dashboard

### The café, from behind the counter.

[![Live site](https://img.shields.io/badge/Live_site-madebymyst.github.io/crema--dashboard-a8814f?style=for-the-badge&logo=googlechrome&logoColor=white)](https://madebymyst.github.io/crema-dashboard/)

</div>

> **This is a concept project.** Crema isn't a real café. The orders, sales, stock, staff and reviews are demo data, made to show dashboard design.

![The Crema dashboard](assets/social-card.jpg)

The café team's side of [Crema](https://madebymyst.github.io/crema/), designed and built by [MadeByMyst](https://madebymyst.github.io/), in **Arabic and English**. It looks like the café's own website (cream paper, espresso type, one amber accent) and answers what the team checks through the day: how today is going, what's waiting at the counter, what to order and who's on shift.

It was the Logan'sCafe Dashboard until December 2026. Since then nobody in it is "the owner", the people in the data are a mix of names like a real café's, and the UI was made calmer to match the café: the café's header instead of a dark sidebar, parts of a page on hairlines instead of boxed cards, and charts in one colour.

## Two languages

| | Address | Reads |
|---|---|---|
| English | [madebymyst.github.io/crema-dashboard/](https://madebymyst.github.io/crema-dashboard/) (the root) | left to right |
| Arabic | [madebymyst.github.io/crema-dashboard/ar/](https://madebymyst.github.io/crema-dashboard/ar/) | right to left |

EN / عربي in the header switches language and keeps you on the same view. Every word the script writes comes in both languages (`words` in `script.js`), and the names in the data come in pairs, `[English, Arabic]` (`data.js` picks one). Arabic counts use their own forms for one, two, three to ten and eleven up (`Intl.PluralRules`). In Arabic the charts run right to left, like the words.

## What's on it

| Page | What's on it |
|---|---|
| **Today** | A greeting for the time of day, today's figures next to the same day last week, sales by hour, the order queue as tickets, best sellers, who's on shift, what's running low, and how many reviews are waiting for a reply |
| **Orders** | Every order through the till today, with a filter and search |
| **Sales** | The last 7, 30 or 90 days, best sellers, where the money comes from, how people order, and a heatmap of the busiest hours |
| **Menu** | The café's printed menu, with dotted lines to the prices. Change a price, mark something as sold out or pick today's special |
| **Stock** | Fill levels, days left and delivery days, with a "mark as ordered" button |
| **Rota** | This week's shifts, with today highlighted |
| **Reviews** | The average rating, and replies to the reviews that need one |

On wide screens the pages sit in the header, with an amber line that springs to the one you're on. On phones, Today, Orders, Stock and Menu sit in a bar at the bottom of the screen, and "More" opens Sales, Rota and Reviews from it.

## How the demo data works

- Each day's orders come from a seeded random generator, so the numbers are the same every time you load the page.
- The dashboard follows the clock. Today's figures grow through the day, new orders join the queue, and before opening time it shows yesterday instead.
- Changes (prices, today's special, orders moved along, stock ordered, replies) are saved in your browser only, as `crema-dashboard`.

## The look

- **The café's own brand**, the same as its website: the palm logo, the script wordmark, the cream, espresso and amber colours, and its button, where amber slides in from the side you read from.
- **Light and dark.** It follows your device until you pick a theme with the button in the header, and remembers the choice as `crema-theme`, shared with the café's website.
- **Type from Google Fonts:** Young Serif for headings and figures, Hanken Grotesk for everything else, and Monsieur La Doulaise for the wordmark. In Arabic: El Messiri, IBM Plex Sans Arabic and Aref Ruqaa.
- **Icons from Google:** Material Symbols, only where they say something (the pages on phones, status, arrows and the theme switch).
- Orders are tickets and the menu is the printed one. No gradients, glows or blur. Status is always said in words as well as colour.

## Motion

Every movement has a reason, and none of it happens if you've asked your device for less motion.

- Each page's title rises in word by word, then the rest comes up in steps.
- The amber line in the header springs from page to page, and on phones an amber pill opens out behind the page you're on.
- Chart columns grow up from the baseline, and bars and fill levels grow across.
- New orders arrive in the queue like a ticket being pinned up.
- On the menu, the dotted lines draw in one after another.
- "More" brings its sheet up from the bar (on the soft ease, so it never lifts off the bar), and the theme switch cross-fades.

## Simple and fast on purpose

- Plain HTML, CSS and JavaScript. No frameworks, no chart library, no build step.
- Charts are small SVGs drawn by the script. Each one can switch to a table, and they work with the keyboard as well as the mouse.
- Status (running low, order today) always comes with a word and an icon, not just a colour.
- Works on phones, tablets and desktops, and respects "reduce motion" settings. Without JavaScript it says plainly that it needs it to show the numbers.

## Files

| File | What it does |
|---|---|
| `index.html` | The English page, with one section for each view |
| `ar/index.html` | The Arabic page |
| `styles.css` | Design tokens at the top (each colour light first, dark second), then each part, written mobile-first. All the motion is together near the end |
| `data.js` | The demo data, in both languages: menu, opening hours, the order generator, stock, rota and reviews |
| `charts.js` | The charts: columns, ranked bars, a heatmap and the shared tooltip |
| `script.js` | The words in both languages, the theme switch, the header line and the bar on phones, each view, the live parts, and saving changes in the browser |

The opening hours and the menu match the café's website, so change them there too. To use a new icon, add its name to the `icon_names` list in the Material Symbols link in the `<head>` of both pages (the list stays in a-z order).

To run it locally, open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server
```

## Credits

| Asset | Source |
|---|---|
| Photos | [Unsplash](https://unsplash.com/) |
| Fonts | Young Serif, Hanken Grotesk, Monsieur La Doulaise, El Messiri, IBM Plex Sans Arabic and Aref Ruqaa from [Google Fonts](https://fonts.google.com/) |
| Icons | [Material Symbols](https://fonts.google.com/icons) by Google, via Google Fonts |

---

<div align="center">

Made by **[MadeByMyst (Shahab MD)](https://madebymyst.github.io/)**, front-end developer based in Oman.

[![Instagram](https://img.shields.io/badge/Instagram-__mystiqdev72-E4405F?style=flat-square&logo=instagram&logoColor=white)](https://www.instagram.com/_mystiqdev72/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Mystique--X-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/mystique-x-9572b93a7/)

</div>
