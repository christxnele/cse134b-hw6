const { HtmlBasePlugin } = require("@11ty/eleventy");

module.exports = function (eleventyConfig) {
  // Rewrites root-relative links (/style.css) to include pathPrefix, e.g. /cse134b-hw6/style.css
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy("src/style.css");
  eleventyConfig.addPassthroughCopy("src/theme.js");
  eleventyConfig.addPassthroughCopy("src/media");
  eleventyConfig.addPassthroughCopy("src/files");
  eleventyConfig.addPassthroughCopy("src/repo-activity.js");
  eleventyConfig.addPassthroughCopy("src/repo-activity.css");
  eleventyConfig.addPassthroughCopy("src/explorer.js");
  // tells GitHub Pages to serve _site as-is instead of running Jekyll on it
  eleventyConfig.addPassthroughCopy("src/.nojekyll");


  eleventyConfig.addFilter("monthYear", (date) =>
    date.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
  );
  eleventyConfig.addFilter("isoMonth", (date) => date.toISOString().slice(0, 7));

  return {
    // GitHub Pages serves this site from /cse134b-hw6/. Locally this stays "/".
    pathPrefix: process.env.PATH_PREFIX || "/",
    dir: {
      input: "src",
      output: "_site",
    },
  };
};
