/* "Alati" drop-down in the top menu. It is a <details>, so it opens by tap,
   Enter and Space without this file; this only adds the ways to close it. */
document.querySelectorAll('.nav-menu').forEach(function (menu) {
  var button = menu.querySelector('summary');
  document.addEventListener('click', function (e) {
    if (!menu.contains(e.target)) menu.open = false;
  });
  menu.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.open) { menu.open = false; button.focus(); }
  });
  menu.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
  });
});
