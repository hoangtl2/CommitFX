(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function formatShortDate(isoDate) {
    if (!isoDate) return '';
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    const m = Number(parts[1]) - 1;
    const d = Number(parts[2]);
    if (m < 0 || m > 11 || Number.isNaN(d)) return isoDate;
    return `${d} ${MONTHS_SHORT[m]}`;
  }

  function parseUsername() {
    const meta = document.querySelector('meta[name="octolytics-dimension-user_login"]');
    if (meta && meta.content) return meta.content.trim();
    const nick = document.querySelector('.p-nickname');
    if (nick && nick.textContent) return nick.textContent.trim();
    const seg = window.location.pathname.replace(/^\/+/, '').split('/')[0];
    return seg || 'github-user';
  }

  function parseHeadingInfo() {
    const heading = document.querySelector('.js-yearly-contributions h2');
    const raw = heading ? heading.textContent.replace(/\s+/g, ' ').trim() : '';
    const totalMatch = raw.match(/([\d,]+)\s+contribution/i);
    const yearMatch = raw.match(/\b(20\d{2})\b/);
    return {
      totalFromHeading: totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : null,
      year: yearMatch ? yearMatch[1] : String(new Date().getFullYear()),
      rawHeading: raw
    };
  }

  function extractCountFromText(text) {
    if (!text) return null;
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (/^no\s+contribution/i.test(cleaned)) return 0;
    const match = cleaned.match(/([\d,]+)\s+contribution/i);
    if (!match) return null;
    return Number(match[1].replace(/,/g, ''));
  }

  function parseGraphStats(stage) {
    const scope = stage || document;
    const tooltipMap = new Map();

    // Modern GitHub attaches <tool-tip for="contribution-day-component-...">
    scope.querySelectorAll('tool-tip[for]').forEach((tip) => {
      const targetId = tip.getAttribute('for');
      if (targetId) {
        tooltipMap.set(targetId, tip.textContent || '');
      }
    });

    const cells = Array.from(scope.querySelectorAll('td.ContributionCalendar-day[data-date], rect.ContributionCalendar-day[data-date]'));
    const days = [];

    for (const cell of cells) {
      const date = cell.getAttribute('data-date');
      const level = Number(cell.getAttribute('data-level') || '0');
      if (!date) continue;

      let count = null;
      const tipText = cell.id ? tooltipMap.get(cell.id) : null;
      if (tipText) {
        count = extractCountFromText(tipText);
      }
      if (count === null) {
        const srText = cell.querySelector('.sr-only')?.textContent || cell.getAttribute('aria-label') || '';
        count = extractCountFromText(srText);
      }

      days.push({ date, level, count });
    }

    // Sort chronologically for accurate longest-streak calculation
    days.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

    let longestStreak = 0;
    let longestStreakDates = [];
    let currentStreakDates = [];
    let prevTime = null;
    let activeDays = 0;
    let level4Days = 0;
    let sumParsedCounts = 0;
    let hasExactCounts = false;
    let peakDay = null;

    for (const d of days) {
      if (d.count !== null) {
        hasExactCounts = true;
        sumParsedCounts += d.count;
        if (!peakDay || d.count > peakDay.count) {
          peakDay = { count: d.count, date: d.date, dateLabel: formatShortDate(d.date) };
        }
      }

      const isActive = d.level > 0 || (d.count !== null && d.count > 0);
      if (d.level >= 4) level4Days++;

      const curTime = Date.parse(`${d.date}T00:00:00Z`);
      if (isActive) {
        activeDays++;
        if (prevTime !== null && curTime - prevTime <= 86400000 * 1.5) {
          currentStreakDates.push(d.date);
        } else {
          currentStreakDates = [d.date];
        }
        if (currentStreakDates.length > longestStreak) {
          longestStreak = currentStreakDates.length;
          longestStreakDates = [...currentStreakDates];
        }
        prevTime = curTime;
      } else {
        currentStreakDates = [];
        prevTime = null;
      }
    }

    const headingInfo = parseHeadingInfo();
    const totalContributions =
      headingInfo.totalFromHeading !== null
        ? headingInfo.totalFromHeading
        : hasExactCounts
          ? sumParsedCounts
          : activeDays;

    return {
      username: parseUsername(),
      year: headingInfo.year,
      totalContributions,
      peakDay: peakDay && peakDay.count > 0 ? peakDay : null,
      longestStreak,
      longestStreakDates,
      activeDays,
      level4Days,
      days
    };
  }

  root.StatsParser = {
    parseGraphStats,
    parseUsername,
    formatShortDate
  };
})();
