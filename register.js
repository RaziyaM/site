const auth     = firebase.auth();
const form     = document.getElementById('regForm');
const fullName = document.getElementById('fullName');
const email    = document.getElementById('email');
const pass     = document.getElementById('password');
const confirm  = document.getElementById('confirm');
const btn      = document.getElementById('regBtn');
const errEl    = document.getElementById('err');
const okEl     = document.getElementById('ok');

function showErr(m){ errEl.textContent = m || ""; }
function showOk(m){ okEl.textContent  = m || ""; }

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  showErr(""); showOk("");

  if (pass.value.length < 6){
    showErr("הסיסמה חייבת להיות באורך 6 תווים לפחות.");
    return;
  }
  if (pass.value !== confirm.value){
    showErr("הסיסמאות אינן תואמות.");
    return;
  }

  btn.disabled = true; btn.textContent = "יוצרת חשבון...";

  try {
    const cred = await auth.createUserWithEmailAndPassword(email.value.trim(), pass.value);
    // עדכון שם תצוגה אם מולא
    if (fullName.value.trim()){
      await cred.user.updateProfile({ displayName: fullName.value.trim() });
      localStorage.setItem('displayName', fullName.value.trim());
    } else {
      localStorage.setItem('displayName', cred.user.email);
    }
    showOk("נרשמת בהצלחה! מעבירה למערכת...");
    setTimeout(() => (window.location.href = "index.html"), 600);
  } catch (e) {
    const map = {
      "auth/email-already-in-use": "האימייל כבר רשום",
      "auth/weak-password": "סיסמה חלשה (לפחות 6 תווים)",
      "auth/invalid-email": "אימייל לא תקין",
    };
    showErr(map[e.code] || "שגיאה בהרשמה");
  } finally {
    btn.disabled = false; btn.textContent = "יצירת חשבון";
  }
});
