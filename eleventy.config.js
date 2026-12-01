module.exports = function (eleventyConfig) {
  // copy these to the output folder unchanged
  eleventyConfig.addPassthroughCopy("src/style.css");
  eleventyConfig.addPassthroughCopy("src/theme.js");
  eleventyConfig.addPassthroughCopy("src/media");
  eleventyConfig.addPassthroughCopy("src/fact-panel.js");
  eleventyConfig.addPassthroughCopy("src/fact-panel.css");
  

  return {
    dir: {
      input: "src",
      output: "_site",
    },
  };
};
