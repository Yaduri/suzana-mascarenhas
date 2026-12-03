(() => {
  'use strict';

  const PHONE = '5519991104685';
  const DEFAULT_MSG = 'Oi, Susana! Vi o site e quero agendar um horário.';
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const waUrl = (msg) => `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;
  const fmtBRL = (val) => 'R$ ' + Number(val).toLocaleString('pt-BR');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fmtDuration = (mins) => {
    if (!mins) return '';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h && m) return `~${h}h ${m}min`;
    if (h) return h === 1 ? '~1 hora' : `~${h} horas`;
    return `~${m} min`;
  };

  /* 1. Links padrão de WhatsApp */
  $$('[data-wa]').forEach((link) => {
    link.href = waUrl(link.dataset.wa || DEFAULT_MSG);
    link.target = '_blank';
    link.rel = 'noopener';
  });

  /* 2. Toast discreto */
  const toastEl = $('#toast');
  let toastTimer = null;
  const showToast = (text) => {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = text;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add('is-shown'));
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-shown');
      setTimeout(() => {
        if (!toastEl.classList.contains('is-shown')) toastEl.hidden = true;
      }, 300);
    }, 3200);
  };

  /* 3. Cabeçalho translucente ao rolar */
  const header = $('#topo');
  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  /* 4. Traço de visagismo no Hero (animado com precisão e alternável) */
  const heroMedia = $('#hero-media');
  const vArc = $('#v-arc');
  const vToggle = $('#visagism-toggle');

  const animateVisagism = () => {
    if (!heroMedia || !vArc) return;
    heroMedia.classList.remove('is-animated');
    if (reducedMotion) {
      heroMedia.classList.add('is-animated');
      return;
    }
    const len = vArc.getTotalLength();
    vArc.style.strokeDasharray = `${len} ${len}`;
    vArc.style.strokeDashoffset = `${len}`;
    vArc.getBoundingClientRect();
    heroMedia.classList.add('is-animated');
    vArc.animate(
      [
        { strokeDashoffset: len },
        { strokeDashoffset: 0 }
      ],
      {
        duration: 1550,
        delay: 220,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards'
      }
    );
  };

  let visagismStarted = false;
  const startVisagismOnce = () => {
    if (visagismStarted) return;
    visagismStarted = true;
    animateVisagism();
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startVisagismOnce);
    setTimeout(startVisagismOnce, 800);
  } else {
    startVisagismOnce();
  }

  if (vToggle && heroMedia) {
    vToggle.addEventListener('click', () => {
      const showing = vToggle.getAttribute('aria-pressed') === 'true';
      const next = !showing;
      vToggle.setAttribute('aria-pressed', String(next));
      heroMedia.classList.toggle('is-guide-hidden', !next);
      const label = vToggle.querySelector('span');
      if (label) label.textContent = next ? 'Mapeamento facial' : 'Ver mapeamento';
      if (next) animateVisagism();
    });
  }

  /* 5. Abas interativas de sobrancelhas */
  const tabs = $$('[role="tab"]');
  const activateTab = (tab, moveFocus = false) => {
    tabs.forEach((t) => {
      const active = t === tab;
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (!panel) return;
      panel.classList.toggle('is-active', active);
      panel.classList.remove('is-entering');
      if (active) {
        void panel.offsetWidth;
        panel.classList.add('is-entering');
      }
    });
    if (moveFocus) tab.focus();
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateTab(tab, false));
    tab.addEventListener('keydown', (e) => {
      const moves = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (e.key in moves) {
        e.preventDefault();
        activateTab(tabs[(idx + moves[e.key] + tabs.length) % tabs.length], true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        activateTab(tabs[0], true);
      } else if (e.key === 'End') {
        e.preventDefault();
        activateTab(tabs[tabs.length - 1], true);
      }
    });
  });

  /* 6. Construtor de atendimento + Concierge Drawer */
  const serviceInputs = $$('input[data-p]');
  const bookingBar = $('#booking-bar');
  const barLabel = $('#bar-label');
  const barSub = $('#bar-sub');
  const barTotal = $('#bar-total');
  const barExpand = $('#bar-expand');
  const barCta = $('#bar-cta');
  const barCtaText = $('#bar-cta-text');

  const drawer = $('#concierge-drawer');
  const drawerBackdrop = $('#drawer-backdrop');
  const drawerOpenBtn = $('#drawer-open');
  const drawerCloseBtn = $('#drawer-close');
  const drawerList = $('#drawer-list');
  const drawerEmpty = $('#drawer-empty');
  const drawerDuration = $('#drawer-duration');
  const drawerTotal = $('#drawer-total');
  const drawerPreview = $('#drawer-preview');
  const drawerPreviewWrap = $('#drawer-preview-wrap');
  const drawerPeriodWrap = $('#drawer-period');
  const drawerSend = $('#drawer-send');
  const periodBtns = $$('.period-btn');

  let pastHero = false;
  let selectedPeriod = '';

  const getSelected = () => serviceInputs.filter((input) => input.checked);

  const buildWhatsAppMessage = (items) => {
    if (!items.length) return DEFAULT_MSG;
    const total = items.reduce((sum, i) => sum + Number(i.dataset.p), 0);
    const lines = [
      'Oi, Susana! Vi o site e quero agendar:',
      ...items.map((i) => `• ${i.dataset.n} (${fmtBRL(i.dataset.p)})`),
      `Total: ${fmtBRL(total)}`
    ];
    if (selectedPeriod) {
      lines.push(`Preferência de período: ${selectedPeriod}`);
    }
    lines.push('', 'Quais horários você tem?');
    return lines.join('\n');
  };

  const syncPickLabels = () => {
    serviceInputs.forEach((input) => {
      const label = input.closest('.service-pick')?.querySelector('.pick-label');
      if (label) {
        label.textContent = input.checked ? label.dataset.on : label.dataset.add;
      }
    });
  };

  const renderBookingState = () => {
    syncPickLabels();
    const items = getSelected();
    const total = items.reduce((sum, i) => sum + Number(i.dataset.p), 0);
    const mins = items.reduce((sum, i) => sum + Number(i.dataset.min || 0), 0);
    const msg = buildWhatsAppMessage(items);
    const url = waUrl(msg);

    if (!items.length) {
      barLabel.textContent = 'Monte seu atendimento ou chame direto';
      barSub.textContent = '';
      barTotal.textContent = '';
      barExpand.hidden = true;
      barCtaText.textContent = 'Agendar';
    } else {
      barLabel.textContent =
        items.length === 1
          ? items[0].dataset.n
          : items.length === 2
            ? `${items[0].dataset.n} + ${items[1].dataset.n}`
            : `${items.length} serviços escolhidos`;
      barSub.textContent = mins ? `Tempo estimado: ${fmtDuration(mins)} · toque para revisar` : 'Toque para revisar';
      barTotal.textContent = fmtBRL(total);
      barExpand.hidden = false;
      barCtaText.textContent = 'Enviar lista';
    }

    barCta.href = url;
    drawerSend.href = url;

    const showBar = items.length > 0 || (pastHero && window.innerWidth <= 900);
    bookingBar.classList.toggle('is-visible', showBar);

    /* Atualiza o Concierge Drawer */
    drawerList.innerHTML = '';
    drawerEmpty.hidden = items.length > 0;
    drawerPeriodWrap.hidden = items.length === 0;
    drawerPreviewWrap.hidden = items.length === 0;

    items.forEach((input) => {
      const li = document.createElement('li');
      li.className = 'drawer-item';

      const info = document.createElement('div');
      info.className = 'drawer-item-info';

      const name = document.createElement('span');
      name.className = 'drawer-item-name';
      name.textContent = input.dataset.n;

      const meta = document.createElement('span');
      meta.className = 'drawer-item-meta';
      meta.textContent = input.dataset.min ? fmtDuration(Number(input.dataset.min)) : 'Com hora marcada';

      info.append(name, meta);

      const end = document.createElement('div');
      end.className = 'drawer-item-end';

      const price = document.createElement('span');
      price.className = 'drawer-item-price';
      price.textContent = fmtBRL(input.dataset.p);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'drawer-remove';
      removeBtn.setAttribute('aria-label', `Remover ${input.dataset.n}`);
      removeBtn.innerHTML = '<svg class="ic-sm" aria-hidden="true"><use href="#ic-trash"/></svg>';
      removeBtn.addEventListener('click', () => {
        input.checked = false;
        renderBookingState();
      });

      end.append(price, removeBtn);
      li.append(info, end);
      drawerList.append(li);
    });

    drawerDuration.textContent = items.length
      ? `${items.length} ${items.length === 1 ? 'serviço' : 'serviços'} · ${fmtDuration(mins)}`
      : 'Nenhum serviço selecionado';
    drawerTotal.textContent = fmtBRL(total);
    drawerPreview.textContent = msg;
  };

  serviceInputs.forEach((input) => {
    input.addEventListener('change', () => {
      if (input.checked) {
        const { g, x, all } = input.dataset;
        let replacedNames = [];
        serviceInputs.forEach((other) => {
          if (other === input || !other.checked) return;
          if ((g && other.dataset.g === g) || (all && other.dataset.x === all) || (x && other.dataset.all === x)) {
            other.checked = false;
            replacedNames.push(other.dataset.n);
          }
        });

        if (all && replacedNames.length) {
          showToast(`${input.dataset.n} substituiu áreas avulsas`);
        } else if (g && replacedNames.length) {
          showToast(`Design atualizado para ${input.dataset.n}`);
        }
      }
      renderBookingState();
    });
  });

  periodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedPeriod = btn.dataset.period || '';
      periodBtns.forEach((b) => b.classList.toggle('is-selected', b === btn));
      renderBookingState();
    });
  });

  const openDrawer = () => {
    if (!getSelected().length) return;
    drawerBackdrop.hidden = false;
    requestAnimationFrame(() => {
      drawerBackdrop.classList.add('is-open');
      drawer.classList.add('is-open');
    });
    drawer.setAttribute('aria-hidden', 'false');
    drawerOpenBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    drawerCloseBtn.focus();
  };

  const closeDrawer = () => {
    drawerBackdrop.classList.remove('is-open');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    drawerOpenBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    setTimeout(() => {
      if (!drawer.classList.contains('is-open')) drawerBackdrop.hidden = true;
    }, 380);
  };

  drawerOpenBtn.addEventListener('click', () => {
    if (getSelected().length) openDrawer();
    else {
      const brows = $('#sobrancelhas');
      if (brows) brows.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  });
  drawerCloseBtn.addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);

  const heroActions = $('.hero-actions');
  if (heroActions && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      pastHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      renderBookingState();
    }).observe(heroActions);
  }
  window.addEventListener('resize', renderBookingState);
  renderBookingState();

  /* 7. Menu mobile lateral */
  const menuOpenBtn = $('#menu-open');
  const menuCloseBtn = $('#menu-close');
  const mobileDrawer = $('#mobile-drawer');
  const mobileBackdrop = $('#mobile-backdrop');

  const openMobileMenu = () => {
    mobileBackdrop.hidden = false;
    requestAnimationFrame(() => {
      mobileBackdrop.classList.add('is-open');
      mobileDrawer.classList.add('is-open');
    });
    mobileDrawer.setAttribute('aria-hidden', 'false');
    menuOpenBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    menuCloseBtn.focus();
  };

  const closeMobileMenu = () => {
    mobileBackdrop.classList.remove('is-open');
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    menuOpenBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    setTimeout(() => {
      if (!mobileDrawer.classList.contains('is-open')) mobileBackdrop.hidden = true;
    }, 380);
  };

  menuOpenBtn.addEventListener('click', openMobileMenu);
  menuCloseBtn.addEventListener('click', closeMobileMenu);
  mobileBackdrop.addEventListener('click', closeMobileMenu);
  $$('a', mobileDrawer).forEach((link) => link.addEventListener('click', closeMobileMenu));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drawer.classList.contains('is-open')) closeDrawer();
      if (mobileDrawer.classList.contains('is-open')) closeMobileMenu();
    }
  });

  /* 8. Status "Aberto agora" no fuso horário de Brasília */
  const initLiveHours = () => {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Sao_Paulo',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      })
        .formatToParts(new Date())
        .map((p) => [p.type, p.value])
    );

    const dayIdx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    const hourFloat = Number(parts.hour) + Number(parts.minute) / 60;
    const schedule = (d) => (d === 6 ? [8, 16] : d >= 2 && d <= 5 ? [9, 18] : null);
    const dayNames = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

    $$('tr[data-days]').forEach((row) => {
      row.classList.toggle('is-today', row.dataset.days.split(' ').includes(String(dayIdx)));
    });

    const today = schedule(dayIdx);
    const statusBox = $('#live-status');
    const statusText = $('#live-status-text');
    const mobileStatus = $('#mobile-status');
    let text = '';
    let isOpen = false;

    if (today && hourFloat >= today[0] && hourFloat < today[1]) {
      text = `Aberto agora · hoje até as ${today[1]}h`;
      isOpen = true;
    } else if (today && hourFloat < today[0]) {
      text = `Abre hoje às ${today[0]}h`;
    } else {
      let offset = 1;
      while (!schedule((dayIdx + offset) % 7)) offset++;
      const nextDay = (dayIdx + offset) % 7;
      text = `Fechado agora · abre ${offset === 1 ? 'amanhã' : dayNames[nextDay]} às ${schedule(nextDay)[0]}h`;
    }

    if (statusBox && statusText) {
      statusText.textContent = text;
      statusBox.classList.toggle('is-open', isOpen);
      statusBox.hidden = false;
    }
    if (mobileStatus) {
      mobileStatus.textContent = text;
    }
  };
  initLiveHours();

  /* 9. Copiar endereço em 1 toque */
  const copyBtn = $('#copy-address');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const addr = copyBtn.dataset.address;
      try {
        await navigator.clipboard.writeText(addr);
        showToast('Endereço copiado para a área de transferência');
      } catch {
        const ta = document.createElement('textarea');
        ta.value = addr;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.append(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('Endereço copiado');
      }
    });
  }

  /* 10. Revelações sutis ao rolar */
  const reveals = $$('[data-reveal]');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  }
})();
