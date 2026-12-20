const test = require('node:test');
const assert = require('node:assert/strict');
const { createSandbox, loadScript } = require('./helpers/load-script');

function makeElement({ attrs = {}, text = '', id = '', srText = '' } = {}) {
  return {
    id,
    textContent: text,
    content: attrs.content,
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
    },
    querySelector(sel) {
      if (sel === '.sr-only' && srText) {
        return { textContent: srText };
      }
      return null;
    }
  };
}

function makeFakeDocument({ metaLogin, nickname, heading, pathname = '/', tips = [], cells = [] } = {}) {
  const doc = {
    querySelector(sel) {
      if (sel === 'meta[name="octolytics-dimension-user_login"]' && metaLogin) {
        return makeElement({ attrs: { content: metaLogin } });
      }
      if (sel === '.p-nickname' && nickname) {
        return makeElement({ text: nickname });
      }
      if (sel === '.js-yearly-contributions h2' && heading) {
        return makeElement({ text: heading });
      }
      return null;
    },
    querySelectorAll(sel) {
      if (sel === 'tool-tip[for]') return tips;
      if (sel.includes('ContributionCalendar-day')) return cells;
      return [];
    }
  };
  return { doc, window: { location: { pathname } } };
}

test('StatsParser.formatShortDate formats ISO dates and preserves invalid input', () => {
  const ctx = createSandbox();
  const cfx = loadScript('src/content/stats-parser.js', ctx);

  assert.equal(cfx.StatsParser.formatShortDate('2026-02-05'), '5 Feb');
  assert.equal(cfx.StatsParser.formatShortDate('2026-12-25'), '25 Dec');
  assert.equal(cfx.StatsParser.formatShortDate(''), '');
  assert.equal(cfx.StatsParser.formatShortDate('invalid'), 'invalid');
  assert.equal(cfx.StatsParser.formatShortDate('2026-13-01'), '2026-13-01');
});

test('StatsParser.parseUsername applies meta -> nickname -> pathname -> fallback precedence', () => {
  const cases = [
    [{ metaLogin: ' octocat ', nickname: 'Nick', pathname: '/pathuser' }, 'octocat'],
    [{ nickname: ' Nick ', pathname: '/pathuser' }, 'Nick'],
    [{ pathname: '/hoangtl2/CommitFX' }, 'hoangtl2'],
    [{ pathname: '/' }, 'github-user']
  ];

  for (const [opts, expected] of cases) {
    const { doc, window } = makeFakeDocument(opts);
    const ctx = createSandbox({ document: doc, window });
    const cfx = loadScript('src/content/stats-parser.js', ctx);
    assert.equal(cfx.StatsParser.parseUsername(), expected);
  }
});

test('StatsParser.parseGraphStats sorts days, computes streaks, peak day, and heading total', () => {
  const tips = [
    makeElement({ attrs: { for: 'c1' }, text: '2 contributions on Jan 1.' }),
    makeElement({ attrs: { for: 'c3' }, text: 'No contributions on Jan 3.' }),
    makeElement({ attrs: { for: 'c4' }, text: '14 contributions on Jan 4.' })
  ];
  // Intentionally out of chronological order
  const cells = [
    makeElement({ id: 'c4', attrs: { 'data-date': '2026-01-04', 'data-level': '4' } }),
    makeElement({ id: 'c2', attrs: { 'data-date': '2026-01-02', 'data-level': '2' }, srText: '5 contributions on Jan 2.' }),
    makeElement({ id: 'c3', attrs: { 'data-date': '2026-01-03', 'data-level': '0' } }),
    makeElement({ id: 'c1', attrs: { 'data-date': '2026-01-01', 'data-level': '1' } }),
    makeElement({ id: 'c5', attrs: { 'data-date': '2026-01-05', 'data-level': '3', 'aria-label': '7 contributions on Jan 5.' } }),
    makeElement({ id: 'c6', attrs: { 'data-date': '2026-01-06', 'data-level': '2', 'aria-label': '3 contributions on Jan 6.' } })
  ];

  const { doc, window } = makeFakeDocument({
    metaLogin: 'hoangtl2',
    heading: '1,234 contributions in 2026',
    tips,
    cells
  });
  const ctx = createSandbox({ document: doc, window });
  const cfx = loadScript('src/content/stats-parser.js', ctx);
  const stats = cfx.StatsParser.parseGraphStats();

  assert.equal(stats.username, 'hoangtl2');
  assert.equal(stats.year, '2026');
  assert.equal(stats.totalContributions, 1234);
  assert.equal(stats.activeDays, 5);
  assert.equal(stats.level4Days, 1);
  assert.equal(stats.longestStreak, 3);
  assert.deepEqual(structuredClone(stats.longestStreakDates), ['2026-01-04', '2026-01-05', '2026-01-06']);
  assert.deepEqual(structuredClone(stats.peakDay), { count: 14, date: '2026-01-04', dateLabel: '4 Jan' });
});

test('StatsParser.parseGraphStats handles an empty graph cleanly', () => {
  const { doc, window } = makeFakeDocument({ pathname: '/empty-user' });
  const ctx = createSandbox({ document: doc, window });
  const cfx = loadScript('src/content/stats-parser.js', ctx);
  const stats = cfx.StatsParser.parseGraphStats();

  assert.equal(stats.username, 'empty-user');
  assert.equal(stats.totalContributions, 0);
  assert.equal(stats.activeDays, 0);
  assert.equal(stats.level4Days, 0);
  assert.equal(stats.longestStreak, 0);
  assert.equal(stats.peakDay, null);
});
