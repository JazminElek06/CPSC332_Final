(() => {
  'use strict';

  const STORAGE = 'diaPrototypeDataV2';
  const PHOTO_PLACEHOLDER = 'assets/PhotoPlaceholder.png';
  const seed = {
    events: [
      { id: 'evt-1', date: '2026-11-20', time: '5:30 PM', title: 'Learn to Skate', area: 'Figure skating', status: 'Published', capacity: '40', details: 'Group lesson session' },
      { id: 'evt-2', date: '2026-11-21', time: '11:00 AM', title: 'Birthday party — Miller', area: 'Party room', status: 'Confirmed', capacity: '25', details: 'Private party booking' },
      { id: 'evt-3', date: '2026-11-22', time: '6:00 PM', title: 'Freestyle ice', area: 'Figure skating', status: 'Published', capacity: '20', details: 'Advance registration required' },
      { id: 'evt-4', date: '2026-11-24', time: '7:00 PM', title: 'Swamp Rabbits practice', area: 'Swamp Rabbits', status: 'Published', capacity: '30', details: 'Youth travel hockey practice' },
      { id: 'evt-5', date: '2026-11-26', time: '8:00 PM', title: 'Adult open hockey', area: 'Adult hockey', status: 'Published', capacity: '24', details: 'Adult pickup session' }
    ],
    registrations: [], inquiries: [], requests: [], players: [],
    coaches: [
      { id: 'coach-1', name: 'Jazmin Elek', email: 'jazmin.elek@daytonaicearena.com', specialties: 'Freestyle, skills, testing', bio: 'Add this coach’s teaching style, experience, and student focus here.', image: PHOTO_PLACEHOLDER },
      { id: 'coach-2', name: 'Coach Name', email: 'coach@daytonaicearena.com', specialties: 'Learn to Skate, choreography', bio: 'Add this coach’s teaching style, experience, and student focus here.', image: PHOTO_PLACEHOLDER },
      { id: 'coach-3', name: 'Coach Name', email: 'coach@daytonaicearena.com', specialties: 'Moves in the Field, private lessons', bio: 'Add this coach’s teaching style, experience, and student focus here.', image: PHOTO_PLACEHOLDER }
    ]
  };
  const teams = ['U8', 'U10', 'U12', 'U14', 'U16', 'U18'];
  teams.forEach(team => { seed.players.push({ id: `${team.toLowerCase()}-1`, team, name: `${team} Player One`, number: '', position: 'Forward', bio: 'Player information placeholder.', image: PHOTO_PLACEHOLDER }); seed.players.push({ id: `${team.toLowerCase()}-2`, team, name: `${team} Player Two`, number: '', position: 'Defense', bio: 'Player information placeholder.', image: PHOTO_PLACEHOLDER }); });

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function readData() { try { const stored = JSON.parse(localStorage.getItem(STORAGE) || '{}'); return Object.fromEntries(Object.keys(seed).map(key => [key, Array.isArray(stored[key]) ? stored[key] : clone(seed[key])])); } catch { return clone(seed); } }
  let data = readData();
  data.coaches.forEach(coach => { if (!coach.image || coach.name === 'Coach Name') coach.image = PHOTO_PLACEHOLDER; });
  data.players.forEach(player => { if (!player.image || /^U\d+ Player/.test(player.name || '')) player.image = PHOTO_PLACEHOLDER; });
  persist();
  function persist() { localStorage.setItem(STORAGE, JSON.stringify(data)); }
  function uid(prefix) { return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`; }
  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char])); }
  function notify(target, message, good = true) { if (target) { target.textContent = message; target.className = good ? 'notice' : 'notice error'; } }
  function csvEscape(value) { const text = String(value ?? ''); return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text; }
  function toCSV(rows) { if (!rows.length) return ''; const headers = [...new Set(rows.flatMap(row => Object.keys(row)))]; return [headers.join(','), ...rows.map(row => headers.map(header => csvEscape(row[header])).join(','))].join('\n'); }
  function parseCSV(text) { const rows = []; let row = [], cell = '', quoted = false; for (let i = 0; i < text.length; i++) { const char = text[i], next = text[i + 1]; if (char === '"' && quoted && next === '"') { cell += '"'; i++; } else if (char === '"') quoted = !quoted; else if (char === ',' && !quoted) { row.push(cell); cell = ''; } else if ((char === '\n' || char === '\r') && !quoted) { if (char === '\r' && next === '\n') i++; row.push(cell); if (row.some(Boolean)) rows.push(row); row = []; cell = ''; } else cell += char; } if (cell || row.length) { row.push(cell); rows.push(row); } const headers = rows.shift()?.map(header => header.trim()) || []; return rows.map(values => Object.fromEntries(headers.map((header, index) => [header, values[index] || '']))); }
  function download(filename, text) { const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); link.download = filename; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 500); }
  function importCSV(file, key) { const reader = new FileReader(); reader.onload = () => { data[key] = parseCSV(reader.result); persist(); renderAll(); notify(document.querySelector('#data-status'), `${data[key].length} ${key} records imported.`); }; reader.readAsText(file); }

  function injectBrandAndNav() {
    document.querySelectorAll('.brand').forEach(brand => { brand.innerHTML = '<img src="assets/DIA_Logo.png" alt="Daytona Ice Arena logo">'; });
    const nav = document.querySelector('.main-nav'); if (!nav) return;
    nav.innerHTML = `<a href="index.html">Home</a><div class="nav-drop"><a href="hockey.html">Hockey</a><div class="drop-menu"><a href="youth-hockey.html">Youth Hockey</a><a href="learn-to-play.html">Learn to Play Hockey</a>${teams.map(team => `<a href="roster-${team.toLowerCase()}.html">${team} Roster</a>`).join('')}<a href="adult-hockey.html">Adult Hockey</a><a href="hockey.html#swamp-rabbits">Swamp Rabbits Youth Hockey</a><a href="https://daytonaice.leagueapps.com/leagues" target="_blank" rel="noopener">Registration</a></div></div><div class="nav-drop"><a href="figure-skating.html">Figure Skating</a><div class="drop-menu"><a href="figure-skating.html#learn-to-skate">Learn to Skate</a><a href="freestyle-booking.html">Freestyle Ice</a><a href="coaches.html">Coaches Roster</a><a href="dbfsc.html">Daytona Beach FSC</a><a href="figure-skating.html#christmas-show">Christmas Show</a></div></div><div class="nav-drop"><a href="camps.html">Summer Camps</a><div class="drop-menu"><a href="eric-perrin.html">Eric Perrin High Performance</a><a href="superstars.html">Superstars Camp</a></div></div><a href="parties.html">Parties / Groups</a><a href="calendar.html">Calendar</a><a href="contact.html">Contact</a>`;
    const toggle = document.querySelector('.menu-toggle'); if (toggle) toggle.addEventListener('click', () => nav.classList.toggle('open'));
  }
  function injectStyles() { const style = document.createElement('style'); style.textContent = `.announcement{overflow:hidden!important;justify-content:flex-start!important}.announcement .ticker-track{display:inline-flex;align-items:center;gap:3rem;min-width:max-content;white-space:nowrap;animation:announcementScroll 42s linear infinite}.announcement .ticker-track b{color:#ffc800}@keyframes announcementScroll{from{transform:translateX(100vw)}to{transform:translateX(-100%)}}h1,h2,h3,.section-head,.page-title h1,.feature-overlay h1,.news-panel h2,.visit-section h2,.program-card h2,.feature-strip h2,.site-footer h3{font-family:'Barlow Condensed',Impact,sans-serif!important;font-weight:700;letter-spacing:.025em}.nav-drop>a,.main-nav>a{font-family:'Barlow Condensed',Impact,sans-serif!important;font-size:1.08rem!important;letter-spacing:.04em;text-transform:uppercase}.data-toolbar{display:flex;gap:.75rem;flex-wrap:wrap;align-items:center;margin:1rem 0}.data-toolbar select,.data-toolbar input{padding:.7rem;border:2px solid #a8bfce}.editor-modal{display:none;position:fixed;inset:0;z-index:50;background:rgba(0,20,50,.72);place-items:center;padding:1rem}.editor-modal.open{display:grid}.editor-modal .form-card{width:min(720px,100%);max-height:92vh;overflow:auto}.compact-roster{display:grid;grid-template-columns:1fr;gap:1rem}.compact-roster .roster,.compact-roster .coach{display:flex;align-items:center;gap:1.25rem;min-height:125px}.compact-roster img{width:96px!important;height:96px!important;object-fit:contain!important;flex:0 0 96px;background:#eaf3f8}.compact-roster h2,.compact-roster h3{margin:.1rem 0;color:#07589b}.compact-roster p{margin:.25rem 0}.feature-actions{display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem}@media(max-width:650px){.compact-roster .roster,.compact-roster .coach{align-items:flex-start}.compact-roster img{width:76px!important;height:76px!important;flex-basis:76px}}`; document.head.appendChild(style); }
  function announcement() { const ticker = document.querySelector('.announcement'); if (!ticker || ticker.dataset.ready) return; ticker.dataset.ready = 'true'; const messages = ['IMPORTANT UPDATES', 'A New Skate of Mind', 'Public skating is available throughout the week', 'Learn to Skate and Learn to Play registration', 'Summer camp registration is available on LeagueApps']; ticker.innerHTML = `<span class="ticker-track">${messages.concat(messages).map(message => `<span>${message}</span>`).join('<b>•</b>')}</span>`; }

  function renderFreestyleCalendar(sessions) {
    const calendar = document.querySelector('[data-freestyle-calendar]');
    if (!calendar) return;
    const weekdayOrder = {
      Monday: 1,
      Tuesday: 2,
      Wednesday: 3,
      Thursday: 4,
      Friday: 5,
      Saturday: 6,
      Sunday: 7
    };
    const available = sessions
      .filter(session => session.date && session.time && (session.status || '').toLowerCase() !== 'closed')
      .sort((a, b) => (weekdayOrder[a.date] || 99) - (weekdayOrder[b.date] || 99) || a.time.localeCompare(b.time));
    if (!available.length) {
      calendar.innerHTML = '<p class="notice">No freestyle sessions are currently available.</p>';
      return;
    }
    const grouped = available.reduce((groups, session) => {
      (groups[session.date] ||= []).push(session);
      return groups;
    }, {});
    calendar.innerHTML = Object.entries(grouped).map(([date, daySessions]) => {
      const dateLabel = weekdayOrder[date]
        ? date
        : new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        });
      const buttons = daySessions.map(session => {
        const label = `${dateLabel} — ${session.time}`;
        const detail = session.details ? `<small>${esc(session.details)}</small>` : '';
        const capacity = session.capacity ? `<small>Capacity: ${esc(session.capacity)}</small>` : '';
        return `<button type="button" data-freestyle-session="${esc(label)}">${esc(session.time)}${detail}${capacity}</button>`;
      }).join('');
      return `<div class="calendar-day"><div class="day-label">${esc(dateLabel)}</div>${buttons}</div>`;
    }).join('');
  }

  function loadFreestyleSessions() {
    const calendar = document.querySelector('[data-freestyle-calendar]');
    if (!calendar) return;
    fetch('data/freestyle-sessions.csv')
      .then(response => {
        if (!response.ok) throw new Error('Freestyle sessions file could not be loaded.');
        return response.text();
      })
      .then(text => renderFreestyleCalendar(parseCSV(text)))
      .catch(() => {
        calendar.innerHTML = '<p class="notice error">Freestyle sessions could not be loaded. Run the site through VS Code Live Server or another web server.</p>';
      });
  }

  function addQuestionBox() {
    if (document.querySelector('.question-box') || !document.querySelector('.site-footer') || /admin-/.test(location.pathname)) return;
    const path = location.pathname.toLowerCase(); const department = path.includes('hockey') || path.includes('roster-') ? 'Hockey Department' : path.includes('figure') || path.includes('dbfsc') || path.includes('coach') || path.includes('freestyle') ? 'Figure Skating Department' : path.includes('camp') || path.includes('superstars') || path.includes('eric-perrin') ? 'Camps Department' : path.includes('part') ? 'Parties and Groups Department' : 'General Information';
    const box = document.createElement('section'); box.className = 'question-box'; box.innerHTML = `<p class="eyebrow">NEED HELP?</p><h2>Have a question?</h2><p>Your message will be saved for the responsible team.</p><form><div class="question-fields"><input name="name" placeholder="Your name" required><input name="email" type="email" placeholder="Your email" required><select name="topic"><option>General question</option><option>Registration</option><option>Schedule or availability</option><option>Coaching or roster information</option></select><textarea name="message" placeholder="How can we help?" required></textarea><button class="button blue" type="submit">Save question</button><span class="question-message"></span></div></form>`; document.querySelector('.site-footer').before(box);
  }
  function map() { document.querySelectorAll('.map-card').forEach(card => { card.innerHTML = '<iframe title="Daytona Ice Arena map" src="https://www.google.com/maps?q=2400+S+Ridgewood+Ave+%2363d,+South+Daytona,+FL+32119&output=embed" loading="lazy"></iframe><span class="map-label">2400 S Ridgewood Ave #63d<br>South Daytona, FL 32119</span>'; }); }

  function handleForms() {
    document.querySelectorAll('[data-booking-form]').forEach(form => form.addEventListener('submit', event => { event.preventDefault(); const record = Object.fromEntries(new FormData(form).entries()); record.id = uid('request'); record.createdAt = new Date().toISOString(); record.source = location.pathname; data.requests.push(record); persist(); notify(form.querySelector('.form-message'), 'Saved locally. This request can be exported or connected to Google Apps Script.', true); form.reset(); }));
    document.querySelectorAll('.question-box form').forEach(form => form.addEventListener('submit', event => { event.preventDefault(); const record = Object.fromEntries(new FormData(form).entries()); record.id = uid('question'); record.createdAt = new Date().toISOString(); record.page = location.pathname; data.inquiries.push(record); persist(); notify(form.querySelector('.question-message'), 'Question saved locally and ready for CSV export.', true); form.reset(); }));
  }

  let calendarDate = new Date();
  let calendarView = 'month';

  function calendarDateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  function calendarEventsFor(date) {
    const key = calendarDateKey(date);
    return data.events.filter(event => event.date === key);
  }

  function calendarEventMarkup(events) {
    return events.map(event => `<button type="button" class="event" data-calendar-event="${esc(event.id)}"><b>${esc(event.title)}</b><br>${esc(event.time)}</button>`).join('');
  }

  function renderCalendar() {
    const calendar = document.querySelector('.calendar-grid');
    if (!calendar) return;
    const title = document.querySelector('[data-calendar-title]');
    const viewSelect = document.querySelector('[data-calendar-view]');
    const list = document.querySelector('[data-calendar-list]');
    const monthLabel = calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (title) title.textContent = calendarView === 'month' ? monthLabel : `Week of ${calendarDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    if (viewSelect) viewSelect.value = calendarView;
    calendar.innerHTML = '';
    const visibleEvents = [];
    if (calendarView === 'week') {
      const start = new Date(calendarDate);
      start.setDate(start.getDate() - start.getDay());
      for (let offset = 0; offset < 7; offset++) {
        const day = new Date(start);
        day.setDate(start.getDate() + offset);
        const events = calendarEventsFor(day);
        visibleEvents.push(...events);
        calendar.insertAdjacentHTML('beforeend', `<div class="calendar-day"><div class="day-name">${day.toLocaleDateString('en-US', { weekday: 'short' })}<br>${day.getDate()}</div>${calendarEventMarkup(events) || '<p class="calendar-empty">No events</p>'}</div>`);
      }
    } else {
      const year = calendarDate.getFullYear();
      const month = calendarDate.getMonth();
      const first = new Date(year, month, 1).getDay();
      const days = new Date(year, month + 1, 0).getDate();
      ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(day => calendar.insertAdjacentHTML('beforeend', `<div class="day-name">${day}</div>`));
      for (let i = 0; i < first; i++) calendar.insertAdjacentHTML('beforeend', '<div class="calendar-empty"></div>');
      for (let dayNumber = 1; dayNumber <= days; dayNumber++) {
        const day = new Date(year, month, dayNumber);
        const events = calendarEventsFor(day);
        visibleEvents.push(...events);
        calendar.insertAdjacentHTML('beforeend', `<div class="calendar-day"><strong>${dayNumber}</strong>${calendarEventMarkup(events) || '<p class="calendar-empty">No events</p>'}</div>`);
      }
    }
    if (list) list.innerHTML = visibleEvents.length ? visibleEvents.map(event => `<article class="notice"><b>${esc(event.title)}</b><br>${esc(event.date)} at ${esc(event.time)}<br>${esc(event.details || '')}</article>`).join('') : '<p class="notice">No scheduled events in this view.</p>';
  }

  function setupCalendarControls() {
    if (!document.querySelector('.calendar-grid')) return;
    document.querySelector('[data-calendar-prev]')?.addEventListener('click', () => { calendarDate.setMonth(calendarDate.getMonth() - 1); renderCalendar(); });
    document.querySelector('[data-calendar-next]')?.addEventListener('click', () => { calendarDate.setMonth(calendarDate.getMonth() + 1); renderCalendar(); });
    document.querySelector('[data-calendar-today]')?.addEventListener('click', () => { calendarDate = new Date(); renderCalendar(); });
    document.querySelector('[data-calendar-view]')?.addEventListener('change', event => { calendarView = event.target.value; renderCalendar(); });
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-calendar-event]');
      if (!button) return;
      const selected = data.events.find(item => item.id === button.dataset.calendarEvent);
      if (selected) alert(`${selected.title}\n${selected.date} at ${selected.time}\n${selected.details || ''}`);
    });
  }
  function renderRosterPages() { const grid = document.querySelector('.player-grid'); const match = location.pathname.match(/roster-(u8|u10|u12|u14|u16|u18)/i); if (!grid || !match) return; const team = match[1].toUpperCase(); const players = data.players.filter(player => String(player.team).toUpperCase() === team); grid.classList.add('compact-roster'); grid.innerHTML = players.map(player => `<article class="roster"><img src="${esc(player.image || PHOTO_PLACEHOLDER)}" alt="${esc(player.name)}"><div><h2>${esc(player.name || 'Player placeholder')}</h2><p><b>Number:</b> ${esc(player.number || 'TBD')} &nbsp; <b>Position:</b> ${esc(player.position || 'TBD')}</p><p>${esc(player.bio || 'Player bio placeholder.')}</p></div></article>`).join(''); }
  function renderCoaches() { if (!location.pathname.endsWith('coaches.html')) return; const grid = document.querySelector('.coach-grid'); if (!grid) return; grid.classList.add('compact-roster'); grid.innerHTML = data.coaches.map(coach => `<article class="coach"><img src="${esc(coach.image || PHOTO_PLACEHOLDER)}" alt="${esc(coach.name)}"><div><h2>${esc(coach.name)}</h2><p><b>Email:</b> ${esc(coach.email)}<br><b>Specialties:</b> ${esc(coach.specialties)}</p><p>${esc(coach.bio)}</p></div></article>`).join(''); }

  function programTools() {
    const path = location.pathname.toLowerCase();
    if (path.endsWith('dbfsc.html')) { const heading = [...document.querySelectorAll('.section-head')].find(item => /coach/i.test(item.textContent)); const grid = heading?.nextElementSibling?.classList.contains('roster-grid') ? heading.nextElementSibling : null; if (heading) heading.remove(); if (grid) grid.remove(); const main = document.querySelector('main'); if (main && !document.querySelector('#dbfsc-coach-link')) { const link = document.createElement('section'); link.id = 'dbfsc-coach-link'; link.className = 'info-card'; link.innerHTML = '<p class="eyebrow">COACHING DIRECTORY</p><h2>Figure Skating Coaches</h2><p>Find coach photos, contact information, specialties, and bios on the dedicated roster page.</p><a class="button blue" href="coaches.html">Open Coaches Roster</a>'; main.appendChild(link); } }
    if (path.endsWith('figure-skating.html')) { const heading = document.querySelector('#coaches'), grid = document.querySelector('#coaches + .coach-grid'); if (heading) heading.remove(); if (grid) grid.remove(); const target = document.querySelector('#freestyle'); if (target && !document.querySelector('#coach-roster-link')) { const link = document.createElement('section'); link.id = 'coach-roster-link'; link.className = 'info-card'; link.innerHTML = '<p class="eyebrow">MEET THE TEAM</p><h2>Figure Skating Coaches</h2><p>View coach profiles, contact information, specialties, and bios on the dedicated coaches roster page.</p><a class="button blue" href="coaches.html">Open Coaches Roster</a>'; target.before(link); } }
    if (path.endsWith('hockey.html') && !document.querySelector('#swamp-rabbits')) { const title = document.querySelector('.page-title'); if (title) { const section = document.createElement('section'); section.id = 'swamp-rabbits'; section.className = 'info-card'; section.innerHTML = '<img src="assets/SR1.png" alt="Swamp Rabbits youth hockey" style="width:100%;height:260px;object-fit:contain;background:#eaf3f8"><p class="eyebrow">YOUTH HOCKEY</p><h2>Swamp Rabbits</h2><p>Explore youth hockey teams, practices, clinics, and travel hockey opportunities.</p><div class="feature-actions"><a class="button blue" href="https://daytonaice.leagueapps.com/leagues" target="_blank" rel="noopener">LeagueApps registration</a><a class="button blue" href="calendar.html">View schedule</a></div><h3>Request youth hockey information</h3><form class="form-card" data-booking-form><div class="form-grid"><div class="form-field"><label>Parent or guardian</label><input name="parent" required></div><div class="form-field"><label>Email</label><input name="email" type="email" required></div><div class="form-field"><label>Player age group</label><select name="team"><option>U8</option><option>U10</option><option>U12</option><option>U14</option><option>U16</option><option>U18</option></select></div><div class="form-field"><label>Experience</label><input name="experience" placeholder="New player, house, travel, etc."></div><div class="form-field full"><label>Question</label><textarea name="message"></textarea></div></div><button class="button blue" type="submit">Save information request</button><p class="form-message"></p></form>'; title.after(section); } }
    if (path.endsWith('adult-hockey.html') && !document.querySelector('#adult-hockey-tools')) { const main = document.querySelector('main'); if (main) { const section = document.createElement('section'); section.id = 'adult-hockey-tools'; section.className = 'info-card'; const sessions = data.events.filter(event => /adult hockey/i.test(event.area)).map(event => '<article class="notice"><b>' + esc(event.title) + '</b><br>' + esc(event.date) + ' at ' + esc(event.time) + '<br>' + esc(event.details) + '</article>').join('') || '<p>No adult sessions have been added yet.</p>'; section.innerHTML = `<h2>Adult hockey interest form</h2><p>Save your interest locally while league dates and divisions are being finalized.</p><form class="form-card" data-booking-form><div class="form-grid"><div class="form-field"><label>Name</label><input name="name" required></div><div class="form-field"><label>Email</label><input name="email" type="email" required></div><div class="form-field"><label>Preferred option</label><select name="program"><option>Adult league</option><option>Open hockey</option><option>Pickup hockey</option><option>Learn to play hockey</option></select></div><div class="form-field"><label>Skill level</label><select name="level"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div><div class="form-field full"><label>Notes</label><textarea name="notes"></textarea></div></div><button class="button blue" type="submit">Save interest</button><p class="form-message"></p></form><h2>Upcoming adult sessions</h2><div class="content-grid">${sessions}</div>`; main.appendChild(section); } }
  }

  function adminToolbar() { if (!document.querySelector('[data-admin-page]')) return; const area = document.querySelector('#data-tools'); if (!area) return; area.innerHTML = `<div class="data-toolbar"><select id="data-key"><option value="events">Events</option><option value="registrations">Registrations</option><option value="requests">Requests</option><option value="inquiries">Questions</option><option value="players">Players</option><option value="coaches">Coaches</option></select><button class="button blue" id="export-data">Export CSV</button><label class="button blue" for="import-data">Import CSV</label><input id="import-data" type="file" accept=".csv" hidden><span id="data-status"></span></div>`; document.querySelector('#export-data').addEventListener('click', () => { const key = document.querySelector('#data-key').value; download(`daytona-${key}.csv`, toCSV(data[key])); notify(document.querySelector('#data-status'), `${data[key].length} ${key} records exported.`); }); document.querySelector('#import-data').addEventListener('change', event => { const key = document.querySelector('#data-key').value; if (event.target.files[0]) importCSV(event.target.files[0], key); }); }
  function renderAdmin() { if (!document.querySelector('[data-admin-page]')) return; const eventList = document.querySelector('#event-list'); if (eventList) eventList.innerHTML = data.events.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).map(event => `<tr><td>${esc(event.date)}</td><td>${esc(event.time)}</td><td>${esc(event.title)}</td><td>${esc(event.area)}</td><td><span class="pill">${esc(event.status)}</span></td><td><button class="button blue small-action" data-edit-event="${esc(event.id)}">Edit</button> <button class="button yellow small-action" data-delete-event="${esc(event.id)}">Delete</button></td></tr>`).join('') || '<tr><td colspan="6">No events saved yet.</td></tr>'; const stats = { bookings: document.querySelector('#stat-bookings'), sessions: document.querySelector('#stat-sessions'), programs: document.querySelector('#stat-programs') }; if (stats.bookings) stats.bookings.textContent = data.requests.length + data.registrations.length; if (stats.sessions) stats.sessions.textContent = data.events.length; if (stats.programs) stats.programs.textContent = new Set(data.events.map(event => event.area)).size; const bookingList = document.querySelector('#booking-list'); if (bookingList) bookingList.innerHTML = [...data.requests, ...data.registrations].slice(-20).reverse().map(item => `<tr><td>${esc(item.name || item.parent || 'Guest')}</td><td>${esc(item.program || item.session || item.source || 'Request')}</td><td>${esc(item.email || '')}</td><td>${esc(item.createdAt || '')}</td></tr>`).join('') || '<tr><td colspan="4">No saved requests yet.</td></tr>'; document.querySelectorAll('[data-edit-event]').forEach(button => button.addEventListener('click', () => openEventEditor(data.events.find(event => event.id === button.dataset.editEvent)))); document.querySelectorAll('[data-delete-event]').forEach(button => button.addEventListener('click', () => { data.events = data.events.filter(event => event.id !== button.dataset.deleteEvent); persist(); renderAdmin(); renderCalendar(); })); }
  function openEventEditor(event = {}) { let modal = document.querySelector('#event-editor'); if (!modal) { modal = document.createElement('div'); modal.id = 'event-editor'; modal.className = 'editor-modal'; modal.innerHTML = `<form class="form-card"><button type="button" class="booking-close" data-close-editor>×</button><h2>Event editor</h2><div class="form-grid"><input name="id" type="hidden"><div class="form-field"><label>Date</label><input name="date" type="date" required></div><div class="form-field"><label>Time</label><input name="time" placeholder="6:00 PM" required></div><div class="form-field"><label>Event title</label><input name="title" required></div><div class="form-field"><label>Area</label><select name="area"><option>Figure skating</option><option>Hockey</option><option>Swamp Rabbits</option><option>Adult hockey</option><option>Public skate</option><option>Parties</option><option>Other</option></select></div><div class="form-field"><label>Status</label><select name="status"><option>Published</option><option>Draft</option><option>Confirmed</option><option>Cancelled</option></select></div><div class="form-field"><label>Capacity</label><input name="capacity" type="number" min="0"></div><div class="form-field full"><label>Details</label><textarea name="details"></textarea></div></div><button class="button blue" type="submit">Save event</button><p class="form-message"></p></form>`; document.body.appendChild(modal); modal.querySelector('[data-close-editor]').addEventListener('click', () => modal.classList.remove('open')); modal.querySelector('form').addEventListener('submit', eventSubmit); } const form = modal.querySelector('form'); Object.entries(event).forEach(([key, value]) => { if (form.elements[key]) form.elements[key].value = value; }); form.elements.id.value = event.id || ''; modal.classList.add('open'); }
  function eventSubmit(event) { event.preventDefault(); const form = event.target; const record = Object.fromEntries(new FormData(form).entries()); if (!record.id) record.id = uid('evt'); const index = data.events.findIndex(item => item.id === record.id); if (index >= 0) data.events[index] = record; else data.events.push(record); persist(); form.closest('.editor-modal').classList.remove('open'); renderAdmin(); renderCalendar(); }

  function renderAll() { renderCalendar(); renderRosterPages(); renderCoaches(); renderAdmin(); }
  function init() {
    injectStyles(); injectBrandAndNav(); announcement(); map(); addQuestionBox(); programTools(); adminToolbar(); renderAll(); setupCalendarControls(); loadFreestyleSessions(); handleForms();
    document.querySelectorAll('[data-add-event]').forEach(button => button.addEventListener('click', () => openEventEditor()));
    document.querySelectorAll('[data-logout]').forEach(button => button.addEventListener('click', () => { sessionStorage.removeItem('diaAdmin'); location.href = 'admin-login.html'; }));
    const login = document.querySelector('#admin-login');
    if (login) login.addEventListener('submit', async event => { event.preventDefault(); const email = login.elements.email.value.trim().toLowerCase(), password = login.elements.password.value, status = document.querySelector('#login-status'); try { const csv = await fetch('data/accounts.csv').then(response => response.text()); const valid = parseCSV(csv).some(row => email === String(row.email || '').toLowerCase() && password === String(row.password || '')); if (valid) { sessionStorage.setItem('diaAdmin', email); location.href = 'admin-dashboard.html'; } else notify(status, 'The email or password was not recognized.', false); } catch { notify(status, 'Run this project with VS Code Live Server so the CSV can load.', false); } });
    const guard = document.querySelector('[data-admin-page]'); if (guard && !sessionStorage.getItem('diaAdmin')) location.href = 'admin-login.html';
  }
  window.DIA = { getData: () => clone(data), save: persist, exportCSV: key => download(`daytona-${key}.csv`, toCSV(data[key])), importCSV };
  document.addEventListener('click', event => { const session = event.target.closest('[data-freestyle-session]'); if (session) { const modal = document.querySelector('#freestyle-modal'); if (modal) { modal.querySelector('[name="session"]').value = session.dataset.freestyleSession; modal.classList.add('open'); } } if (event.target.closest('[data-close-modal]')) document.querySelector('#freestyle-modal')?.classList.remove('open'); });
  document.addEventListener('submit', event => { const form = event.target; if (!form.closest('#freestyle-modal')) return; event.preventDefault(); const record = Object.fromEntries(new FormData(form).entries()); record.id = uid('registration'); record.createdAt = new Date().toISOString(); record.source = 'freestyle-booking.html'; data.registrations.push(record); persist(); const modal = form.closest('#freestyle-modal'); modal.classList.remove('open'); const confirmation = document.querySelector('#booking-confirmation'); notify(confirmation, 'Freestyle registration saved locally. Export registrations from the admin dashboard or connect Google Apps Script.', true); form.reset(); });
  document.addEventListener('DOMContentLoaded', init);
})();
