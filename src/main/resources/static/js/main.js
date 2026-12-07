const LMS = (() => {
  const apiBase = '/api/v1';
  const rolePages = {
    SUPER_ADMIN: '/super-admin.html',
    SYSTEM_ADMIN: '/system-admin.html',
    ADMIN: '/library-admin.html',
    LIBRARY_ADMIN: '/library-admin.html',
    LIBRARIAN: '/librarian.html',
    PROCUREMENT_MANAGER: '/procurement-manager.html',
    INVENTORY_MANAGER: '/inventory-manager.html',
    DIGITAL_LIBRARIAN: '/digital-librarian.html',
    AUDITOR: '/auditor.html',
    FACULTY: '/faculty.html',
    MEMBER: '/member.html'
  };
  let refreshPromise = null;

  function token() { return localStorage.getItem('lms.accessToken'); }
  function currentUser() {
    try { return JSON.parse(localStorage.getItem('lms.user') || 'null'); } catch { return null; }
  }
  function setSession(data) {
    localStorage.setItem('lms.accessToken', data.accessToken);
    localStorage.setItem('lms.refreshToken', data.refreshToken);
    localStorage.setItem('lms.user', JSON.stringify(data.user));
    localStorage.setItem('lms.roles', JSON.stringify(data.roles || [data.user?.role].filter(Boolean)));
  }
  function setTokens(data) {
    localStorage.setItem('lms.accessToken', data.accessToken);
    localStorage.setItem('lms.refreshToken', data.refreshToken);
  }
  function roles() {
    try { return JSON.parse(localStorage.getItem('lms.roles') || '[]'); } catch { return []; }
  }
  function primaryRole() {
    const order = Object.keys(rolePages);
    return order.find(role => roles().includes(role) || roles().includes('ROLE_' + role)) || currentUser()?.role || 'MEMBER';
  }
  function routeFor(role = primaryRole()) { return rolePages[role] || '/member.html'; }
  async function logout() {
    const refreshToken = localStorage.getItem('lms.refreshToken');
    try {
      if (refreshToken) {
        await request('/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken }) });
      }
    } catch {
      // The local session should still be cleared if the server token is already expired or unavailable.
    } finally {
      localStorage.clear();
      window.location.href = '/login.html';
    }
  }
  async function refreshSession() {
    if (refreshPromise) return refreshPromise;
    const refreshToken = localStorage.getItem('lms.refreshToken');
    if (!refreshToken) return false;
    refreshPromise = (async () => {
      const response = await fetch(apiBase + '/auth/refresh-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) return false;
      setTokens(body.data ?? body);
      return true;
    })().catch(() => {
      return false;
    }).finally(() => {
      refreshPromise = null;
    });
    return refreshPromise;
  }
  async function request(path, options = {}) {
    return send(path, options, true);
  }
  async function send(path, options = {}, allowRefresh = true) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const publicAuthPath = path.startsWith('/auth/login')
      || path.startsWith('/auth/refresh-token')
      || path.startsWith('/auth/forgot-password')
      || path.startsWith('/auth/verify-password-reset-otp')
      || path.startsWith('/auth/reset-password')
      || path.startsWith('/registration/members');
    if (token() && !publicAuthPath) headers.Authorization = `Bearer ${token()}`;
    const response = await fetch(apiBase + path, { ...options, headers });
    const body = await response.json().catch(() => ({}));
    if (response.status === 401 && allowRefresh && !publicAuthPath && await refreshSession()) {
      return send(path, options, false);
    }
    if (!response.ok) {
      const error = new Error(body.message || body.error || 'Request failed');
      error.status = response.status;
      error.code = body.error;
      error.errors = body.errors || [];
      error.path = body.path;
      throw error;
    }
    return body.data ?? body;
  }
  function note(id, message, type = '') {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = message;
    el.className = `form-note ${type}`;
    el.classList.remove('hidden');
  }
  function setBusy(button, busy, label) {
    if (!button) return;
    if (busy) {
      button.dataset.idleText = button.textContent.trim();
      button.disabled = true;
      button.textContent = label || 'Please wait...';
    } else {
      button.disabled = false;
      if (button.dataset.idleText) button.textContent = button.dataset.idleText;
    }
  }
  function readOtp(scope = document) {
    return [...scope.querySelectorAll('.otp')].map(input => input.value.trim()).join('');
  }
  function wireOtp() {
    document.querySelectorAll('.otp').forEach((input, index, all) => {
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D/g, '').slice(0, 1);
        if (input.value && all[index + 1]) all[index + 1].focus();
      });
      input.addEventListener('keydown', event => {
        if (event.key === 'Backspace' && !input.value && all[index - 1]) all[index - 1].focus();
      });
    });
  }
  return { request, setSession, currentUser, roles, primaryRole, routeFor, logout, note, setBusy, readOtp, wireOtp };
})();

document.addEventListener('DOMContentLoaded', () => {
  LMS.wireOtp();
  document.querySelectorAll('[data-logout]').forEach(btn => btn.addEventListener('click', LMS.logout));

  // Theme toggle
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    const savedTheme = localStorage.getItem('lms.theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('lms.theme', next);
    });
  }

  // Password visibility toggle helper
  function wirePasswordToggle(btnId, inputId) {
    const btn = document.getElementById(btnId);
    const input = document.getElementById(inputId);
    if (btn && input) {
      const inputLabel = input.closest('.field')?.querySelector('label')?.textContent?.trim().toLowerCase() || 'password';
      btn.addEventListener('click', () => {
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        btn.setAttribute('aria-label', `${isPassword ? 'Hide' : 'Show'} ${inputLabel}`);
        btn.setAttribute('aria-pressed', String(isPassword));
        btn.innerHTML = isPassword
          ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
          : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
      });
    }
  }

  wirePasswordToggle('togglePassword', 'password');
  wirePasswordToggle('toggleSignupPassword', 'password');
  wirePasswordToggle('toggleConfirmPassword', 'confirmPassword');
  wirePasswordToggle('toggleResetNewPassword', 'newPassword');
  wirePasswordToggle('toggleResetConfirmPassword', 'confirmNewPassword');

  // Password Policy Live Checklist Validator
  const newPassInput = document.getElementById('newPassword');
  if (newPassInput) {
    newPassInput.addEventListener('input', () => {
      const val = newPassInput.value;
      document.getElementById('policyLen')?.classList.toggle('valid', val.length >= 8);
      document.getElementById('policyLower')?.classList.toggle('valid', /[a-z]/.test(val));
      document.getElementById('policyUpper')?.classList.toggle('valid', /[A-Z]/.test(val));
      document.getElementById('policyNum')?.classList.toggle('valid', /[0-9!@#$%^&*(),.?":{}|<>]/.test(val));
    });
  }

  // Standalone Reset Password Form Handler
  const resetPasswordForm = document.getElementById('resetPasswordForm');
  if (resetPasswordForm) {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get('token') || urlParams.get('resetToken');
    if (tokenFromUrl && resetPasswordForm.resetTokenInput) {
      resetPasswordForm.resetTokenInput.value = tokenFromUrl;
    }

    resetPasswordForm.addEventListener('submit', async event => {
      event.preventDefault();
      const newPassword = resetPasswordForm.newPassword.value;
      const confirmPassword = resetPasswordForm.confirmPassword.value;
      if (newPassword !== confirmPassword) {
        return LMS.note('resetMessage', 'Passwords do not match.', 'bad');
      }
      const resetToken = resetPasswordForm.resetTokenInput?.value.trim();
      if (!resetToken) {
        return LMS.note('resetMessage', 'Please request and verify a password reset OTP first.', 'bad');
      }
      try {
        await LMS.request('/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({ resetToken, newPassword, confirmPassword })
        });
        LMS.note('resetMessage', 'Password reset completed successfully. Redirecting to login...', 'ok');
        setTimeout(() => window.location.href = '/login.html', 1500);
      } catch (error) {
        LMS.note('resetMessage', error.message, 'bad');
      }
    });
  }

  // SSO Buttons
  document.getElementById('googleSso')?.addEventListener('click', () => {
    LMS.note('loginMessage', 'Google Sign-In is configured. Enter your credentials or use local login.', 'ok');
  });
  document.getElementById('appleSso')?.addEventListener('click', () => {
    LMS.note('loginMessage', 'Apple Sign-In is configured. Enter your credentials or use local login.', 'ok');
  });

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async event => {
      event.preventDefault();
      const payload = {
        usernameOrEmail: loginForm.usernameOrEmail.value.trim(),
        password: loginForm.password.value
      };
      try {
        const data = await LMS.request('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
        LMS.setSession(data);
        if (data.user?.passwordChangeRequired || data.user?.status === 'PASSWORD_EXPIRED') {
          window.location.href = '/forgot-password.html?mode=first-login';
          return;
        }
        window.location.href = LMS.routeFor();
      } catch (error) {
        LMS.note('loginMessage', error.message, 'bad');
      }
    });
  }

  const signup = document.getElementById('signupForm');
  if (signup) {
    const steps = [...document.querySelectorAll('[data-step-panel]')];
    const bars = [...document.querySelectorAll('.step')];
    const labels = [...document.querySelectorAll('[data-step-label]')];
    let step = 0;

    const stageContent = [
      {
        title: 'Join Our Learning<br>Community.',
        subtitle: 'Stage 1: Verify your email address with a 6-digit OTP code to begin registration.'
      },
      {
        title: 'Institutional<br>Member Profile.',
        subtitle: 'Stage 2: Complete your student or faculty details and academic department information.'
      },
      {
        title: 'Set Your Account<br>Security.',
        subtitle: 'Stage 3: Choose a strong security password to protect your library console workspace.'
      }
    ];

    const show = index => {
      step = index;
      steps.forEach((panel, i) => panel.classList.toggle('hidden', i !== index));
      bars.forEach((bar, i) => bar.classList.toggle('active', i <= index));
      labels.forEach((lbl, i) => {
        lbl.classList.toggle('active', i === index);
        lbl.classList.toggle('completed', i < index);
      });

      const titleEl = document.getElementById('stageTitle');
      const subEl = document.getElementById('stageSubtitle');
      if (titleEl && stageContent[index]) titleEl.innerHTML = stageContent[index].title;
      if (subEl && stageContent[index]) subEl.textContent = stageContent[index].subtitle;

      document.querySelectorAll('[data-art-stage]').forEach((item, i) => {
        item.classList.toggle('active', i === index);
      });
    };

    let otpRequested = false;
    let registrationToken = '';
    const resetSignupVerification = () => {
      otpRequested = false;
      registrationToken = '';
      document.getElementById('sendSignupOtp')?.classList.remove('hidden');
      document.getElementById('otpBlock')?.classList.add('hidden');
      signup.querySelectorAll('.otp').forEach(input => input.value = '');
    };
    signup.fullName?.addEventListener('input', resetSignupVerification);
    signup.email?.addEventListener('input', resetSignupVerification);

    document.getElementById('sendSignupOtp')?.addEventListener('click', async event => {
      const email = signup.email.value.trim();
      const fullName = signup.fullName.value.trim();
      if (!fullName || !email) return LMS.note('signupMessage', 'Please enter your Full Name and Email address first.', 'bad');
      const button = event.currentTarget;
      LMS.setBusy(button, true, 'Sending...');
      try {
        await LMS.request('/registration/members/request-otp', {
          method: 'POST',
          body: JSON.stringify({ fullName, email })
        });
        otpRequested = true;
        registrationToken = '';
        document.getElementById('sendSignupOtp')?.classList.add('hidden');
        document.getElementById('otpBlock')?.classList.remove('hidden');
        LMS.note('signupMessage', `Verification OTP sent to ${email}.`, 'ok');
      } catch (error) {
        LMS.note('signupMessage', error.message, 'bad');
      } finally {
        LMS.setBusy(button, false);
      }
    });

    document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', async event => {
      if (step === 0) {
        const email = signup.email.value.trim();
        const fullName = signup.fullName.value.trim();
        if (!fullName || !email) return LMS.note('signupMessage', 'Enter your Full Name and Email address.', 'bad');
        if (!otpRequested) {
          document.getElementById('otpBlock')?.classList.remove('hidden');
          return LMS.note('signupMessage', 'Send the OTP before continuing.', 'bad');
        }
        if (!registrationToken) {
          const otp = LMS.readOtp(signup);
          if (otp.length !== 6) {
            return LMS.note('signupMessage', 'Invalid OTP. Enter the 6-digit verification code.', 'bad');
          }
          const verifyButton = event.currentTarget;
          LMS.setBusy(verifyButton, true, 'Verifying...');
          try {
            const data = await LMS.request('/registration/members/verify-otp', {
              method: 'POST',
              body: JSON.stringify({ email, otp })
            });
            registrationToken = data.registrationToken;
            LMS.note('signupMessage', 'Email verified successfully!', 'ok');
          } catch (error) {
            LMS.note('signupMessage', error.message, 'bad');
            LMS.setBusy(verifyButton, false);
            return;
          }
          LMS.setBusy(verifyButton, false);
        }
      }

      if (step === 1) {
        const required = ['rollNumber', 'phone', 'department', 'course', 'year', 'semester'];
        if (required.some(name => !signup[name]?.value.trim())) {
          return LMS.note('signupMessage', 'Please complete your institutional profile details.', 'bad');
        }
        LMS.note('signupMessage', '', '');
        document.getElementById('signupMessage')?.classList.add('hidden');
      }

      show(Math.min(step + 1, steps.length - 1));
    }));

    document.querySelectorAll('[data-prev]').forEach(button => button.addEventListener('click', () => show(Math.max(step - 1, 0))));
    
    document.getElementById('resendSignupOtp')?.addEventListener('click', async event => {
      const email = signup.email.value.trim();
      const fullName = signup.fullName.value.trim();
      if (!fullName || !email) return LMS.note('signupMessage', 'Enter your Full Name and Email address.', 'bad');
      const button = event.currentTarget;
      LMS.setBusy(button, true, 'Sending...');
      try {
        await LMS.request('/registration/members/request-otp', {
          method: 'POST',
          body: JSON.stringify({ fullName, email })
        });
        registrationToken = '';
        otpRequested = true;
        signup.querySelectorAll('.otp').forEach(input => input.value = '');
        LMS.note('signupMessage', 'New OTP sent. Please check your email.', 'ok');
      } catch (error) {
        LMS.note('signupMessage', error.message, 'bad');
      } finally {
        LMS.setBusy(button, false);
      }
    });

    signup.addEventListener('submit', async event => {
      event.preventDefault();
      if (!registrationToken) return LMS.note('signupMessage', 'Verify your email OTP before submitting registration.', 'bad');
      if (signup.password.value !== signup.confirmPassword.value) return LMS.note('signupMessage', 'Passwords do not match.', 'bad');
      const payload = {
        registrationToken,
        fullName: signup.fullName.value.trim(),
        rollNumber: signup.rollNumber.value.trim(),
        email: signup.email.value.trim(),
        phone: signup.phone.value.trim(),
        department: signup.department.value.trim(),
        course: signup.course.value.trim(),
        year: signup.year.value.trim(),
        semester: signup.semester.value.trim(),
        gender: signup.gender.value,
        dateOfBirth: signup.dateOfBirth.value,
        password: signup.password.value,
        confirmPassword: signup.confirmPassword.value
      };
      try {
        LMS.setBusy(signup.querySelector('[type="submit"]'), true, 'Submitting...');
        const data = await LMS.request('/registration/members', { method: 'POST', body: JSON.stringify(payload) });
        LMS.note('signupMessage', `${data.message}. Your account is pending Library Admin approval.`, 'ok');
        setTimeout(() => window.location.href = '/login.html', 1600);
      } catch (error) {
        LMS.note('signupMessage', error.message, 'bad');
      } finally {
        LMS.setBusy(signup.querySelector('[type="submit"]'), false);
      }
    });
    show(0);
  }

  const forgot = document.getElementById('forgotForm');
  if (forgot) {
    const panels = [...document.querySelectorAll('[data-reset-panel]')];
    const show = index => panels.forEach((panel, i) => panel.classList.toggle('hidden', i !== index));
    let resetToken = '';
    document.getElementById('sendResetOtp')?.addEventListener('click', async () => {
      const email = forgot.email.value.trim();
      if (!email) return LMS.note('forgotMessage', 'Enter your registered email address.', 'bad');
      try {
        await LMS.request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
        resetToken = '';
        LMS.note('forgotMessage', `If ${email} is registered, a 6-digit OTP has been sent.`, 'ok');
        show(1);
      } catch (error) {
        LMS.note('forgotMessage', error.message, 'bad');
      }
    });
    document.getElementById('verifyResetOtp')?.addEventListener('click', async () => {
      const email = forgot.email.value.trim();
      const otp = LMS.readOtp(forgot);
      if (otp.length !== 6) return LMS.note('forgotMessage', 'Enter the 6-digit OTP.', 'bad');
      try {
        const data = await LMS.request('/auth/verify-password-reset-otp', {
          method: 'POST',
          body: JSON.stringify({ email, otp })
        });
        resetToken = data.resetToken;
        if (forgot.resetToken) forgot.resetToken.value = resetToken;
        LMS.note('forgotMessage', 'OTP verified. Create your new password.', 'ok');
        show(2);
      } catch (error) {
        LMS.note('forgotMessage', error.message, 'bad');
      }
    });
    forgot.addEventListener('submit', async event => {
      event.preventDefault();
      if (forgot.newPassword.value !== forgot.confirmPassword.value) return LMS.note('forgotMessage', 'Passwords do not match.', 'bad');
      const verifiedToken = resetToken || forgot.resetToken.value.trim();
      if (!verifiedToken) return LMS.note('forgotMessage', 'Verify the OTP before resetting your password.', 'bad');
      try {
        await LMS.request('/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({ resetToken: verifiedToken, newPassword: forgot.newPassword.value, confirmPassword: forgot.confirmPassword.value })
        });
        LMS.note('forgotMessage', 'Password reset completed. Redirecting to login.', 'ok');
        setTimeout(() => window.location.href = '/login.html', 1500);
      } catch (error) {
        LMS.note('forgotMessage', error.message, 'bad');
      }
    });
    show(0);
  }

  const portal = document.querySelector('[data-role-page]');
  if (portal && document.getElementById('portalSubtitle')) renderPortal(portal.dataset.rolePage);
});

function renderPortal(role) {
  const user = LMS.currentUser();
  const roleName = role.replaceAll('_', ' ');
  document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user?.username || 'Workspace user');
  document.querySelectorAll('[data-role-name]').forEach(el => el.textContent = roleName);
  const data = portalData[role] || portalData.MEMBER;
  document.getElementById('portalSubtitle').textContent = data.subtitle;
  document.getElementById('portalMetrics').innerHTML = data.metrics.map(item => `<article class="card"><div class="metric">${item.value}</div><p>${item.label}</p></article>`).join('');
  document.getElementById('portalModules').innerHTML = data.modules.map(item => `<article class="card"><h3>${item.title}</h3><p>${item.copy}</p><a class="btn" href="${item.href}">${item.action}</a></article>`).join('');
  document.getElementById('portalTasks').innerHTML = data.tasks.map(item => `<div class="task"><div><strong>${item.title}</strong><p>${item.copy}</p></div><span class="status ${item.tone || ''}">${item.state}</span></div>`).join('');
  document.getElementById('portalTable').innerHTML = data.rows.map(row => `<tr><td>${row[0]}</td><td>${row[1]}</td><td><span class="status ${row[3] || ''}">${row[2]}</span></td></tr>`).join('');
}

const portalData = {
  SUPER_ADMIN: {
    subtitle: 'Enterprise governance, IAM, security posture, audit evidence, and platform-wide controls.',
    metrics: [{value:'212',label:'Seeded permissions'}, {value:'11',label:'System roles'}, {value:'24/7',label:'Audit stream'}, {value:'1',label:'Default tenant'}],
    modules: [
      {title:'Identity Governance', copy:'Create system admins, review roles, manage permissions, and enforce policy.', href:'/swagger-ui.html', action:'IAM APIs'},
      {title:'Audit & Compliance', copy:'Export immutable security and operational evidence for audits.', href:'/swagger-ui.html', action:'Audit APIs'},
      {title:'Platform Settings', copy:'Control global configuration, integrations, backup, and security baselines.', href:'/swagger-ui.html', action:'Admin APIs'}
    ],
    tasks: [{title:'Review privileged access',copy:'Quarterly access certification is due.',state:'Due',tone:'warn'}, {title:'Backup posture',copy:'Last backup verification completed.',state:'Healthy'}, {title:'SIEM export',copy:'Audit stream ready for downstream tooling.',state:'Ready',tone:'blue'}],
    rows: [['SUPER_ADMIN','Platform owner','Protected','blue'], ['SYSTEM_ADMIN','Tenant administrator','Active',''], ['AUDITOR','Compliance reviewer','Active','']]
  },
  SYSTEM_ADMIN: {
    subtitle: 'Branch provisioning, Library Admin assignment, operational tenancy, and platform administration.',
    metrics: [{value:'8',label:'Branches'}, {value:'5',label:'Library admins'}, {value:'31',label:'Staff accounts'}, {value:'99.9%',label:'Service health'}],
    modules: [
      {title:'Branch Management', copy:'Create and maintain branches, service desks, and operating locations.', href:'/swagger-ui.html', action:'Branch APIs'},
      {title:'Library Admins', copy:'Assign admins to branches and supervise staff boundaries.', href:'/swagger-ui.html', action:'User APIs'},
      {title:'Operational Policy', copy:'Manage role templates, calendars, and escalation rules.', href:'/swagger-ui.html', action:'Policy APIs'}
    ],
    tasks: [{title:'Assign branch admin',copy:'New digital branch requires owner.',state:'Open',tone:'warn'}, {title:'Role sync',copy:'System roles seeded and protected.',state:'Protected','tone':'blue'}],
    rows: [['MAIN','Central Library','Active',''], ['DIGITAL','Digital Library','Planned','warn'], ['ARCHIVE','Archive','Active','']]
  },
  ADMIN: {
    subtitle: 'Operational administration across catalog, members, assets, notifications, and reporting.',
    metrics: [{value:'14.2k',label:'Catalog records'}, {value:'2.1k',label:'Members'}, {value:'86',label:'Pending approvals'}, {value:'18',label:'Reports'}],
    modules: [
      {title:'Member Administration', copy:'Approve registrations, support profiles, and manage member lifecycle.', href:'/swagger-ui.html', action:'Member APIs'},
      {title:'Catalog Operations', copy:'Govern books, metadata, assets, copies, and branch inventory.', href:'/swagger-ui.html', action:'Catalog APIs'},
      {title:'Reports', copy:'Create operational exports for library leadership.', href:'/swagger-ui.html', action:'Report APIs'}
    ],
    tasks: [{title:'Pending registrations',copy:'Member approvals awaiting review.',state:'86',tone:'warn'}, {title:'Notification queue',copy:'Welcome emails scheduled.',state:'Queued','tone':'blue'}],
    rows: [['Member Approval','Library Admin queue','Pending','warn'], ['Catalog Upload','Metadata import','Complete',''], ['Fine Report','Monthly export','Ready','blue']]
  },
  LIBRARY_ADMIN: {
    subtitle: 'Branch-level staff, faculty, member approval, and library operations control.',
    metrics: [{value:'4',label:'Assigned branches'}, {value:'17',label:'Staff'}, {value:'42',label:'Members pending'}, {value:'6',label:'Open issues'}],
    modules: [
      {title:'Staff Management', copy:'Create librarians, faculty, inventory, procurement, and audit users for your branches.', href:'/swagger-ui.html', action:'User APIs'},
      {title:'Member Review', copy:'Approve or reject self-registrations with traceable decisions.', href:'/swagger-ui.html', action:'Registration APIs'},
      {title:'Branch Operations', copy:'Manage counters, queues, circulation policy, and local reports.', href:'/swagger-ui.html', action:'Branch APIs'}
    ],
    tasks: [{title:'Faculty onboarding',copy:'Temporary password delivery pending.',state:'Action','tone':'warn'}, {title:'Registration review',copy:'Student batch imports ready.',state:'Open','tone':'blue'}],
    rows: [['FACULTY','Created by Library Admin','Controlled','blue'], ['MEMBER','Self-registration only','Approval needed','warn'], ['LIBRARIAN','Branch-bound','Active','']]
  },
  LIBRARIAN: {
    subtitle: 'Circulation desk, reservations, returns, renewals, member assistance, and daily branch activity.',
    metrics: [{value:'128',label:'Issues today'}, {value:'37',label:'Returns pending'}, {value:'19',label:'Reservations'}, {value:'12',label:'Overdues'}],
    modules: [
      {title:'Issue & Return', copy:'Process circulation, renewals, return scans, and overdue notices.', href:'/swagger-ui.html', action:'Circulation APIs'},
      {title:'Reservations', copy:'Hold queue, ready-for-pickup notices, cancellations, and expiry.', href:'/swagger-ui.html', action:'Reservation APIs'},
      {title:'Member Desk', copy:'Assist members with loans, fines, and catalog access.', href:'/swagger-ui.html', action:'Member APIs'}
    ],
    tasks: [{title:'Pickup shelf',copy:'Reservations expiring today.',state:'19','tone':'warn'}, {title:'Return bin',copy:'Scan and reconcile copies.',state:'37','tone':'blue'}],
    rows: [['Issue Book','Desk workflow','Active',''], ['Return Book','Barcode scan','Active',''], ['Renewal','Policy checked','Ready','blue']]
  },
  PROCUREMENT_MANAGER: {
    subtitle: 'Vendor management, purchase requests, approvals, receiving, and acquisition tracking.',
    metrics: [{value:'23',label:'Open PRs'}, {value:'9',label:'Vendors'}, {value:'4',label:'Awaiting approval'}, {value:'71%',label:'Budget used'}],
    modules: [
      {title:'Purchase Requests', copy:'Create, update, approve, and receive procurement requests.', href:'/swagger-ui.html', action:'Procurement APIs'},
      {title:'Vendors', copy:'Manage vendor scorecards, blacklists, and compliance.', href:'/swagger-ui.html', action:'Vendor APIs'}
    ],
    tasks: [{title:'Vendor renewal',copy:'Three contracts expire this month.',state:'Review','tone':'warn'}],
    rows: [['PO-2041','Research journals','Approval','warn'], ['PO-2044','Digital licenses','Received',''], ['PO-2050','Archive supplies','Draft','blue']]
  },
  INVENTORY_MANAGER: {
    subtitle: 'Branch stock, audits, transfers, disposal, reconciliation, and barcode readiness.',
    metrics: [{value:'18.4k',label:'Copies'}, {value:'320',label:'Audit sample'}, {value:'14',label:'Transfers'}, {value:'7',label:'Disposals'}],
    modules: [
      {title:'Inventory Audit', copy:'Run branch audits, reconcile missing copies, and record findings.', href:'/swagger-ui.html', action:'Audit APIs'},
      {title:'Transfers & Disposal', copy:'Move copies between branches and process disposal workflows.', href:'/swagger-ui.html', action:'Inventory APIs'}
    ],
    tasks: [{title:'Quarterly audit',copy:'Science branch sample pending.',state:'Due','tone':'warn'}],
    rows: [['Central','12,430 copies','Healthy',''], ['Science','2,140 copies','Audit due','warn'], ['Digital','930 records','Synced','blue']]
  },
  DIGITAL_LIBRARIAN: {
    subtitle: 'Digital assets, eBooks, DRM-ready access, streaming sessions, collections, and licenses.',
    metrics: [{value:'1.8TB',label:'Storage'}, {value:'640',label:'eBooks'}, {value:'28',label:'Licenses'}, {value:'4.7k',label:'Downloads'}],
    modules: [
      {title:'Digital Library', copy:'Upload assets, manage versions, licenses, preview, and streaming.', href:'/swagger-ui.html', action:'Digital APIs'},
      {title:'Collections', copy:'Curate digital collections for members, faculty, and public portals.', href:'/swagger-ui.html', action:'Collection APIs'}
    ],
    tasks: [{title:'License capacity',copy:'Two concurrent licenses near limit.',state:'Watch','tone':'warn'}],
    rows: [['Research Papers','Member only','Published',''], ['Video Archive','Staff only','Processing','blue'], ['eBooks','DRM-ready','Active','']]
  },
  AUDITOR: {
    subtitle: 'Audit logs, evidence search, security events, compliance reports, and export governance.',
    metrics: [{value:'88k',label:'Audit events'}, {value:'46',label:'Security events'}, {value:'12',label:'Failed logins'}, {value:'9',label:'Exports'}],
    modules: [
      {title:'Audit Search', copy:'Filter by event, severity, user, module, date, and correlation ID.', href:'/swagger-ui.html', action:'Audit APIs'},
      {title:'Compliance Reports', copy:'Prepare ISO 27001 and operational evidence packs.', href:'/swagger-ui.html', action:'Report APIs'}
    ],
    tasks: [{title:'Failed login review',copy:'High severity events need review.',state:'12','tone':'warn'}],
    rows: [['LOGIN','Authentication','Info',''], ['FAILED_LOGIN','Security','High','warn'], ['CONFIGURATION_CHANGED','Admin','Medium','blue']]
  },
  FACULTY: {
    subtitle: 'Teaching resources, reservations, digital reading, course material, and branch services.',
    metrics: [{value:'12',label:'Reservations'}, {value:'36',label:'Digital reads'}, {value:'8',label:'Course lists'}, {value:'0',label:'Fines'}],
    modules: [
      {title:'Course Resources', copy:'Access digital assets, journals, and reserved readings.', href:'/swagger-ui.html', action:'Digital Library'},
      {title:'Reservations', copy:'Reserve books, renew loans, and track availability.', href:'/swagger-ui.html', action:'Reservation APIs'}
    ],
    tasks: [{title:'Course list update',copy:'Two readings need confirmation.',state:'Open','tone':'blue'}],
    rows: [['Data Structures','Reserved copy','Ready',''], ['Cloud Security','Digital asset','Available',''], ['Research Methods','Journal access','Active','blue']]
  },
  MEMBER: {
    subtitle: 'Search catalog, reserve books, manage loans, view fines, bookmarks, and digital reading progress.',
    metrics: [{value:'3',label:'Active loans'}, {value:'2',label:'Reservations'}, {value:'0',label:'Open fines'}, {value:'14',label:'Bookmarks'}],
    modules: [
      {title:'Catalog Search', copy:'Find books, authors, categories, and branch availability.', href:'/swagger-ui.html', action:'Search APIs'},
      {title:'My Loans', copy:'Track borrowed books, renewals, due dates, and return status.', href:'/swagger-ui.html', action:'Circulation APIs'},
      {title:'Digital Reading', copy:'Read eBooks, save bookmarks, annotations, and progress.', href:'/swagger-ui.html', action:'Digital APIs'}
    ],
    tasks: [{title:'Pickup reservation',copy:'One reserved book is ready today.',state:'Ready','tone':'blue'}],
    rows: [['Clean Architecture','Due in 5 days','On loan',''], ['Java 21','Reservation queue','Waiting','warn'], ['Digital Library','Reading progress 63%','Active','blue']]
  }
};
