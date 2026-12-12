# CSE134B Homework 6

Deployed site: https://christxnele.github.io/cse134b-hw6/

## Build and Preview Instructions

Tested with **Node v20.20.2** (npm 10).

```bash
npm install      # install dependencies from package-lock.json
npm run build    # build the site into _site/
npm start        # build, then serve _site/ at http://localhost:8080 and rebuild on changes
```

- **Generator:** Eleventy 3 (`eleventy.config.js` at the repo root, source files in `src/`)
- **Output folder:** `_site/`. It has everything needed for hosting, so you can upload its contents to any static host or set the host to run `npm run build` and publish `_site`.
- **Deploying:** GitHub Pages serves this site from `/cse134b-hw6/`, so I build it with `PATH_PREFIX=/cse134b-hw6/ npm run build`. Eleventy's `HtmlBasePlugin` then adds that prefix to every link and asset path in the HTML, and I publish the contents of `_site/` to the `gh-pages` branch. Without `PATH_PREFIX`, the prefix defaults to `/`, so `npm start` serves at the root locally.
- **Moving to another host:** run `npm run build` (no prefix) and upload `_site/`. If the new host serves the site from a subfolder, set `PATH_PREFIX` to that folder when you build.

## Rebuild Checks for Parts 1 & 2

**Part 1: shared layout.** Every page uses `src/_includes/base.njk`, which pulls in `src/_includes/header.njk` (navbar) and `src/_includes/footer.njk`. To check it, edit one nav label in `header.njk` (for example, change "Experience" to "Work"), run `npm run build`, and the change shows up on every page:
- https://christxnele.github.io/cse134b-hw6/
- https://christxnele.github.io/cse134b-hw6/projects/
- https://christxnele.github.io/cse134b-hw6/experience/
- https://christxnele.github.io/cse134b-hw6/about/
- https://christxnele.github.io/cse134b-hw6/contact/
- https://christxnele.github.io/cse134b-hw6/projects/piggy/

**Part 2: collection.** The source is the Markdown files in `src/projects/`, one per project, with title, summary, and other details in the front matter. `src/projects/projects.json` gives all of them the `project.njk` layout and the `projects` tag. `src/projects.njk` loops over `collections.projects` to build the index. I started with `piggy.md` and `decidr.md`, then added `studybud.md` as the third entry. That one file added a card to the index and created its own page, with no template changes:
- Index: https://christxnele.github.io/cse134b-hw6/projects/
- New detail page: https://christxnele.github.io/cse134b-hw6/projects/studybud/

## Portfolio Walkthrough
### Question 1 - Visitor Task and Design Decisions
1. Who is your site for, and what is one task a visitor comes to do?
   1. My site is for recruiters, classmates, and friends who want to get to know me better, whether that's my schoolwork, my work experience, or just me as a person. A common thing someone would come to do is browse my projects to see what I've built.
2. Starting at your deployed homepage, which links and controls would the visitor use?
   1. There are two ways to get around from the homepage. The navbar at the top has links to `Projects`, `Experience`, `About`, and `Contact`, a link to my `Resume`, and a button to switch the color theme. The landing section also has two buttons that go to my `Resume` and my `Contact` page. To look at my projects, a visitor would click `Projects` in the navbar, pick one from the list, and scroll down to see its recent commits.
3. Why did you place the Web Component where you did? How does it help with that task?
   1. I put the GitHub commits component on each project page because that's where it makes the most sense. It shows the work I actually did on that project. Each commit links to GitHub, so a visitor doesn't have to just take my word for it and can look at the real code changes. The "My commits / Whole team" toggle also lets them see my part compared to the whole team's.
4. Which files define the shared layout, page content, and component?
   1. The shared layout is in `src/_includes/`. `base.njk` wraps every page and pulls in `header.njk` and `footer.njk`, and `project.njk` is the layout for each project page. Each project's content is in its own Markdown file in `src/projects/`, and `src/projects/projects.json` holds the settings they all share. The component is in `src/repo-activity.js`, and its styles are in `src/repo-activity.css`.
5. What does the generator produce at build time? What happens in the browser when the visitor uses the component?
   1. **At build time**, Eleventy goes through each Markdown file in `src/projects/`. `projects.json` gives every project the `project.njk` layout, adds it to the `projects` collection, and makes sure only project pages load the component's CSS and JS. Eleventy puts each project into the layout and writes out a finished HTML page, like `_site/projects/piggy/index.html`. It also builds the `/projects/` page by looping over the collection. So all the project text, links, video, tech tags, role, and award are already in the HTML. The only thing the build outputs for the component is the `<repo-activity repo="katiemoc/piggy.ai" filter="mine">` tag with a fallback message inside it. There's no commit data yet. `eleventy.config.js` just copies `repo-activity.js` and `repo-activity.css` into `_site` as they are.
   2. **In the browser**, `repo-activity.js` loads with `defer` and registers the `<repo-activity>` element. Once it's on the page, it replaces the fallback text with a status line, an empty table, and a hidden "Try again" button, and starts loading commits. The visitor sees "Loading recent commits..." while it gets the 5 latest commits from the GitHub API, filtered to just mine if "My commits" is selected. When the data comes back, each commit becomes a row with its message (linked to GitHub), the author, and the date, and the status says "Showing N recent commits." If the request fails, the visitor sees "Couldn't load commits from GitHub." with a "Try again" button, and the actual error goes to the console. The "My commits / Whole team" toggle stays hidden until the JS runs, since it wouldn't do anything without it. Clicking it changes the `filter` attribute, which makes the component fetch again, and the choice is saved in `localStorage` so it carries over to the other project pages.

### Question 2 - Testing & Failure

I tested this on my deployed Piggy.ai project page (`/projects/piggy/`) with "My commits" selected.

**When the request succeeded:** "Loading recent commits..." showed for a second, and then a table appeared with my 5 latest commits. Each row had the commit message (linked to GitHub), the author, and the date. The status changed to "Showing 5 recent commits." and the "My commits / Whole team" toggle showed up.
- `loadCommits()` in `src/repo-activity.js` (lines 51–78) fetches from the GitHub API and checks the response. `showCommits()` (lines 80–125) builds the rows and updates the status. The status has `role="status"` (line 25), so screen readers read the update out loud.

**When I blocked the request:** I blocked `api.github.com` in DevTools and reloaded. The table didn't show up. Instead, the visitor sees "Couldn't load commits from GitHub." and a "Try again" button. The rest of the page was fine, and the "View all on GitHub" link still worked.
- The `catch` block (lines 70–76) logs the real error to the console, shows the simple message, shows the retry button, and hides the table. Line 61 also treats bad responses like a 403 rate limit as errors, because `fetch` doesn't throw on those by itself.

**When I unblocked it and retried:** I took off the block and clicked "Try again" without reloading. The button disappeared, the loading message came back, and the table loaded like normal.
- The button just calls `loadCommits()` again (line 32), and line 55 hides it each time a new load starts. The `this.loading` check (lines 52–54) means clicking it a bunch of times won't send a bunch of requests.

**With JavaScript disabled:** Everything about the project was still there (description, video, tech tags, role, award, links), and all the navigation worked, because Eleventy builds it all into plain HTML. Where the table would be, the visitor sees "Turn on JavaScript to see the latest commits here, or use the GitHub link above." The only things missing were the commits table, the filter toggle, and the theme switch.
- The fallback text is inside `<repo-activity>` in `src/_includes/project.njk` (lines 99–101), and `connectedCallback()` clears it with `replaceChildren()` (line 9) when the JS runs. "View all on GitHub" (line 96) is just a regular link.
- The toggle starts out `hidden` (`project.njk` line 92), and `.activity-filter[hidden]` in `src/repo-activity.css` (lines 60–62) makes sure my CSS doesn't accidentally show it. Only `setupFilter()` reveals it (line 163), so people without JS never see buttons that don't work.
- A `<noscript>` message in `src/_includes/base.njk` (lines 16–20) lets the visitor know JS is off.

### Question 3 - Technical Explanation

**A. Static Rendering**

I'll use my Piggy.ai page (`/projects/piggy/`).

**When the HTML is generated:** It's generated at build time, not when someone visits. When I run `npm run build`, Eleventy reads `src/projects/piggy.md`, which has the project info (title, summary, role, team, tech, links, video, award, repo) at the top and the written sections below. `projects.json` tells it to use `project.njk`, which fills in those fields, and `base.njk` wraps it with the header and footer. Everything gets written to one finished file, `_site/projects/piggy/index.html`, and that's what gets deployed. When someone visits, the server just sends that file. Nothing is put together on the fly.

**What a visitor can read before JavaScript runs:** Pretty much everything. The navbar, the title and summary, the role, team, and award, the tech tags, the Live Site / Code / Devpost links, the demo video, the written sections, the "More projects" links, and the footer are all already in the HTML. The only part that needs JS is "Recent activity." Before the script runs, that section shows its heading, the "View all on GitHub" link, and the fallback message inside `<repo-activity>`. The commits table only shows up once the script gets the data from GitHub. The script is loaded with `defer` (`base.njk` line 13), so it doesn't hold up the page while it loads.

**How I verified it:**
- I ran the build and opened `_site/projects/piggy/index.html`. All the project text and links were already there. For the component, there was just the `<repo-activity>` tag with the fallback paragraph inside and no commit data.
- On the live site, I used View Page Source, which shows the HTML before any scripts run, and it matched the built file.
- I turned off JavaScript in DevTools and reloaded. Everything above was still readable and all the links worked. Only the commits table, filter toggle, and theme switch were gone.

### Question 4 - Respond to Changed Requirement

**A. The API Is Frequently Unavailable**

**What I'd change and why:** Right now, if GitHub doesn't respond, the visitor just sees an error and an empty section. If that happened a lot, the section would look broken most of the time. I'd have the component save the last commits it loaded successfully and show those when a request fails, with a note saying when they were saved. That way the visitor still sees something useful, and it's always clear whether the data is live or saved.

**How I'd do it:** Most of the change would be in `src/repo-activity.js`.
- When a fetch works, `loadCommits()` saves the commits and the time to `localStorage`, using a different key for each repo and filter so they don't mix.
- When a fetch fails, the `catch` block checks for a saved copy first. If there is one, it shows those commits with a message like "Couldn't reach GitHub. Showing commits saved on Dec 1, 3:40 PM." along with the "Try again" button. If nothing is saved, it shows the same error as it does now.
- In `src/repo-activity.css`, I'd give the "saved" message a slightly different style so it doesn't look like live data. The Markdown files and templates wouldn't need to change.

For visitors, this means they'd usually see commits instead of an error, and they'd know how up to date they are. For me as the maintainer, nothing changes when adding projects, since it's all handled inside the component.

**Tradeoffs:** Someone visiting for the first time during an outage won't have anything saved, so they'd still see the error. The saved commits can also get old, which is why the "saved on" date has to show every time. The component also gets a little more complicated, since it now has three states (live, saved, and error) instead of two. I also thought about fetching the commits at build time instead, but then the data would only be as fresh as my last deploy, and the build could fail if GitHub was down.

**How I'd test it:**
1. Load a project page and check DevTools → Application → Local Storage to make sure the commits and time were saved.
2. Block `api.github.com` and reload. The saved commits should show with the "saved on" message and the "Try again" button.
3. Clear Local Storage, keep the block on, and reload. It should show the normal error with no table.
4. Unblock it and click "Try again." It should load live commits and go back to the normal status.
5. Switch between "My commits" and "Whole team" while blocked to make sure each one shows its own saved commits.

### Question 5 - AI Code Review

I gave the AI `buildUrl()` and the two constants above it from `src/repo-activity.js` (lines 1–2 and 42–49).

![AI code review, part 1](screenshots/ai-review-1.png)
![AI code review, part 2](screenshots/ai-review-2.png)

**What did the AI recommend?**

It said the best thing about the code is that `API_BASE` and `MY_GITHUB` are constants at the top, and that `buildUrl()` only does one job. Its suggestion was to build the URL with `new URL()` and `url.searchParams.set()` instead of adding `?` and `&` by hand, so adding another option later is just one more `set` call and values get encoded automatically.

Checking that against my code:
- **Supports it:** `MY_GITHUB` is only used once, in `buildUrl()` (line 46), so changing my username really is a one-line change. `buildUrl()` also just returns a string, and the only place it's called is the `fetch` in `loadCommits()` (line 59), so it's easy to change without breaking anything else.
- **Partly contradicts it:** The encoding benefit doesn't matter much for my code right now. None of the query values come from user input. `per_page=5` is hardcoded, `MY_GITHUB` is a constant, and `filter` is only compared to `"mine"`, never put into the URL. The `repo` value comes from each project's Markdown front matter, which only I edit.
- **Things it was worried about that are already handled:** It asked whether changing `filter` after the page loads would do anything. It does, because `observedAttributes = ["filter"]` (line 5) and `attributeChangedCallback()` (lines 36–40) call `loadCommits()` again, so it rebuilds the URL every time. It also pointed out that a missing `repo` would request `/repos/null/commits`. In practice that can't happen, because `project.njk` only renders the component inside `{%- if repo %}` (line 84). Even if it did happen, GitHub would return a 404, and line 61 would show the normal "Couldn't load commits" message instead of breaking.

**Would I adopt, revise, or reject it?**

I'd **revise** it. I'd make the `URL`/`searchParams` change, because it's small, keeps the same output, and makes it easier to add options later, like making the commit count an attribute. I'd also add the short comment it suggested explaining why `repo` goes into the path as-is (it has a slash in it, like `katiemoc/piggy.ai`). I wouldn't follow its testing advice, though. It suggested setting up Vitest or Jest, but my project doesn't have any test setup (`package.json` only has `build` and `start`), and adding a whole test framework for one 8-line function is more than this change needs.

**What I'd test before making the change:**
1. Before changing anything, open a project page, go to the Network tab, and copy the exact request URL with "My commits" selected and again with "Whole team" selected.
2. Make the change, reload, and check that both URLs are exactly the same as before (`...commits?per_page=5&author=christxnele` and `...commits?per_page=5`).
3. Make sure the same 5 commits show up in both filter states, and that switching the toggle still refetches without reloading.
4. Block `api.github.com` and make sure the error message and "Try again" button still work, since the URL change shouldn't affect that.

## Extra Credit - Project Explorer (Single-Page App)

**Live link:** https://christxnele.github.io/cse134b-hw6/explorer/ (it's also in the navbar). A visitor types a tech, like "React", and sees which of my projects use it. They can open a project's details without the page reloading.

- **Views:** the list view (search form and results) and the detail view (one project). Both are in `src/explorer.njk`, and `src/explorer.js` shows one and hides the other.
- **Shareable URLs:** results are at `/explorer/?tech=React` and a detail view is at `/explorer/?project=piggy&tech=React`. `showView()` (`src/explorer.js` line 61) reads the URL when the page loads, so pasting the link into a new tab or refreshing shows the same view. Links use `history.pushState()` (`goTo()`), and the `popstate` listener (line 52) re-renders when the visitor clicks Back or Forward.
- **Restoring the filter:** the detail URL keeps `tech`, so "Back to results" goes back to the same search, and `showList()` (line 73) puts the value back in the input.
- **No matches:** if no project uses that tech, the status says `No projects use "Python". Try another tech.`
- **Project data:** `src/projects-data.njk` builds `/projects-data.json` from the same `projects` collection, so it always matches the Projects page.
- **Ordinary links:** the regular `/projects/` pages still work, and a `<noscript>` message links there.

**Submit handler:** `form.addEventListener("submit", ...)` in `src/explorer.js` (lines 22–49). It calls `event.preventDefault()`, reads the input, shows "Searching...", and turns off the button while the request runs.

**What I pass to `fetch()`** (lines 30–34):
- URL: `https://api.oq-134b.site/validate-inputs`
- `method: "POST"`
- `headers: { "Content-Type": "application/json" }`
- `body: JSON.stringify({ inputs: { tech: tech } })`, for example `{"inputs":{"tech":"React"}}`

**Response and result:** line 37 checks `res.ok`, and if the status is 400 it throws the endpoint's `error` message. If it succeeds, line 42 uses the returned `data.inputs.tech` to build the `?tech=` URL. `goTo()` pushes that URL, and `showList()` filters and draws the results without reloading. If the request fails (network error or a bad status), the `catch` block (line 45) shows "Couldn't search right now. Please try again." The button turns back on, so the visitor can just submit again.

**Without `preventDefault()`:** the browser would do its normal form submit and navigate to `/explorer/?tech=React` as a full page load (the form has no `method`, so it's a GET to the same page). The `fetch()` POST would start but get cut off when the page unloads, so the endpoint's response would never be used, and the "Searching..." message would flash and disappear. The page would still show results because my script reads `?tech=` on load, but it would be a full reload instead of a single-page update, and no POST result would be used.
