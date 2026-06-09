document.addEventListener('DOMContentLoaded', () => {
  // Mobile sidebar toggle
  const toggle = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');

  if (toggle && sidebar) {
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('active');
    });
    overlay?.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  }

  // Confirm deletes
  document.querySelectorAll('.confirm-delete').forEach(form => {
    form.addEventListener('submit', e => {
      if (!confirm('Are you sure you want to delete this item?')) e.preventDefault();
    });
  });

  // Mark active nav link
  const links = document.querySelectorAll('.nav-link');
  links.forEach(link => {
    if (link.href && window.location.pathname.startsWith(new URL(link.href).pathname) && new URL(link.href).pathname !== '/') {
      link.classList.add('active');
    }
  });
  if (window.location.pathname === '/dashboard') {
    document.querySelector('.nav-link[href="/dashboard"]')?.classList.add('active');
  }
});
