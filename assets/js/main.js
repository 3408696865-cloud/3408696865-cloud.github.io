/* =========================================================
   正美折弯机官网 · 交互脚本
   - 中英双语切换
   - 网站信息配置（config.js）渲染
   - 移动端导航 / 相册灯箱 / 微信二维码弹窗
   - 在线留言：Netlify 原生表单 / 自定义接口 / 复制留言兜底
   ========================================================= */
(function () {
  'use strict';

  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  var defaultConfig = {
    companyZh: 'XXX 有限公司',
    companyEn: 'XXX Co., Ltd.',
    phone: 'XXX-XXXX-XXXX',
    wechat: 'XXX',
    email: 'XXX@XXX.com',
    addressZh: '安徽省 XXX 市 XXX 区 XXX 路 XXX 号',
    addressEn: 'XXX Road, XXX District, XXX City, Anhui, China',
    hoursZh: '周一至周六 8:00–18:00',
    hoursEn: 'Mon–Sat, 8:00–18:00',
    qr: 'assets/img/wechat-qr-placeholder.svg',
    stats: {
      founded: 'XXXX',
      area: 'XXXX',
      staff: 'XX',
      capacity: 'XXX'
    },
    formMode: 'auto',
    formEndpoint: '',
    icp: '',
    siteUrl: ''
  };

  var cfg = Object.assign({}, defaultConfig, window.SITE_CONFIG || {});
  cfg.stats = Object.assign({}, defaultConfig.stats, (window.SITE_CONFIG && window.SITE_CONFIG.stats) || {});

  var state = { lang: 'zh' };
  var lastStatus = null;
  var toastTimer = null;

  var ui = {
    zh: {
      title: '正美折弯机｜安徽正美电液伺服数控折弯机制造',
      desc: '安徽正美专注电液伺服数控折弯机制造。WE67K-130T/4000 机型具备 1300 kN 公称压力、4000 mm 工作台、4+1 轴控制与 ET15 数控系统。整机两年质保，24 小时响应，48 小时到场。',
      langToggle: '切换为英文',
      menuOpen: '打开菜单',
      menuClose: '关闭菜单',
      copied: '已复制',
      copyFail: '复制失败，请手动复制',
      sending: '正在提交…',
      submit: '提交留言',
      success: '留言已提交，感谢您的咨询，我们会尽快与您联系。',
      fallback: '留言内容已复制。请打开微信扫码添加我们，把内容发给我们；也可以直接拨打电话。',
      error: '提交失败，请稍后重试，或直接拨打电话 / 添加微信。'
    },
    en: {
      title: 'Zhengmei Press Brakes | Anhui Zhengmei Electro-hydraulic Servo CNC Press Brake Manufacturer',
      desc: 'Anhui Zhengmei manufactures electro-hydraulic servo CNC press brakes. The WE67K-130T/4000 offers 1300 kN nominal force, a 4000 mm bed, 4+1-axis control and the ET15 CNC system, backed by a 2-year warranty, 24-hour response and 48-hour on-site service.',
      langToggle: 'Switch to Chinese',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
      copied: 'Copied',
      copyFail: 'Copy failed — please copy manually',
      sending: 'Sending…',
      submit: 'Send Enquiry',
      success: 'Thank you — your enquiry has been sent. We will contact you shortly.',
      fallback: 'Your message has been copied. Scan the WeChat QR code to send it to us, or call us directly.',
      error: 'Submission failed. Please try again, or call us / add us on WeChat.'
    }
  };

  function getPath(obj, path) {
    if (!path) return undefined;
    return path.split('.').reduce(function (acc, part) {
      if (acc === undefined || acc === null) return undefined;
      return acc[part];
    }, obj);
  }

  function applyConfig() {
    $$('[data-config]').forEach(function (el) {
      var val = getPath(cfg, el.getAttribute('data-config'));
      if (val !== undefined && val !== null) el.textContent = String(val);
      // 工厂数据留空或还是 XXXX 占位时，自动隐藏该项，避免正式上线出现 XXXX。
      var fact = el.closest ? el.closest('.fact') : null;
      if (fact) fact.hidden = !String(val || '').trim() || /^x+$/i.test(String(val || '').trim());
    });

    // 全部工厂数据都没填时，连空白外框一起隐藏。
    $$('.facts').forEach(function (facts) {
      facts.hidden = !facts.querySelector('.fact:not([hidden])');
    });

    $$('[data-config-zh]').forEach(function (el) {
      var key = el.getAttribute(state.lang === 'zh' ? 'data-config-zh' : 'data-config-en');
      if (!key) {
        el.textContent = '';
        return;
      }
      var val = getPath(cfg, key);
      el.textContent = val === undefined || val === null ? '' : String(val);
    });

    $$('[data-href]').forEach(function (el) {
      var kind = el.getAttribute('data-href');
      var href = '#contact';
      if (kind === 'phone') {
        var rawPhone = String(cfg.phone || '');
        if (rawPhone && !/x/i.test(rawPhone)) {
          var digits = rawPhone.replace(/[^\d+]/g, '');
          if (digits) href = 'tel:' + digits;
        }
      } else if (kind === 'email') {
        var rawEmail = String(cfg.email || '');
        if (rawEmail && !/x/i.test(rawEmail)) href = 'mailto:' + rawEmail;
      }
      el.setAttribute('href', href);
    });

    $$('[data-src]').forEach(function (el) {
      if (el.getAttribute('data-src') === 'qr' && cfg.qr) {
        el.setAttribute('src', cfg.qr);
      }
    });

    var icpLink = $('#icp-link');
    if (icpLink) {
      var icp = String(cfg.icp || '').trim();
      icpLink.hidden = !icp;
      if (icp) icpLink.setAttribute('href', 'https://beian.miit.gov.cn/');
    }
  }

  function setStatus(key, type) {
    var el = $('#form-status');
    if (!el) return;
    if (!key) {
      el.textContent = '';
      el.className = 'form-status';
      lastStatus = null;
      return;
    }
    lastStatus = { key: key, type: type };
    el.textContent = ui[state.lang][key] || key;
    el.className = 'form-status is-visible ' + (type || '');
  }

  function setMenu(open) {
    document.body.classList.toggle('nav-open', open);
    var btn = $('#menu-toggle');
    if (btn) {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', ui[state.lang][open ? 'menuClose' : 'menuOpen']);
    }
  }

  function applyLang(lang, persist) {
    state.lang = lang === 'en' ? 'en' : 'zh';
    var html = document.documentElement;
    html.lang = state.lang === 'zh' ? 'zh-CN' : 'en';

    $$('[data-zh]').forEach(function (el) {
      var val = el.getAttribute(state.lang === 'zh' ? 'data-zh' : 'data-en');
      if (val !== null) el.textContent = val;
    });

    ['alt', 'aria', 'title', 'placeholder'].forEach(function (attr) {
      $$('[data-zh-' + attr + ']').forEach(function (el) {
        var val = el.getAttribute(state.lang === 'zh' ? 'data-zh-' + attr : 'data-en-' + attr);
        if (val !== null) el.setAttribute(attr, val);
      });
    });

    document.title = ui[state.lang].title;

    var metaDesc = $('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', ui[state.lang].desc);
    var ogTitle = $('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', ui[state.lang].title);
    var ogDesc = $('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', ui[state.lang].desc);

    var toggle = $('#lang-toggle');
    if (toggle) {
      toggle.textContent = state.lang === 'zh' ? 'EN' : '中文';
      toggle.setAttribute('aria-label', ui[state.lang].langToggle);
      toggle.setAttribute('title', ui[state.lang].langToggle);
    }

    applyConfig();

    var menuBtn = $('#menu-toggle');
    if (menuBtn) {
      var isOpen = document.body.classList.contains('nav-open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.setAttribute('aria-label', ui[state.lang][isOpen ? 'menuClose' : 'menuOpen']);
    }

    if (lastStatus) setStatus(lastStatus.key, lastStatus.type);

    if (persist) {
      try {
        localStorage.setItem('zm-lang', state.lang);
      } catch (err) {
        /* ignore storage errors (private mode etc.) */
      }
    }

    document.dispatchEvent(new CustomEvent('zm:lang'));
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  }

  function showToast(message) {
    var toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2200);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        /* fall through to legacy copy */
      }
    }
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  function initHeader() {
    var header = $('.site-header');
    if (header) {
      var onScroll = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    var btn = $('#menu-toggle');
    if (!btn) return;

    btn.addEventListener('click', function () {
      setMenu(!document.body.classList.contains('nav-open'));
    });

    $$('.nav a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && document.body.classList.contains('nav-open')) {
        setMenu(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && document.body.classList.contains('nav-open')) {
        setMenu(false);
      }
    });
  }

  function initReveal() {
    var items = $$('.reveal');
    if (!items.length) return;

    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      items.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    items.forEach(function (el) {
      var parent = el.parentElement;
      if (
        parent &&
        (parent.classList.contains('adv-grid') ||
          parent.classList.contains('gallery-grid') ||
          parent.classList.contains('specs') ||
          parent.classList.contains('warranty-band'))
      ) {
        var index = Array.prototype.indexOf.call(parent.children, el);
        el.style.setProperty('--reveal-delay', Math.min(index, 5) * 60 + 'ms');
      }
      io.observe(el);
    });
  }

  function initDialogs() {
    $$('[data-open-qr]').forEach(function (el) {
      el.addEventListener('click', function (event) {
        event.preventDefault();
        openDialog($('#qr-dialog'));
      });
    });

    document.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || typeof target.closest !== 'function') return;

      var closeBtn = target.closest('[data-close-dialog]');
      if (closeBtn) {
        closeDialog(closeBtn.closest('dialog'));
        return;
      }

      if (target.tagName === 'DIALOG') {
        var rect = target.getBoundingClientRect();
        var inside =
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom;
        if (!inside) closeDialog(target);
      }
    });
  }

  function initLightbox() {
    var lightbox = $('#lightbox');
    var items = $$('.gallery-item');
    if (!lightbox || !items.length) return;

    var lbImg = $('#lb-img');
    var lbCaption = $('#lb-caption');
    var lbCount = $('#lb-count');
    var index = 0;

    function captionOf(item) {
      return item.getAttribute('data-caption-' + state.lang) || '';
    }

    function show(i) {
      index = (i + items.length) % items.length;
      var item = items[index];
      var img = item.querySelector('img');
      if (lbImg && img) {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
      }
      if (lbCaption) lbCaption.textContent = captionOf(item);
      if (lbCount) lbCount.textContent = index + 1 + ' / ' + items.length;
    }

    items.forEach(function (item, i) {
      item.addEventListener('click', function () {
        show(i);
        openDialog(lightbox);
      });
    });

    $$('[data-lb-prev]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        show(index - 1);
      });
    });
    $$('[data-lb-next]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        show(index + 1);
      });
    });

    lightbox.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        show(index - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        show(index + 1);
      }
    });

    document.addEventListener('zm:lang', function () {
      if (lightbox.open) show(index);
    });
  }

  function initCopy() {
    document.addEventListener('click', async function (event) {
      var target = event.target;
      if (!target || typeof target.closest !== 'function') return;
      var btn = target.closest('[data-copy]');
      if (!btn) return;
      event.preventDefault();

      var kind = btn.getAttribute('data-copy');
      var value = kind === 'wechat' ? cfg.wechat : kind === 'phone' ? cfg.phone : '';
      if (!value) return;

      var ok = await copyToClipboard(String(value));
      showToast(ok ? ui[state.lang].copied + ': ' + value : ui[state.lang].copyFail);
    });
  }

  function initForm() {
    var form = $('#contact-form');
    if (!form) return;
    var submitBtn = $('#submit-btn');

    function setBusy(busy) {
      if (!submitBtn) return;
      submitBtn.disabled = busy;
      submitBtn.textContent = busy ? ui[state.lang].sending : ui[state.lang].submit;
    }

    function readPayload() {
      var fd = new FormData(form);
      var subjectSelect = form.querySelector('select[name="subject"]');
      var subject =
        subjectSelect && subjectSelect.selectedIndex >= 0
          ? String(subjectSelect.options[subjectSelect.selectedIndex].textContent || '').trim()
          : '';
      return {
        fd: fd,
        data: {
          name: String(fd.get('name') || '').trim(),
          phone: String(fd.get('phone') || '').trim(),
          company: String(fd.get('company') || '').trim(),
          subject: subject,
          message: String(fd.get('message') || '').trim(),
          page: location.href,
          time: new Date().toISOString()
        }
      };
    }

    function useCopyFallback(payload) {
      var text =
        state.lang === 'zh'
          ? [
              '【正美官网留言】',
              '称呼：' + payload.name,
              '电话：' + payload.phone,
              '公司：' + (payload.company || '-'),
              '咨询类型：' + (payload.subject || '-'),
              '需求：' + payload.message
            ].join('\n')
          : [
              '[Zhengmei website enquiry]',
              'Name: ' + payload.name,
              'Phone: ' + payload.phone,
              'Company: ' + (payload.company || '-'),
              'Enquiry: ' + (payload.subject || '-'),
              'Requirements: ' + payload.message
            ].join('\n');

      copyToClipboard(text).then(function (ok) {
        setStatus(ok ? 'fallback' : 'error', ok ? 'warn' : 'err');
        // 即使自动复制被浏览器拦截，也打开二维码弹窗，方便用户直接加微信发送。
        openDialog($('#qr-dialog'));
      });
    }

    form.addEventListener('submit', async function (event) {
      var mode = String(cfg.formMode || 'auto').toLowerCase();
      var endpoint = String(cfg.formEndpoint || '').trim();
      var useEndpoint = Boolean(endpoint) && mode !== 'netlify';

      event.preventDefault();

      if (mode === 'endpoint' && !endpoint) {
        setStatus('error', 'err');
        return;
      }

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var result = readPayload();
      var fd = result.fd;
      var payload = result.data;
      if (fd.get('bot-field')) return;

      if (useEndpoint) {
        setBusy(true);
        setStatus(null);
        try {
          var body = Object.assign({}, payload, { _subject: '官网留言 - ' + (payload.name || '') });
          var res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(body)
          });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          form.reset();
          setBusy(false);
          setStatus('success', 'ok');
        } catch (err) {
          setBusy(false);
          setStatus('error', 'err');
        }
        return;
      }

      // 没有自定义接口时：优先按 Netlify Forms 的 AJAX 方式提交；
      // 部署到 Netlify（含自定义域名）会自动收单，其它平台失败则回退为
      // “复制留言 + 打开微信二维码”，不会丢单。
      setBusy(true);
      setStatus(null);
      try {
        var formBody = new URLSearchParams(fd).toString();
        var netlifyRes = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formBody
        });
        if (!netlifyRes.ok) throw new Error('HTTP ' + netlifyRes.status);
        form.reset();
        setBusy(false);
        setStatus('success', 'ok');
      } catch (err) {
        setBusy(false);
        if (mode === 'netlify') {
          setStatus('error', 'err');
        } else {
          useCopyFallback(payload);
        }
      }
    });
  }

  function initYear() {
    var year = String(new Date().getFullYear());
    $$('.js-year').forEach(function (el) {
      el.textContent = year;
    });
  }

  function init() {
    initHeader();
    initReveal();
    initDialogs();
    initLightbox();
    initCopy();
    initForm();
    initYear();

    var toggle = $('#lang-toggle');
    if (toggle) {
      toggle.addEventListener('click', function () {
        applyLang(state.lang === 'zh' ? 'en' : 'zh', true);
      });
    }

    var params = new URLSearchParams(location.search);
    var paramLang = params.get('lang');
    var saved = null;
    try {
      saved = localStorage.getItem('zm-lang');
    } catch (err) {
      saved = null;
    }
    var initial = paramLang === 'en' || paramLang === 'zh' ? paramLang : saved === 'en' ? 'en' : 'zh';
    applyLang(initial, false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
