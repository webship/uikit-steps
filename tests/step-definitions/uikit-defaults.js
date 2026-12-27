'use strict';

// The defaults this pack ships for every scenario. Not a step file: it registers one hook and no step definitions.
//
// The named selectors for the markup UIkit renders (`tests/selectors/uikit.json`). The first is "modal": webship-js's
// own modal steps ("I should not see a modal dialog", "I close the modal") look for the registry's "modal" selector,
// else `[role="dialog"], dialog`. A UIkit modal (`.uk-modal`) stays in the page while it fades out and after it
// closes, so the open one is `.uk-modal.uk-open`. The names are merged into webship-js's selector registry after it
// has loaded the project's own `worldParameters.selectors` and files (webship-js's hook is registered first, as it
// loads first), and never override a name the project defined: a project keeps the last word.

const fs = require('fs');
const path = require('path');
const { Before } = require('@cucumber/cucumber');

const UIKIT_SELECTORS_FILE = path.join(__dirname, '..', 'selectors', 'uikit.json');

/**
 * Read a selector preset file: `{ css: {name: selector}, xpath: {...} }`.
 *
 * @param {string} file
 * @returns {{css: Object<string,string>, xpath: Object<string,string>}}
 */
function readPreset(file) {
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  return { css: (parsed && parsed.css) || {}, xpath: (parsed && parsed.xpath) || {} };
}

/**
 * Merge a preset into the World's selector registries without overriding what is already there.
 *
 * @param {object} world - The cucumber World.
 * @param {string} file - A preset JSON file.
 * @returns {number} How many names were added.
 */
function mergeSelectorPreset(world, file) {
  const preset = readPreset(file);
  world.__selectorsCss = world.__selectorsCss || {};
  world.__selectorsXpath = world.__selectorsXpath || {};
  let added = 0;
  for (const [name, selector] of Object.entries(preset.css)) {
    if (!(name in world.__selectorsCss) && !(name in world.__selectorsXpath)) {
      world.__selectorsCss[name] = selector;
      added += 1;
    }
  }
  for (const [name, selector] of Object.entries(preset.xpath)) {
    if (!(name in world.__selectorsCss) && !(name in world.__selectorsXpath)) {
      world.__selectorsXpath[name] = selector;
      added += 1;
    }
  }
  return added;
}

Before(function () {
  mergeSelectorPreset(this, UIKIT_SELECTORS_FILE);
});

module.exports = { UIKIT_SELECTORS_FILE, mergeSelectorPreset };
