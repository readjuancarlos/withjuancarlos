---
title: "Example Post: Everything Board Notes Can Do"
date: 2026-12-05
description: "A sample post that shows every kind of formatting Board Notes supports. It is a draft, so it never appears on the live site."
tags: [Example]
draft: true
---

This is a sample post. It stays a draft, so it only shows up when you run `npm run build:drafts` and preview locally. Copy it as a starting point, or delete it once you've published a few real posts.

The first paragraph becomes the post's summary on the Board Notes page and in link previews, unless you add a `description` of your own.

## Headings break up a long post

Use `##` for main sections and `###` for the parts inside them. Every heading gets its own link, so you can point someone straight to a section.

### Lists

- Bullet lists work for short, parallel points
- Keep each point to a line or two
- **Bold** and *italic* work inside them

1. Numbered lists work for steps
2. Or for a ranked list
3. Or for an agenda

### A quote worth pausing on

> I’m a parent who raised his hand.

Any block quote is styled as a pull quote.

## Images, with or without a caption

![Juan Carlos Pineiro smiling outdoors](/images/juan-carlos-about.jpg "Add a caption by putting it in quotes after the image path.")

An image without a caption is just `![alt text](/images/notes/photo.jpg)`. The alt text describes the picture for people who can't see it.

## Tables

| Item | Why it matters |
| --- | --- |
| Attendance | State funding follows attendance |
| Enrollment | Fewer students means a bigger gap |
| Transparency | Families hear it before the vote |

## Videos and other embeds

Paste the embed code from YouTube or anywhere else, wrapped in an `embed` box so it stays 16:9 on every screen:

<div class="embed">
  <iframe src="https://www.youtube-nocookie.com/embed/j-c2Ie9TtvQ" title="Community Crossroads with Mark and Rob" loading="lazy" allowfullscreen></iframe>
</div>

## A callout and a button

<aside class="callout">
<strong>Good to know.</strong> A callout is a way to pull one thing out of the text, like a meeting date or a deadline.
</aside>

<p><a class="btn btn--primary" href="/updates/">Get Updates</a></p>

## Links

Link to [another page on the site](/press/) or to [an outside source](https://www.cde.ca.gov). Outside links open in a new tab on their own.

---

That's the whole toolkit. Everything above is plain Markdown, plus a little HTML for videos, callouts, and buttons.
