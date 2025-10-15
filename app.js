// ===== Firebase Auth =====
const auth = firebase.auth();

// ===== בדיקת התחברות ועדכון ברכה =====
auth.onAuthStateChanged((user) => {
  if (!user) {
    // אם אנחנו לא בדף login – להפנות אליו
    if (!/login\.html$/i.test(location.pathname)) {
      window.location.href = "login.html";
    }
    return;
  }
  // יש משתמש: לעדכן ברכה משם שמור/מתצוגה/אימייל
  const saved = localStorage.getItem('displayName') || user.displayName || user.email || "";
  const elHi = document.getElementById('greeting');
  if (elHi && saved) elHi.textContent = `שלום ${saved}`;
});

// ===== זמן ותאריך =====
function updateDateTime(){
  const elDate = document.getElementById('datetime');
  if (!elDate) return;
  const now = new Date();
  const dateStr = now.toLocaleDateString('he-IL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  const timeStr = now.toLocaleTimeString('he-IL', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  });
  elDate.textContent = `${timeStr} | ${dateStr}`;
}
updateDateTime();
setInterval(updateDateTime, 1000);

// ===== פתיחה/סגירה של הסרגל במובייל =====
const btn = document.getElementById('toggleSidebar');
const sidebar = document.querySelector('.sidebar');
btn?.addEventListener('click', () => {
  sidebar.classList.toggle('open');
});

// ===== כלי עזר: לקבל שם "נקי" מהפריט =====
function getLinkName(link){
  const explicit = link.dataset?.label;
  if (explicit) return explicit.trim();
  const firstNodeText = link.childNodes[0]?.nodeValue;
  if (firstNodeText && firstNodeText.trim()) return firstNodeText.trim();
  return link.textContent.trim().replace(/\s+/g, ' ');
}

// ===== ניווט תוכן לפי לחיצה (ללא "יציאה" וללא disabled) =====
function wireNavToContent() {
  const links = document.querySelectorAll('.sidebar .nav__item:not(.disabled)');
  const titleEl = document.getElementById('contentTitle');
  const textEl  = document.getElementById('contentText');

  links.forEach(link => {
    link.addEventListener('click', (ev) => {
      ev.preventDefault();

      const name = getLinkName(link);
      if (name === 'יציאה') {
        // יציאה מטופלת בנפרד – לא לעדכן תוכן/active כאן
        return;
      }

      // הדגשת פריט פעיל
      document.querySelectorAll('.nav__item.active')
        .forEach(el => el.classList.remove('active'));
      link.classList.add('active');

      // לעדכן hash בלי למלא את היסטוריית הדפדפן
      history.replaceState(null, "", `#${encodeURIComponent(name)}`);

      // עדכון התוכן
      const msg = `נלחץ כפתור ${name}`;
      if (titleEl) titleEl.textContent = msg;
      if (textEl)  textEl.textContent  = msg;

      // כותרת העמוד
      document.title = `לוח ניהול - ${name}`;

      // מובייל: לסגור סרגל
      if (sidebar?.classList.contains('open')) {
        sidebar.classList.remove('open');
      }
    });
  });
}

// ===== התחלה לפי ה-Hash (אם יש), אחרת לבחור את הראשון (לא "יציאה") =====
function setDefaultActive(){
  const first = Array.from(document.querySelectorAll('.sidebar .nav__item:not(.disabled)'))
    .find(a => getLinkName(a) !== 'יציאה');
  if (first) first.click();
}

function initFromHash(){
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) { setDefaultActive(); return; }

  const wanted = decodeURIComponent(raw);
  const candidates = Array.from(document.querySelectorAll('.sidebar .nav__item'));
  const match = candidates.find(a => getLinkName(a) === wanted);

  if (match && !match.classList.contains('disabled') && getLinkName(match) !== 'יציאה') {
    match.click();
  } else {
    setDefaultActive();
  }
}

// ===== כפתור מושבת: טולטיפ בלבד =====
document.querySelector('.sidebar')?.addEventListener('click', (e) => {
  const disabled = e.target.closest('.nav__item.disabled');
  if (!disabled) return;
  e.preventDefault();
  disabled.classList.add('show-tip');
  setTimeout(() => disabled.classList.remove('show-tip'), 1200);
});

// ===== יציאה מהמערכת =====
document.querySelector('.sidebar')?.addEventListener('click', async (e) => {
  const link = e.target.closest('.nav__item');
  if (!link) return;
  const name = getLinkName(link);
  if (name !== 'יציאה') return;

  e.preventDefault();
  try {
    await auth.signOut();
  } catch (err) {
    console.error('Sign out error:', err);
  } finally {
    localStorage.removeItem('displayName');
    // לנקות hash
    history.replaceState(null, "", location.pathname);
    // לסגור סרגל אם פתוח במובייל
    if (sidebar?.classList.contains('open')) sidebar.classList.remove('open');
    // מעבר ל-login
    window.location.href = "login.html";
  }
});

// ===== הרצה =====
wireNavToContent();
initFromHash();
