module.exports = function (eleventyConfig) {
  // copy these to the output folder unchanged
  eleventyConfig.addPassthroughCopy("src/style.css");
  eleventyConfig.addPassthroughCopy("src/theme.js");
  eleventyConfig.addPassthroughCopy("src/media");
  eleventyConfig.addPassthroughCopy("src/fact-panel.js");
  eleventyConfig.addPassthroughCopy("src/fact-panel.css");

  // Date filters for project pages. timeZone: "UTC" keeps 2025-12-01 from
  // showing as November on machines in US time zones.
  // "December 2025" for people to read
  eleventyConfig.addFilter("monthYear", (date) =>
    date.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })
  );
  // "2025-12" for the <time datetime> attribute
  eleventyConfig.addFilter("isoMonth", (date) => date.toISOString().slice(0, 7));

  return {
    dir: {
      input: "src",
      output: "_site",
    },
  };
};
