// Projects that only run on the owner's computer: triple-click the project name to
// show or hide its button. The choice is remembered in this browser only.
for (const button of document.querySelectorAll('.button--owner')) {
  const card = button.closest('.card');
  const status = card.querySelector('.status');
  const key = `show ${button.href}`;

  const show = (visible) => {
    button.hidden = !visible;
    status.hidden = visible;
  };

  try { show(localStorage.getItem(key) === 'yes'); } catch {}

  card.querySelector('h2').addEventListener('click', (event) => {
    if (event.detail !== 3) return;
    getSelection().removeAllRanges();
    show(button.hidden);
    try { localStorage.setItem(key, button.hidden ? 'no' : 'yes'); } catch {}
  });
}
