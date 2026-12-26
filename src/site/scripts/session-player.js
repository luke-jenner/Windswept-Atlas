(() => {
  const audio = document.getElementById('session-audio');
  if (!audio) return;
  const search = document.getElementById('transcript-search');
  const status = document.getElementById('transcript-status');
  const rows = [...document.querySelectorAll('.transcript-row')];
  const chapters = [...document.querySelectorAll('.transcript-chapter')];
  const segments = rows.map(row => ({ row, time: Number(row.dataset.time), text: row.querySelector('p').textContent.toLocaleLowerCase() }));
  let current = null;
  let pendingTime = null;

  function highlight() {
    // Binary search keeps long sessions inexpensive during playback.
    let low = 0, high = segments.length - 1, index = -1;
    while (low <= high) {
      const mid = (low + high) >> 1;
      if (segments[mid].time <= audio.currentTime) { index = mid; low = mid + 1; }
      else high = mid - 1;
    }
    const next = segments[index]?.row;
    if (next !== current) {
      current?.classList.remove('is-playing');
      current?.removeAttribute('aria-current');
      current = next;
      current?.classList.add('is-playing');
      current?.setAttribute('aria-current', 'true');
    }
    const chapter = chapters.findLast(item => Number(item.dataset.start) <= audio.currentTime);
    document.getElementById('playing-chapter').textContent = chapter?.dataset.title || 'Sunset';
  }

  function filter() {
    const term = search.value.trim().toLocaleLowerCase();
    let count = 0;
    segments.forEach(({ row, text }) => { row.hidden = !text.includes(term); if (!row.hidden) count++; });
    chapters.forEach(chapter => { chapter.hidden = !chapter.querySelector('.transcript-row:not([hidden])'); });
    document.getElementById('transcript-empty').hidden = count !== 0;
    status.textContent = term ? `${count} matching passage${count === 1 ? '' : 's'}` : 'Select a timestamp to hear that moment.';
  }

  function revealCurrent() {
    search.value = '';
    filter();
    highlight();
    current?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  function seek(time, play, scroll) {
    if (!Number.isFinite(time) || time < 0) return;
    pendingTime = time;
    if (audio.readyState >= 1) {
      audio.currentTime = Math.min(time, audio.duration || time);
      pendingTime = null;
      highlight();
    }
    if (play) audio.play().catch(() => { status.textContent = 'Press play in the audio player to continue listening.'; });
    if (scroll) {
      search.value = '';
      filter();
      const target = segments.findLast(segment => segment.time <= time)?.row;
      target?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }

  document.querySelectorAll('[data-seek]').forEach(control => control.addEventListener('click', event => {
    event.preventDefault();
    const time = Number(control.dataset.seek);
    history.replaceState(null, '', `#t=${time}`);
    seek(time, true, control.tagName === 'A');
  }));
  document.getElementById('chapter-select').addEventListener('change', event => {
    if (event.target.value === '') return;
    const time = Number(event.target.value);
    history.replaceState(null, '', `#t=${time}`);
    seek(time, true, true);
    event.target.value = '';
  });
  audio.addEventListener('loadedmetadata', () => {
    if (pendingTime !== null) { audio.currentTime = Math.min(pendingTime, audio.duration); pendingTime = null; }
    highlight();
  });
  audio.addEventListener('timeupdate', highlight);
  audio.addEventListener('error', () => { document.getElementById('audio-error').hidden = false; });
  search.addEventListener('input', filter);
  document.getElementById('show-current').addEventListener('click', revealCurrent);
  function readHash() {
    const match = location.hash.match(/^#t=(\d+(?:\.\d+)?)$/);
    if (match) seek(Number(match[1]), false, true);
  }
  window.addEventListener('hashchange', readHash);
  readHash();
})();
