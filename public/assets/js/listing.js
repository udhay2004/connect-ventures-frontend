// A listing page is written when the site is built. If the listing has been
// withdrawn since, replace it. A network problem leaves the page as it is.
(function () {
  var item = document.getElementById('item');
  if (!item) return;
  var parts = item.dataset.path.split('/'), kind = parts[1], slug = parts[2];
  var API = 'https://cvbackend-production-843a.up.railway.app/api/';
  var url = kind === 'projects' ? 'projects?status=open' : 'marketplace';
  fetch(API + url).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (d) {
    var list = kind === 'projects' ? d.projects : d.listings;
    if (!Array.isArray(list) || list.some(function (x) { return x.slug === slug; })) return;
    var m = document.querySelector('meta[name="robots"]');
    if (m) m.content = 'noindex';
    var main = document.querySelector('main');
    main.textContent = '';
    var box = document.createElement('section');
    box.className = 'pk-sec';
    box.innerHTML = '<div class="pk-wrap"><h1>No longer listed</h1><p>This ' + (kind === 'projects' ? 'project' : 'business') + ' is no longer open. <a class="pk-go" href="/' + kind + '">See what is available now</a></p></div>';
    main.appendChild(box);
    document.title = 'No longer listed | Connect Ventures';
  }).catch(function () { /* keep the page */ });
})();
