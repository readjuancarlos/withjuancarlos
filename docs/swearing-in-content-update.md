# Swearing-in content update

Everything on withjuancarlos.com (and the accounts connected to it) that was written for a candidate and needs a second look once Juan Carlos is sworn in as Trustee, Area 5.

How to use this: work top to bottom. Each item says **where it lives** and **what to decide or change**. Tick the boxes as you go. Items marked **Day of** go live the day he is sworn in. Everything else can follow in the first week or month.

> Nothing here is legal advice. Items marked **Ask first** (campaign committee, disclosures, text messaging, Brown Act) should go past the campaign treasurer or an attorney before they change.

## How to get ready now

Do all the edits on a branch, keep them unmerged, and merge the pull request on swearing-in day. Vercel gives the branch a preview link, so you can review the whole site before it goes live. Nothing below needs new tools.

Two things make the day-of switch smaller:

1. **Decide the wording once.** Fill in the "Decisions to make" table below before touching any files.
2. **Header, footer and title appear in every page file.** Today that is eight files, each edited by hand. If this will happen again (next election, a new role), it is worth moving the header, footer and site name into one shared place so a title change is a one-line edit. That can be done before the swearing-in or after; it is optional.

## Decisions to make first

| # | Decision | Notes |
| --- | --- | --- |
| 1 | **Title everywhere** | "School Board Trustee-Elect" becomes what? "School Board Trustee", "Trustee, Area 5", or "Morongo Unified School District Trustee". Whatever you pick replaces every "Trustee-Elect" below. |
| 2 | **Homepage slogan** | "Keep Our Schools Open!" is a campaign promise. Keep it as the headline, move it lower on the page, or replace it with a "what I'm doing now" line. It is also the line on the share image and the homepage link preview. |
| 3 | **Donate button** | Keep, remove, or replace. See "Campaign leftovers". **Ask first.** |
| 4 | **"Paid for by" footer line** | Required while the committee is raising or spending money on communications. **Ask first** whether it stays, changes, or goes. |
| 5 | **Name of the posts section** | **Decided: Board Notes, at `/notes/`.** Already applied to the nav, footer, page titles, RSS feed, URLs and the `content/notes/` folder. Nothing to do here unless the name changes. |
| 6 | **Press page** | Archive the 2026 race coverage and endorsements, or keep them as a "Campaign" section below new coverage. |
| 7 | **Voice** | Many pages say "I will" (future). After swearing-in, some should say "I am" or "I voted". Decide how much to rewrite and how much to leave as a record of the promise. |

## 1. Titles and identity

"Trustee-Elect" appears in the page text, in every page's `<title>` or `og:site_name`, in the Board Notes build, and in the share images.

- [ ] **Day of** `index.html`: `<title>`, meta description, `og:site_name`, `og:image:alt` (11 lines mention it), the hero ribbon "School Board Trustee-Elect", the sentence "I'm honored to be your trustee-elect", and the footer line "School Board Trustee-Elect, Area 5".
- [ ] **Day of** `join/index.html` (3), `press/index.html` (2), `updates/index.html` (2), `welcome/index.html` (2), `privacy/index.html` (2), `terms/index.html` (2), `find-my-area/index.html` (1): `og:site_name`, footer line, and the ribbon on `join/index.html`.
- [ ] **Day of** `scripts/build-blog.mjs`: `SITE_NAME`, the label passed to the share-card generator, and the ribbon on the Board Notes hero (6 mentions).
- [ ] **Day of** `scripts/lib/share-card.mjs`: default card label ("School Board Trustee-Elect") on every Board Notes post's share image.
- [ ] **Day of** `scripts/build-default-share.mjs`: the ribbon lines, then run `npm run share:default` (see "Share images").
- [ ] `content/README.md`: the ChatGPT prompt starts "…Juan Carlos Pineiro, School Board Trustee-Elect for Morongo Unified School District, Area 5." Update it so new posts are written in the right voice, and add any voice rules that come with being on the board.
- [ ] Search once at the end to catch anything missed: `rg -i "trustee-elect|trustee elect" --glob '!node_modules' --glob '!public'`

## 2. Homepage copy: promises become work

These sections in `index.html` read as a candidate speaking. They are still true as commitments, but need a decision on tense and emphasis.

- [ ] **Hero** (`#top`): slogan "Keep Our Schools Open!", subline "We can do better, and we will…". Meta description and `og:title` repeat the slogan.
- [ ] **Intro block** (`.highlight`): "I'm not a politician… I'm honored to be your trustee-elect." Ends with "Thank you for your trust. I'll work every day to earn it." Fine to keep, change the title.
- [ ] **"Our Schools, Our Community"** (`#why`): "As your trustee, I'll work to make sure that happens." and "I will not vote to close a Morongo school." Decide whether to keep as a standing pledge. This is the strongest public commitment on the site; reread it with an eye to how it will be read at the first budget vote.
- [ ] **"What I Stand For"** (`#stand-for`, 4 pillars) and **"A Real Vision"** (`#vision`, 6 pillars): all future tense ("I want", "I will push for"). Either keep as the platform, or add a "Progress" line to each as things happen. A running "What I'm doing about it" tracker would fit the accountability pillar ("name an owner, set a target, report publicly").
- [ ] **Numbers to refresh and date-stamp**, because they will be checked now that he holds the seat:
  - enrollment (about 7,300, built for about 10,000)
  - deficit ($7 million headline, $3 million one-time textbooks, about $4 million recurring)
  - superintendent pay (over $300,000)
  - attendance value ($880,000 per 1%, $4.4 million for five points)
  Add "as of" dates or sources, and re-verify against the adopted budget.
- [ ] **"About Juan Carlos"** (`#about`): "I never planned to run… so I ran to bring that voice to the board. Now, with your trust, I'll carry it into the boardroom." Becomes "I carry it into the boardroom." Check job title and employer still match.
- [ ] **"Come Along With Us" and "Let's Do This Together"** (`#updates`, `#join`): the three cards are Spread the Word, Tell Me What You Think, Support the Work (the donate card, see section 3).
- [ ] `join/index.html` repeats a long version of these messages ("I ran because…", ten "What We Care About" pillars). Same tense review. See section 3 for what this page is for.
- [ ] `welcome/index.html` (the page people land on after confirming their email): "What I'm working on for Joshua Tree, Yucca Valley, and every MUSD school", "The Update", "How I Voted, and Why". Reads well once he has votes to report. Until then, "after key votes" promises something that does not exist yet.

## 3. Campaign leftovers

- [ ] **Donate links (Ask first)**: `goodchange.app/donate/standwithjc` is linked from the footer of every page with a footer (7 files) and from the "Support the Work" card on the homepage. Fundraising rules for an officeholder committee differ from a candidate committee; confirm with the treasurer whether to keep, relabel, or remove.
- [ ] **"Paid for by Juan Carlos Pineiro for Morongo Unified School District Trustee Area 5 2026" (Ask first)**: footer legal line in `index.html`, `join/`, `press/`, `updates/`, `welcome/`, `privacy/`, `terms/` (7 files). Also appears as the committee name inside the privacy policy and terms.
- [ ] **Copyright line**: "© 2026 Juan Carlos Pineiro" in the same 7 files. Change to the current year, or use a script so it never goes stale.
- [ ] **`/join` landing page**: it is `noindex`, built as an ad/QR destination with the signup form first. Find out where it is linked (ads, yard signs, flyers, QR codes, social bios) before changing it. If printed material points to it, keep the URL working. Decide whether it becomes the permanent "Come Along" landing page or redirects to `/updates/`.
- [ ] **Unused campaign images**: `images/campaign-poster.png`, `images/og-image.jpg`, `images/juan-carlos-black-bg.png`, `images/juancarlos-transparent.png` are not referenced by any page. `images/withjuancarlos-coverimage.png` (the old "A Parent for School Board" card) is no longer used by the site but was shared widely; keep it online so old links keep their picture. Delete the rest once you confirm nothing external links to them.

## 4. Press page

`press/index.html` is organized around the 2026 race. 17 items, 29 mentions of 2026.

- [ ] Page title, meta description, and `og:description` say "…from the 2026 race for Morongo Unified School District Trustee Area 5".
- [ ] Hero lede: "Interviews, coverage, and voter guides from the race…"
- [ ] **Interviews and Forums**: candidate forum (Buzzsprout, October 16, 2026) and other race interviews.
- [ ] **In the News**: Hi-Desert Star, Desert Trumpet, Z107.7 candidate coverage, Candidate Q&A.
- [ ] **Voter Guides and Endorsements**: 10 entries, including Democratic Party endorsement, Planned Parenthood Action, Sway, CA Slates, Nonpartisan Voter Guide, Ballotpedia, California People, Parents' Progress, Elections Simplified, and the "Eight Questions" Change.org questionnaire. Each says "candidate" or "November 2026" in its text. Archive these under a "2026 Campaign" heading rather than deleting them.
- [ ] Add a new section at the top for swearing-in coverage and early board news. Today's page has no place for it.
- [ ] Media contact block: check the "Email Me" address is the one reporters should use now.

## 5. Find My Area tool

`find-my-area/finder.js` has the 2026 race hard-coded. The tool will show wrong information the moment results are certified or he is sworn in.

- [ ] `MUSD_TRUSTEES` (labeled "as of September 2026"): Area 5 is Roberta Joanna Meyers. Change to Juan Carlos Pineiro. Area 1 (Melissa Bond, short-term seat) and any other seats that changed hands need the same update. Check against the district's official board page.
- [ ] `MUSD_2026`: lists the November 3, 2026 contests and candidates for Areas 1 and 5. Remove, or move to an "Election results" note. The tool's headings "2026 candidates" and "2026 MUSD election", the note "No MUSD trustee contest for this area…", and the intro line on the page itself all assume an election is coming.
- [ ] `find-my-area/index.html`: meta description and `og:description` and `twitter:description` say "current trustee, 2026 candidates". Reword to "your trustee area and current trustee".
- [ ] Decide whether the tool should show "Your next election" instead (the next MUSD contests), so the page stays useful after 2026.
- [ ] This page has the site header but no footer, so it has no "Paid for by" or Donate line.

## 6. Privacy Policy and Terms (Ask first)

`privacy/index.html` and `terms/index.html` are written for a campaign committee. Both show "Effective Date: September 19, 2026".

- [ ] The operator is "Juan Carlos Pineiro for Morongo Unified School District Trustee Area 5 2026 ('the Committee')". Decide who operates the site after the swearing-in: the campaign committee, an officeholder committee, or Juan Carlos personally.
- [ ] Both documents mention volunteers, contributions, campaign-finance records, "campaign news… voting reminders", and a **text-message program**. If there is no SMS program, remove those sections. If there is one, it needs its own review.
- [ ] Terms describe the site as covering "candidacy, campaign priorities, volunteer opportunities, contributions". Reword to the new purpose.
- [ ] Update the effective date once the text changes, and keep the old version somewhere (git history is enough).
- [ ] The newsletter signup form promises "unsubscribe any time" and links to the Privacy Policy, so the policy must keep matching what Kit actually does.
- [ ] `privacy/` and `terms/` have no share image tags. Add them if you want link previews.

## 7. Newsletter (Kit) and email

Outside the repo, in Kit and your email provider:

- [ ] Confirmation email text and subject (what new subscribers see first).
- [ ] The welcome or automation sequence, if any. Check for "candidate", "campaign", "election" and "vote for me".
- [ ] The sender name and signature: "Juan Carlos Pineiro, School Board Trustee".
- [ ] Email footer: Kit requires a physical address. Decide whether to keep the campaign address.
- [ ] Segments or tags that identify subscribers as campaign supporters. Keep them, but think about how you will email them differently now.
- [ ] `api/subscribe.js` sends new signups to the Kit form set in the `KIT_FORM_ID` environment variable on Vercel. No code change is needed unless you create a new form.
- [ ] The post-confirmation page `welcome/index.html` (see section 2).

## 8. Board Notes section

Not yet published. Posts live in `content/notes/` and appear at `/notes/`.

- [x] **Name**: Board Notes, `/notes/` (decision 5). If it is ever renamed after posts are public, add redirects in `vercel.json` so shared links keep working.
- [ ] Delete `content/notes/example-post.md` once real posts exist, or leave it as a draft (it never publishes).
- [ ] First posts to prepare for swearing-in day: a short "I've been sworn in" post, what happens next, how to reach him, the date and place of the next board meeting.
- [ ] Decide what gets posted as an **official** report of board business versus personal commentary, and who reviews posts about closed-session or pending items. **Ask first:** California's open-meeting law (the Brown Act) limits how a trustee can discuss board business outside a meeting. Have district counsel or the school boards association guidance on hand before he starts posting vote explanations or replying to comments.
- [ ] **Update the ChatGPT instructions** (`docs/chatgpt-board-notes-instructions.md`): change "Trustee-Elect" to "Trustee", and revise the "before swearing-in" rules so posts can describe real votes and actions. Re-paste it into the Custom GPT afterward. Also revisit the Board Notes intro line in `scripts/build-blog.mjs` (the hero text and meta description).
- [ ] New page ideas that fit his promises: "How to reach me and the next board meeting", "How I voted" (a running record), and a "What I'm doing about it" tracker for the platform.

## 9. Share images and social

- [ ] **Site-wide default share image**: `images/share-trustee-elect.png` (1200x630) is done and already referenced by the homepage, Join, Press, Find My Area, Updates, Welcome pages and the Board Notes page. After swearing-in, change the wording in `scripts/build-default-share.mjs`, **change the file name** in that script and in the pages (so Facebook, X and LinkedIn do not keep showing the cached card), and run `npm run share:default`.
- [ ] `updates/` and `welcome/` have `og:image` but no `twitter:image`; `privacy/` and `terms/` have neither. Cheap to add.
- [ ] After deploying, refresh cached previews: Facebook [Sharing Debugger](https://developers.facebook.com/tools/debug/), LinkedIn [Post Inspector](https://www.linkedin.com/post-inspector/). The homepage is the important one.
- [ ] Board Notes posts get a generated card with the label "School Board Trustee-Elect" (see section 1).

Social accounts (all use the handle `@withjuancarlos`):

- [ ] Instagram, Facebook, X: display name, bio, link in bio, banner and profile photo.
- [ ] Facebook page category and any "Paid for by" or candidate fields.
- [ ] Pinned posts that still say "vote" or "election".
- [ ] Email signature, business cards, QR codes, printed handouts.

## 10. Search, technical, and listings

- [ ] There is no `sitemap.xml` or `robots.txt`. Add them so Google finds the new Board Notes posts and ignores `/join/`.
- [ ] Add `Person` structured data to the homepage with `jobTitle` set to the new title and `worksFor` set to Morongo Unified School District. This is what search engines use to show the right title next to his name.
- [ ] Google Search Console: add the domain and submit the sitemap if not already done.
- [ ] Third-party listings that describe him as a candidate: Ballotpedia ("candidate 2026"), Sway, Nonpartisan Voter Guide, Parents' Progress, CA Slates, Elections Simplified, the California People voter guide. Most are updated by the publisher after results are certified. Ballotpedia accepts submitted updates.
- [ ] The district's own website: confirm his board page links back to withjuancarlos.com, or decide whether it should (an official site is a different account from a campaign site).
- [ ] Domain and email: `juancarlos@withjuancarlos.com` is printed on pages and mailto links. Decide whether it stays the contact address or whether a district email also appears.

## Suggested order

**This week, before the swearing-in**

1. Make decisions 1 to 7.
2. Check with the treasurer on donate, "Paid for by", the committee, and any SMS program.
3. Draft the swearing-in post and homepage copy on a branch.

**Swearing-in day**

1. Merge the branch: titles, hero, footer lines, share image, Find My Area roster, Board Notes section.
2. Refresh previews in the Facebook and LinkedIn tools.
3. Post the swearing-in post; update social bios.

**First two weeks**

1. Press page restructure.
2. Privacy and Terms rewrite.
3. Kit emails and signature.
4. Sitemap, robots, structured data.

**First month**

1. Refresh the numbers on the homepage with dates and sources.
2. Add the "How I voted" and tracker pages if you want them.
3. Third-party listings.
