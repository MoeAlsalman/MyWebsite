'use strict';
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const small = matchMedia('(max-width: 1000px)');
function setMenu(open) {
  menu.hidden = !small.matches;
  nav.hidden = small.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
}
setMenu(false);
small.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(nav.hidden));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && small.matches && !nav.hidden) {
    setMenu(false);
    menu.focus();
  }
});
document.querySelector('.mast').addEventListener('focusout', e => {
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false);
});
const links = Array.from(nav.querySelectorAll('[href^="#"]'));
function trackSection() {
  const active = links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top <= 120).pop();
  links.forEach(a => {
    if (a === active) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
trackSection();
window.addEventListener('scroll', trackSection, {passive:true});

const filter = document.querySelector('#course');
const projects = document.querySelectorAll('.project');
function showCourse() {
  let count = 0;
  projects.forEach(project => {
    project.hidden = Boolean(filter.value && filter.value !== project.dataset.course);
    if (!project.hidden) count++;
  });
  document.querySelector('.projects').classList.toggle('filtered', Boolean(filter.value));
  document.querySelector('#count').textContent = `${count} project${count === 1 ? '' : 's'} shown`;
}
document.querySelector('#filter').hidden = false;
filter.addEventListener('change', showCourse);
showCourse();

// Without dialog support, each sample remains a native disclosure on the page.
const dialog = document.querySelector('dialog');
const paper = document.querySelector('#paper');
if (dialog.showModal) {
  document.querySelectorAll('.sample > summary').forEach(trigger => {
    const project = trigger.closest('.project');
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.addEventListener('click', event => {
      event.preventDefault();
      const content = project.querySelector('.artifact').cloneNode(true);
      const title = project.querySelector('h3').cloneNode(true);
      title.id = 'project-name';
      content.prepend(title, project.querySelector('.meta').cloneNode(true));
      paper.replaceChildren(project.querySelector('.cover').cloneNode(), content);
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  // A queued close event can arrive after the next project is already open.
  dialog.addEventListener('close', () => {
    if (!dialog.open) paper.replaceChildren();
  });
}
const reader = document.querySelector('#reader');
if (navigator.pdfViewerEnabled === false) reader.open = true;
let wasOpen;
window.addEventListener('beforeprint', () => { wasOpen = reader.open; reader.open = true; });
window.addEventListener('afterprint', () => { reader.open = wasOpen; });
