// Local-only prototype accounts. There is no backend: everything here lives in this
// browser's localStorage in plain text. It's enough to demo a real sign-up/sign-in flow
// end to end, but it is NOT secure and NOT a real multi-device account system — a real
// deployment needs a server, hashed passwords, and a database.
const Auth = (() => {
  function safeGet(key) { try { return localStorage.getItem(key); } catch { return null; } }
  function safeSet(key, val) { try { localStorage.setItem(key, val); } catch {} }

  function users() {
    try { return JSON.parse(safeGet('bridgemun-users') || '{}'); } catch { return {}; }
  }
  function saveUsers(u) { safeSet('bridgemun-users', JSON.stringify(u)); }

  function signUp(name, email, password) {
    const key = email.trim().toLowerCase();
    if (!key || !password) return { ok: false, error: 'Enter an email and password.' };
    const u = users();
    if (u[key]) return { ok: false, error: 'An account with that email already exists.' };
    u[key] = { name: name.trim() || key, password };
    saveUsers(u);
    safeSet('bridgemun-session', key);
    return { ok: true };
  }

  function signIn(email, password) {
    const key = email.trim().toLowerCase();
    const u = users();
    if (!u[key] || u[key].password !== password) {
      return { ok: false, error: 'Incorrect email or password.' };
    }
    safeSet('bridgemun-session', key);
    return { ok: true };
  }

  function signOut() { safeSet('bridgemun-session', ''); }

  function currentUser() {
    const key = safeGet('bridgemun-session');
    if (!key) return null;
    const u = users()[key];
    return u ? { email: key, name: u.name } : null;
  }

  return { signUp, signIn, signOut, currentUser };
})();
