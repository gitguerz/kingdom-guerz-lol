// Hair Kingdom Feliche — Zero-Doomscroll Tabbed Two-Wing Royal Card Menu & Live Hours
(() => {
  const tabs = [...document.querySelectorAll('[role="tab"][data-wing]')];
  const panels = [...document.querySelectorAll('[role="tabpanel"][data-wing-panel]')];
  const jumpLinks = [...document.querySelectorAll('[data-jump-tab]')];

  function activateWing(wingKey, focusTab) {
    tabs.forEach((tab) => {
      const active = tab.dataset.wing === wingKey;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.wingPanel !== wingKey;
    });
    window.dispatchEvent(new CustomEvent('kingdom:wing', { detail: { wing: wingKey } }));
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateWing(tab.dataset.wing, false));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = e.key === 'ArrowRight'
          ? (idx + 1) % tabs.length
          : (idx - 1 + tabs.length) % tabs.length;
        activateWing(tabs[next].dataset.wing, true);
      }
    });
  });

  jumpLinks.forEach((link) => {
    link.addEventListener('click', () => {
      activateWing(link.dataset.jumpTab, false);
    });
  });

  // Live Newburgh, NY hours pill (Mon 10-7, Tue 10-6, Wed-Sat 9:30-7, Sun Closed)
  const now = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
    month: 'numeric',
    day: 'numeric'
  }).formatToParts(new Date());

  const part = (t) => now.find((p) => p.type === t).value;
  const mins = +part('hour') * 60 + +part('minute');
  const day = part('weekday');
  const date = `${part('month')}/${part('day')}`;
  const schedule = {
    Mon: [600, 1140],
    Tue: [600, 1080],
    Wed: [570, 1140],
    Thu: [570, 1140],
    Fri: [570, 1140],
    Sat: [570, 1140]
  };
  const hours = schedule[day];
  const holiday = ['1/1', '7/4', '12/25'].includes(date);
  const isOpen = !holiday && Boolean(hours && mins >= hours[0] && mins < hours[1]);

  const pill = document.getElementById('status-pill');
  const pillText = document.getElementById('status-text');
  if (pill && pillText) {
    pill.dataset.state = holiday ? 'closed' : isOpen ? 'open' : 'closed';
    pillText.textContent = holiday ? 'Holiday' : isOpen ? 'Open now' : 'Closed now';
  }
})();
