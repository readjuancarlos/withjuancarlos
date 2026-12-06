# Publishing to Board Notes

Every post is one Markdown file in `content/notes/`. When a file lands on `main`, Vercel rebuilds the site and the post appears at `withjuancarlos.com/notes/<file-name>/`, on the blog page, on the homepage (latest 3), and in the RSS feed. Nothing else to edit.

## The 2-minute workflow (no tools)

1. In ChatGPT, ask for the post using the instructions below. It replies with one block of text.
2. On GitHub, open the repo, go to `content/notes`, click **Add file → Create new file**.
3. Name it after the post's web address, ending in `.md`. For example `what-i-heard-at-the-community-meeting.md`.
4. Paste the text. Click **Commit changes**.

That's it. The site updates in about a minute.

**Want to look at it first?** Choose "Create a new branch and start a pull request" instead of committing to `main`. Vercel posts a preview link on the pull request. Merge when it looks right.

**Images:** upload the file to `images/notes/` (**Add file → Upload files**), then refer to it as `/images/notes/the-file-name.jpg`.

**Not ready to publish?** Add `draft: true` to the top of the file. It stays hidden until you remove that line.

## Instructions to give ChatGPT

The full instructions live in [`docs/chatgpt-board-notes-instructions.md`](../docs/chatgpt-board-notes-instructions.md): voice, rules about titles and facts, the exact file format, headline casing, templates and a checklist. Paste that file into a Custom GPT's instructions (or upload it as a Knowledge file). A Custom GPT is best, because then every post comes out in the right format without repeating yourself. Keep that file as the single source of truth and edit it there.

Any post that still contains a `[VERIFY: ...]` note fails the build, so unconfirmed facts can't go live by accident (add `draft: true` to hold the post).

## Front matter reference

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Put it in double quotes. |
| `date` | yes | `2026-12-05`. Not shown to readers. It sets the order (newest first) and feeds the RSS feed and search engines. |
| `description` | no | Shows on cards and link previews. Defaults to the first paragraph. |
| `tags` | no | The first tag shows on the post's card. |
| `image` | no | Cover image on the post and cards. Also the photo on the generated share card (see below). |
| `imageAlt` | no | Describes the cover image. |
| `shareImage` | no | A finished 1200x630 image to show when the link is shared. Replaces the generated card. |
| `shareImageAlt` | no | Describes the share image for screen readers. Defaults to the title. |
| `updated` | no | A later date, if you revise a post. |
| `slug` | no | Overrides the file name as the web address. |
| `draft` | no | `true` hides the post. |

`content/notes/example-post.md` shows every kind of formatting. It is a draft, so it never goes live.

## Link previews (what shows when someone shares a post)

Every post gets a share image automatically, so there is nothing to do for a normal post. The build draws a 1200x630 card: the title in white on campaign navy, a "School Board Trustee-Elect" label, and a photo on the right.

- No `image`: the photo is Juan Carlos's portrait.
- Has `image` (uploaded to `images/notes/`): that picture is cropped to fit and used instead of the portrait.
- Has `shareImage`: your own finished image is used as is and the generated card is skipped. Make it **1200x630 pixels** (JPG or PNG, under 1 MB). Upload it to `images/notes/` like any other image. Other shapes get cropped by Facebook, X and LinkedIn, and the build prints a warning.

The generated card's file name changes whenever the title or photo changes, so a corrected title shows up in new shares. Networks that already saw the old link keep the old preview until you refresh it:

- Facebook and Instagram: [Sharing Debugger](https://developers.facebook.com/tools/debug/), then "Scrape Again"
- LinkedIn: [Post Inspector](https://www.linkedin.com/post-inspector/)
- X, iMessage, Slack and others refresh on their own within a day or so.

The Board Notes page and the rest of the site use `images/share-trustee-elect.png`. Regenerate it with `npm run share:default` (wording is at the top of `scripts/build-default-share.mjs`). Save it under a new file name each time so Facebook, X and LinkedIn do not keep showing the cached old picture.

## If a post doesn't appear

A mistake in the top block (usually an unquoted colon in the title) fails the build, and Vercel keeps the previous version of the site live. Open the failed deployment in Vercel and look for the line starting `build-blog:`. It names the file and the problem.

## Previewing on your computer

```sh
npm install
npm run build:drafts      # includes posts marked draft
npm run preview           # http://localhost:4173
```

Run `npm run build:drafts` again after each edit. Use `npm run build` to see exactly what the live site will show.
