const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const REPO_ROOT = path.resolve(__dirname, '..', '..');

function createSandbox(overrides = {}) {
  const windowObj = overrides.window || {};
  windowObj.CommitFX = windowObj.CommitFX || {};
  if (!windowObj.location) {
    windowObj.location = { pathname: '/' };
  }

  const context = {
    window: windowObj,
    document: overrides.document || undefined,
    chrome: overrides.chrome,
    browser: overrides.browser,
    DOMParser: overrides.DOMParser,
    Date,
    Math,
    Map,
    Set,
    Array,
    Object,
    Number,
    String,
    Boolean,
    Promise,
    RegExp,
    JSON,
    encodeURIComponent,
    console
  };

  return vm.createContext(context);
}

function loadScript(relPath, context) {
  const fullPath = path.join(REPO_ROOT, relPath);
  const code = fs.readFileSync(fullPath, 'utf8');
  vm.runInContext(code, context, { filename: fullPath });
  return context.window.CommitFX;
}

module.exports = {
  REPO_ROOT,
  createSandbox,
  loadScript
};
