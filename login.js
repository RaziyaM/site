// Firebase Auth
const auth = firebase.auth();

// אלמנטים
const form   = document.getElementById('loginForm');
const email  = document.getElementById('email');
const pass   = document.getElementById('password');
const btnIn  = document.getElementById('loginBtn');
const errEl  = document.getElementById('err');
const okEl   = document.getElementById('ok');

// מודאל איפוס
const backdrop  = document.getElementById('resetBackdrop');
const forgot    = document.getElementById('forgotLink');
const resetMail = document.getElementById('resetEmail');
const resetErr  = document.getElementById('resetErr');
const resetOk   = document.getElementById('resetOk');
const resetSend = document.getElementById('resetSend');
const resetClose= document.getElementById('resetClose');

function showErr(msg){ errEl.textContent = msg || ""; }
function showOk(msg){ okEl.textContent = msg || ""; }

function openReset(){
  resetErr.textContent = ""; resetOk.textContent = "";
  resetMail.value = email.value.trim();      // ממלאים אם כבר כתבת
  backdrop.setAttribute('aria-hidden', 'false');
  resetMail.focus();
}
function closeReset(){
  backdrop.setAttribute('aria-hidden', 'true');
}

// התחברות
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  showErr(""); showOk("");
  btnIn.disabled = true; btnIn.textContent = "מתחברת...";

  try {
    const cred = await auth.signInWithEmailAndPassword(
      email.value.trim(), pass.value
    );
    const name = cred.user.displayName || cred.user.email;
    localStorage.setItem('displayName', name);
    window.location.href = "index.html";
  } catch (e) {
    const map = {
      "auth/invalid-credential": "אימייל או סיסמה שגויים",
      "auth/user-not-found": "המשתמש לא נמצא",
      "auth/wrong-password": "הסיסמה שגויה",
      "auth/too-many-requests": "יותר מדי ניסיונות. נסי מאוחר יותר",
      "auth/network-request-failed": "תקלה ברשת. בדקי חיבור ונסי שוב",
    };
    showErr(map[e.code] || "שגיאה בהתחברות");
  } finally {
    btnIn.disabled = false; btnIn.textContent = "התחברות";
  }
});

// שכחתי סיסמה – פתיחה/סגירה
forgot.addEventListener('click', openReset);
forgot.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') openReset(); });
resetClose.addEventListener('click', closeReset);
backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeReset(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeReset(); });

// שליחת קישור איפוס
resetSend.addEventListener('click', () => {
  resetErr.textContent = ""; resetOk.textContent = "";
  const mail = resetMail.value.trim();
  if (!mail){ resetErr.textContent = "נא למלא אימייל."; return; }
  auth.sendPasswordResetEmail(mail)
    .then(() => { resetOk.textContent = "קישור איפוס נשלח לאימייל."; })
    .catch(e => {
      const map = {
        "auth/user-not-found": "המשתמש לא נמצא",
        "auth/invalid-email": "אימייל לא תקין",
      };
      resetErr.textContent = map[e.code] || "שגיאה בשליחת קישור";
    });
});
