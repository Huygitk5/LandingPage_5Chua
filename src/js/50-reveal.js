// Hiện dần khi cuộn tới và số đếm lên. Tắt khi người dùng bật "giảm chuyển động".
const canObserve = 'IntersectionObserver' in window;

function setupReveal() {
  const targets = [...document.querySelectorAll('[data-reveal]')];
  for (const group of document.querySelectorAll('[data-stagger]')) {
    [...group.children].forEach((child, i) => {
      child.dataset.delay = i;
      targets.push(child);
    });
  }
  if (reducedMotion.matches || !canObserve) return; // không thêm .reveal thì nội dung hiện sẵn

  for (const node of targets) {
    node.classList.add('reveal');
    node.style.transitionDelay = `${(Number(node.dataset.delay) || 0) * 90}ms`;
  }

  // Hiện xong thì gỡ lớp .reveal để hover và các hiệu ứng khác của phần tử hoạt động bình thường.
  const finish = (node) => {
    node.classList.remove('reveal', 'is-visible');
    node.style.transitionDelay = '';
  };

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const node = entry.target;
      io.unobserve(node);
      node.classList.add('is-visible');
      node.addEventListener('transitionend', (e) => {
        if (e.propertyName === 'opacity') finish(node);
      }, { once: true });
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  targets.forEach((node) => io.observe(node));
}

function renderCount(node, value) {
  node.textContent = `${Math.round(value)}${node.dataset.suffix || ''}`;
}

function animateCount(node, target) {
  const start = performance.now();
  const duration = 1200;
  const tick = (now) => {
    const t = Math.min((now - start) / duration, 1);
    renderCount(node, target * (1 - (1 - t) ** 3)); // ease-out
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function setupCounters() {
  const nodes = [...document.querySelectorAll('[data-count]')];
  const targetOf = (node) => (node.dataset.count === 'products' ? PRODUCTS.length : Number(node.dataset.count));

  for (const node of nodes) renderCount(node, targetOf(node)); // giá trị cuối cùng
  if (reducedMotion.matches || !canObserve) return;

  for (const node of nodes) renderCount(node, 0);
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      io.unobserve(entry.target);
      animateCount(entry.target, targetOf(entry.target));
    }
  }, { threshold: 0.6 });
  nodes.forEach((node) => io.observe(node));
}

// Số chương: viền rỗng, cuộn tới thì mật dâng từ dưới lên tô đầy;
// cuộn ngược lên để số lọt xuống dưới mép màn hình thì rút về rỗng.
// Số trôi ra mép trên (đã đi qua) thì vẫn giữ đầy.
function setupChapterFill() {
  if (reducedMotion.matches || !canObserve) return; // giữ nguyên trạng thái tô đầy mặc định
  const nodes = [...document.querySelectorAll('.chapter-no')];
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const node = entry.target;
      if (entry.intersectionRatio >= 0.99) node.classList.add('is-filled');
      else if (entry.boundingClientRect.top > window.innerHeight / 2) node.classList.remove('is-filled');
    }
  }, { threshold: [0, 1], rootMargin: '0px 0px -15% 0px' });
  for (const node of nodes) {
    node.classList.add('fill');
    io.observe(node);
  }
}

setupReveal();
setupCounters();
setupChapterFill();
