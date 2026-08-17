// --- Clock ---------------------------------------------------------------
// Status-bar time, home date and desktop clock. Self-starts and
// self-schedules at the next minute boundary.

const statusTime = document.getElementById('statusTime');
const homeDate = document.getElementById('homeDate');
const desktopClock = document.getElementById('desktopClock');

function tickClock() {
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  statusTime.textContent = time;
  desktopClock.textContent = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  homeDate.textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
}
// Self-schedule at the next minute boundary — no cumulative drift.
function scheduleClock() {
  const now = new Date();
  const delay = 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50;
  setTimeout(() => { tickClock(); scheduleClock(); }, delay);
}
tickClock();
scheduleClock();
