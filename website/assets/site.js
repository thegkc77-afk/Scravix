// Mobile menu: close it after a link is tapped.
document.querySelectorAll('.mmenu a').forEach(function (a) {
  a.addEventListener('click', function () {
    document.querySelector('.mmenu').classList.remove('open');
  });
});

// Only one FAQ answer open at a time.
document.querySelectorAll('.faq details').forEach(function (d) {
  d.addEventListener('toggle', function () {
    if (!d.open) return;
    document.querySelectorAll('.faq details').forEach(function (other) {
      if (other !== d) other.open = false;
    });
  });
});
