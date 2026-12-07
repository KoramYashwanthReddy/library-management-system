document.body.innerHTML = `
<div class="portal-layout">
  <aside class="sidebar">
    <a href="/" class="brand"><span class="brand-mark">L</span><span>Enterprise Library<small data-role-name>Workspace</small></span></a>
    <nav class="side-nav">
      <a class="active" href="#">Overview</a>
      <a href="/swagger-ui.html">API Console</a>
      <a href="/signup.html">Member Signup</a>
      <a href="/forgot-password.html">Password Reset</a>
      <a href="/" >Landing</a>
      <a href="#" data-logout>Sign out</a>
    </nav>
  </aside>
  <main class="portal-main">
    <header class="portal-header">
      <div class="portal-title">
        <span class="pill"><span class="dot"></span><span data-role-name></span></span>
        <h1><span data-role-name></span> workspace</h1>
        <p id="portalSubtitle"></p>
      </div>
      <div class="card"><strong data-user-name>Workspace user</strong><p>Secure JWT session</p></div>
    </header>
    <section class="grid grid-4" id="portalMetrics"></section>
    <section class="workspace" style="margin-top:18px">
      <div class="grid" id="portalModules"></div>
      <aside class="card">
        <h3>Priority queue</h3>
        <div class="task-list" id="portalTasks"></div>
      </aside>
    </section>
    <section style="margin-top:18px" class="card">
      <h3>Operational snapshot</h3>
      <table class="table"><thead><tr><th>Area</th><th>Context</th><th>Status</th></tr></thead><tbody id="portalTable"></tbody></table>
    </section>
  </main>
</div>`;
