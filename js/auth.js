(function () {
  const STORAGE_USERS = "hummun_registered_users";
  const STORAGE_SESSION = "hummun_active_session";

  function getAllUsers() {
    const localUsers = JSON.parse(localStorage.getItem(STORAGE_USERS) || "[]");
    return [...(window.PRELOADED_ACCOUNTS || []), ...localUsers];
  }

  window.HummunAuth = {
    getCurrentUser() {
      return JSON.parse(localStorage.getItem(STORAGE_SESSION) || "null");
    },

    isAdmin() {
      const user = this.getCurrentUser();
      return !!(user && user.role === "admin");
    },

    canEditCampaign(campaign) {
      const user = this.getCurrentUser();
      if (!user || !campaign) return false;
      if (user.role === "admin") return true;
      if (user.dmId && user.dmId === campaign.dmId) return true;
      return Array.isArray(campaign.authorizedEditors) &&
        campaign.authorizedEditors.map(e => e.toLowerCase()).includes(user.email.toLowerCase());
    },

    login(identifier, password) {
      const idLower = identifier.trim().toLowerCase();
      const users = getAllUsers();
      const found = users.find(
        u => (u.email.toLowerCase() === idLower || u.username.toLowerCase() === idLower) && u.passwordHash === password
      );
      if (!found) return { ok: false, msg: "Credenciales incorrectas." };

      const sessionData = {
        username: found.username,
        email: found.email,
        displayName: found.displayName || found.username,
        role: found.role,
        dmId: found.dmId || null
      };
      localStorage.setItem(STORAGE_SESSION, JSON.stringify(sessionData));
      return { ok: true, user: sessionData };
    },

    register(username, email, password) {
      const users = getAllUsers();
      if (users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
        return { ok: false, msg: "Ese correo ya está registrado." };
      }
      const newUser = {
        username: username.trim(),
        email: email.trim().toLowerCase(),
        passwordHash: password,
        role: "user",
        displayName: username.trim()
      };
      const localUsers = JSON.parse(localStorage.getItem(STORAGE_USERS) || "[]");
      localUsers.push(newUser);
      localStorage.setItem(STORAGE_USERS, JSON.stringify(localUsers));

      localStorage.setItem(STORAGE_SESSION, JSON.stringify({
        username: newUser.username,
        email: newUser.email,
        displayName: newUser.displayName,
        role: "user"
      }));
      return { ok: true };
    },

    logout() {
      localStorage.removeItem(STORAGE_SESSION);
      location.reload();
    }
  };
})();