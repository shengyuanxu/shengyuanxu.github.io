function renderAcademicSection(document, location, previewSection) {
  const params = new URLSearchParams(location.search);
  const fromResearchLink = /\/ja\.html$/.test(location.pathname) && location.hash === '#research';
  const section = previewSection || params.get('section') || (fromResearchLink ? 'research' : null);
  const sections = ['research', 'education', 'papers', 'talks', 'teaching', 'funding', 'service', 'fieldwork', 'community'];
  if (!sections.includes(section)) return;

  const route = location.protocol === 'file:' ? 'homepage-sections-preview.html' : 'pages.html';
  const language = document.documentElement.lang;
  const sectionHref = (id, lang) => route + '?section=' + id + '&lang=' + lang;

  document.body.classList.add('section-preview', 'section-' + section);
  const header = document.querySelector('body > header');
  const brand = header.querySelector('.cv-home') || document.createElement('a');
  brand.classList.add('preview-brand');
  brand.href = language === 'ja' ? 'index.html' : language + '.html';
  brand.textContent = 'Shengyuan XU';
  header.prepend(brand);

  const content = document.querySelector('main > section');
  document.querySelector('main > aside')?.remove();
  const selectedHeading = content.querySelector('#' + section);
  let active = false;
  for (const node of content.children) {
    if (node.matches('h2')) active = node.id === section;
    node.hidden = !active;
  }
  if (selectedHeading) {
    const localizedHeading = selectedHeading.querySelector('[lang="' + language + '"]') || selectedHeading;
    document.title = localizedHeading.textContent.trim() + ' · Shengyuan XU';
  }

  if (section === 'papers') {
    const screenshots = {
      '10.1007/s10902-026-01136-x': 'happiness-studies.png',
      '10.18332/tid/226606': 'tobacco-induced-diseases.png',
      '10.3390/healthcare14152243': 'healthcare.png',
      '10.11433/janpora.npr-d-25-00010': 'nonprofit-shared-spaces.png',
      '10.11433/janpora.npr-d-25-00001': 'nonprofit-youth-giving.png',
      '10.1371/journal.pone.0254988': 'plos-one-health-literacy.png'
    };
    for (const paper of content.querySelectorAll('article:not([hidden])')) {
      const title = paper.querySelector(':scope > a[href^="https://doi.org/"]');
      if (!title) continue;
      const doi = new URL(title.href).pathname.slice(1).toLowerCase();
      const uploaded = paper.dataset.previewImage;
      const validImage = uploaded && /^https:\/\/[^\s]+$|^assets\/[\w./-]+$/i.test(uploaded);
      const screenshot = validImage ? uploaded : screenshots[doi] && 'assets/papers/' + screenshots[doi];
      if (!screenshot) continue;
      const preview = document.createElement('img');
      preview.className = 'journal-preview';
      preview.src = screenshot;
      preview.alt = {ja:'出版社ページの掲載画像', en:'Screenshot of the publisher’s article page', zh:'出版社论文页面截图'}[language];
      preview.loading = 'lazy';
      preview.decoding = 'async';
      const translation = title.nextElementSibling;
      const localizedTitle = translation?.querySelector('[lang="' + language + '"]');
      (localizedTitle?.textContent.trim() ? translation : title).after(preview);
    }
  }


  if (section === 'research' && selectedHeading) {
    const profile = document.createElement('div');
    profile.className = 'research-profile';
    const copy = document.createElement('div');
    copy.className = 'research-copy';
    const portrait = document.createElement('img');
    portrait.className = 'research-portrait'; portrait.width = 1086; portrait.height = 1448;
    const savedPhoto = selectedHeading.dataset.portrait;
    portrait.src = /^data:image\/(?:jpeg|png|webp);base64,/.test(savedPhoto || '')
      ? savedPhoto : 'portrait-research-arms-mole.png';
    portrait.alt = {ja:'許 晟源', en:'Shengyuan Xu', zh:'许晟源'}[language];
    const researchNodes = Array.from(content.children).filter(node => !node.hidden);
    content.insertBefore(profile, selectedHeading);
    copy.append(...researchNodes);
    profile.append(copy, portrait);
  }

  header.querySelectorAll('nav a[href^="#"]').forEach(link => {
    const id = link.getAttribute('href').slice(1);
    if (!sections.includes(id)) return;
    link.href = sectionHref(id, language);
    if (id === section) link.setAttribute('aria-current', 'page');
  });
  header.querySelectorAll('.langs a').forEach(link => {
    link.href = sectionHref(section, link.dataset.lang);
  });
}
