/* ==========================================================================
   摩擦接合用スタッドボルト研究会 共通スクリプト
   全ページ共通で読み込まれます。各ページ固有の処理も、対象要素が
   存在するときだけ動くようにしてあるので、1ファイルで問題ありません。
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. スマホ用ハンバーガーメニューの開閉
     ------------------------------------------------------------------ */
  var hamburger = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.addEventListener('click', function () {
      var isOpen = mobileMenu.classList.toggle('open');
      // アイコンの切り替えは CSS (.hamburger.is-open) 側で行う
      hamburger.classList.toggle('is-open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------------------
     2. スクロールに合わせたフェードイン表示（.reveal）
     ------------------------------------------------------------------ */
  var revealItems = document.querySelectorAll('.reveal');
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealItems.length) {
    if (prefersReduced || !('IntersectionObserver' in window)) {
      // アニメーションを好まない設定・非対応ブラウザでは最初から表示
      Array.prototype.forEach.call(revealItems, function (el) {
        el.classList.add('in');
      });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });

      Array.prototype.forEach.call(revealItems, function (el) {
        io.observe(el);
      });
    }
  }

  /* ------------------------------------------------------------------
     3. 施工事例ページ：サムネイルをクリックしてメイン写真を切り替え
        （worka.html / workb.html / workc.html でのみ動作）
     ------------------------------------------------------------------ */
  var mainImg = document.getElementById('mainImg');
  var mainCaption = document.getElementById('mainCaption');
  var thumbs = document.querySelectorAll('.work-thumb');

  if (mainImg && thumbs.length) {
    Array.prototype.forEach.call(thumbs, function (btn) {
      btn.addEventListener('click', function () {
        Array.prototype.forEach.call(thumbs, function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');

        var img = btn.querySelector('img');
        if (img) {
          mainImg.src = img.getAttribute('data-full') || img.src;
          mainImg.alt = img.alt;
        }
        if (mainCaption) {
          // textContent なので、値がHTMLとして解釈されることはありません
          mainCaption.textContent = btn.getAttribute('data-caption') || '';
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     4. 資料ダウンロードフォームの出し分け
        （download-form.html でのみ動作）
        URLの ?doc= の値は、下記 DOCS に定義したものだけを受け付けます。
     ------------------------------------------------------------------ */
  var dlFrame = document.getElementById('dlFormFrame');

  if (dlFrame) {
    var DOCS = {
      catalog: {
        name: 'カタログ',
        form: 'https://docs.google.com/forms/d/e/1FAIpQLSd3x-mPwaFRWJ7bkYz-P_41s5ILUlvMW8s80McG2ee52lxXhg/viewform?embedded=true'
      },
      gijutsu: {
        name: '技術資料',
        form: 'https://docs.google.com/forms/d/e/1FAIpQLSeaAwJjTINU3RhYjCA6dSEZ7EgUWWW2AX7CB5UudkKIMJ1sog/viewform?embedded=true'
      }
    };
    // 旧リンク（?doc=pamphlet / ?doc=manual）も受け付ける
    var ALIAS = { pamphlet: 'catalog', manual: 'gijutsu' };
    var has = function (obj, key) {
      return Object.prototype.hasOwnProperty.call(obj, key);
    };

    var key = new URLSearchParams(location.search).get('doc') || 'gijutsu';
    if (has(ALIAS, key)) { key = ALIAS[key]; }

    // 定義済みのキー以外はすべて既定値（技術資料）にフォールバック
    var doc = has(DOCS, key) ? DOCS[key] : DOCS.gijutsu;

    var targetName = document.getElementById('targetName');
    if (targetName) { targetName.textContent = doc.name; }
    dlFrame.src = doc.form;

    // iPhoneのSafariなどで埋め込みが空白になる場合の予備リンク
    var dlLink = document.getElementById('dlFormLink');
    if (dlLink) { dlLink.setAttribute('href', doc.form.replace(/\?embedded=true$/, '')); }
  }

  /* ------------------------------------------------------------------
     5. 「技能認定」ページへのリンクを全ページに追加（2026年12月 追加）
        上部メニュー・スマホ用メニュー・フッターの「施工事例」の右に
        「技能認定」を差し込む。HTMLを1ページずつ直さなくて済むように
        ここでまとめて行う。すでにリンクがあるページ（certification.html）
        では何もしない。news/ 配下のページでは ../ 付きのパスになる。
     ------------------------------------------------------------------ */
  var CERT_PAGE = 'certification.html';
  var CERT_LABEL = '技能認定';
  var isCertPage = /(^|\/)certification\.html$/.test(location.pathname);

  [
    { box: '.nav-links', link: 'nav-link' },
    { box: '#mobileMenu', link: 'mobile-link' },
    { box: '.footer-links', link: 'footer-link' }
  ].forEach(function (t) {
    var box = document.querySelector(t.box);
    if (!box) { return; }
    var links = box.querySelectorAll('a.' + t.link);
    var projects = null;
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href') || '';
      if (/(^|\/)certification\.html$/.test(href)) { return; } // 既にある
      if (/(^|\/)projects\.html$/.test(href)) { projects = links[i]; }
    }
    if (!projects) { return; }

    var a = document.createElement('a');
    a.className = t.link + (isCertPage && t.link === 'nav-link' ? ' active' : '');
    a.setAttribute('href', projects.getAttribute('href').replace(/projects\.html$/, CERT_PAGE));
    a.textContent = CERT_LABEL;
    projects.parentNode.insertBefore(a, projects.nextSibling);
  });

  /* ------------------------------------------------------------------
     6. 「トップに戻る」ボタン（2026年12月 追加）
        少しスクロールすると画面右下に表示され、押すとページ先頭へ戻る。
        ボタンはここで作るので、各ページのHTMLには何も書かなくてよい。
     ------------------------------------------------------------------ */
  var toTop = document.createElement('button');
  toTop.type = 'button';
  toTop.className = 'back-to-top';
  toTop.setAttribute('aria-label', 'ページの先頭へ戻る');
  toTop.setAttribute('title', 'ページの先頭へ戻る');
  toTop.innerHTML =
    '<svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 15l7-7 7 7"/></svg>' +
    '<span class="back-to-top-label">TOP</span>';
  document.body.appendChild(toTop);

  var toTopTicking = false;
  var updateToTop = function () {
    toTop.classList.toggle('is-visible', window.pageYOffset > 400);
    toTopTicking = false;
  };
  window.addEventListener('scroll', function () {
    if (!toTopTicking) {
      toTopTicking = true;
      window.requestAnimationFrame(updateToTop);
    }
  }, { passive: true });
  updateToTop();

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  /* ------------------------------------------------------------------
     7. 試験申込ページ：同意するまで「Web申込」ボタンを押せなくする（2026年12月 追加）
        ① 「個人情報・免責事項・著作権」のリンクを開く → チェックボックスが押せる
        ② チェックする → Web申込ボタンが押せる
        apply.html にだけ該当の要素があるので、ほかのページでは何もしない。
     ------------------------------------------------------------------ */
  var consentLink = document.getElementById('apply-consent-link');
  var consentCheck = document.getElementById('apply-consent-check');
  var consentHint = document.getElementById('apply-consent-hint');
  var webBtn = document.getElementById('apply-web-btn');
  if (consentLink && consentCheck && webBtn) {
    var formHref = webBtn.getAttribute('href');
    var OPENED_KEY = 'fjsb-consent-opened';
    var wasOpened = false;
    try { wasOpened = window.sessionStorage.getItem(OPENED_KEY) === '1'; } catch (e) { wasOpened = false; }

    var setButton = function () {
      if (consentCheck.checked) {
        webBtn.setAttribute('href', formHref);
        webBtn.classList.remove('is-locked');
        webBtn.removeAttribute('aria-disabled');
        webBtn.removeAttribute('title');
      } else {
        webBtn.removeAttribute('href');           // href が無いと押せない・Tabでも止まらない
        webBtn.classList.add('is-locked');
        webBtn.setAttribute('aria-disabled', 'true');
        webBtn.setAttribute('title', '上の「内容を確認し、同意します」にチェックすると押せます');
      }
    };
    var enableCheck = function () {
      consentCheck.disabled = false;
      if (consentHint) consentHint.hidden = true;
    };

    consentCheck.checked = false;
    consentCheck.disabled = !wasOpened;
    if (consentHint) consentHint.hidden = wasOpened;
    setButton();

    // 個人情報ページはポップアップ（<dialog>）で表示する。使えないブラウザでは、同じタブで開く（8. の「試験申込に戻る」で戻れる）
    var dialog = document.getElementById('privacy-dialog');
    var frame = document.getElementById('privacy-dialog-frame');
    var canDialog = !!(dialog && frame && typeof dialog.showModal === 'function') && window.location.protocol !== 'file:';  // PC内のファイルを直接開いたときは iframe が使えないため同じタブで開く
    consentLink.addEventListener('click', function (ev) {
      try { window.sessionStorage.setItem(OPENED_KEY, '1'); } catch (e) { /* 保存できなくても続行 */ }
      enableCheck();
      if (!canDialog) return;
      ev.preventDefault();
      if (frame.getAttribute('src') === 'about:blank') frame.setAttribute('src', 'privacy.html?embed=1');
      dialog.showModal();
      document.documentElement.classList.add('is-dialog-open');
    });
    if (canDialog) {
      var closeDialog = function () { dialog.close(); };
      Array.prototype.forEach.call(dialog.querySelectorAll('[data-close]'), function (btn) {
        btn.addEventListener('click', closeDialog);
      });
      dialog.addEventListener('click', function (ev) { if (ev.target === dialog) closeDialog(); });  // 外側（暗い部分）を押しても閉じる
      dialog.addEventListener('close', function () {
        document.documentElement.classList.remove('is-dialog-open');
        consentCheck.focus();
      });
    }
    consentLink.addEventListener('auxclick', function () {  // ホイールクリックで開いた場合も同じ扱い
      try { window.sessionStorage.setItem(OPENED_KEY, '1'); } catch (e) { /* 保存できなくても続行 */ }
      enableCheck();
    });
    consentCheck.addEventListener('change', setButton);
  }
  /* ------------------------------------------------------------------
     8. 個人情報ページ：ポップアップ内では本文だけ表示。ポップアップが使えず同じタブで来たときは「試験申込に戻る」ボタンを出す（2026年12月 追加）
        apply.html の同意リンクは同じタブで privacy.html?from=apply を開く。
        戻ると、7. の sessionStorage により「同意します」にチェックできる状態になっている。
     ------------------------------------------------------------------ */
  // ポップアップ（iframe）の中で表示されたときは、ヘッダー・フッターなどを隠して本文だけにする
  var isEmbed = /[?&]embed=1(&|$)/.test(window.location.search);
  if (isEmbed) document.documentElement.classList.add('is-embed');
  var fromApply = false;
  try { fromApply = new URLSearchParams(window.location.search).get('from') === 'apply'; } catch (e) { fromApply = /[?&]from=apply(&|$)/.test(window.location.search); }
  var privacyBox = document.querySelector('.privacy-page .container-narrow');
  if (fromApply && !isEmbed && privacyBox) {
    var makeReturn = function (extraClass) {
      var bar = document.createElement('div');
      bar.className = 'return-bar ' + extraClass;
      var a = document.createElement('a');
      a.className = 'return-btn';
      a.href = 'apply.html#web-form';
      a.innerHTML = '<svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>試験申込に戻る';
      bar.appendChild(a);
      return bar;
    };
    var note = document.createElement('p');
    note.className = 'return-note';
    note.textContent = '内容をご確認のうえ、「試験申込に戻る」を押して、申込ページで「内容を確認し、同意します」にチェックしてください。';
    var topBar = makeReturn('return-bar-top');
    topBar.insertBefore(note, topBar.firstChild);
    privacyBox.insertBefore(topBar, privacyBox.firstChild);
    privacyBox.appendChild(makeReturn('return-bar-bottom'));
  }
})();
