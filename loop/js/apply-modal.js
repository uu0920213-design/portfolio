/* ==========================================================================
   apply-modal.js
   클래스 신청 모달
   - .lineup-list .class-card 클릭 (기존 카드)        → 신청서(step: form) 바로 열기
   - header a[href="#register"] (상단 '클래스신청')  → 클래스 선택(step: select)부터 열기
   ※ 기존 index.html 마크업/ main2.css는 수정하지 않음
   기존 스크립트와 변수명이 겹치지 않도록 즉시실행함수로 감쌈
========================================================================== */
(function () {
    const modal = document.getElementById('applyModal');
    if (!modal) return;

    const CLASSES = {
        'seoul-full': { name: 'SEOUL FULL', des: '12주 풀코스 집중 훈련' },
        'seoul-half': { name: 'SEOUL HALF + 10K', des: '하프 및 10K 스피드 훈련' },
        'busan':      { name: 'BUSAN 통합', des: '부산지역 통합 클래스' },
    };

    const dialog    = modal.querySelector('.apply-dialog');
    const body      = modal.querySelector('.apply-body');
    const title     = modal.querySelector('#applyTitle');
    const labelEl   = modal.querySelector('.apply-label');
    const steps     = modal.querySelectorAll('.apply-step');
    const form      = modal.querySelector('#applyForm');
    const chosen    = modal.querySelector('.apply-chosen');
    const classInput = form.querySelector('input[name="class"]');
    const backBtn   = modal.querySelector('.apply-back');
    const summary   = modal.querySelector('.apply-done-summary');

    let startedFromSelect = false;
    let lastFocus = null;

    /* ---------- 화면 전환 ---------- */
    function showStep(name) {
        steps.forEach((s) => s.classList.toggle('is-active', s.dataset.step === name));
        body.scrollTop = 0;

        if (name === 'select') {
            labelEl.textContent = 'CLASS APPLY';
            title.textContent = '신청할 클래스를 선택해 주세요';
        } else if (name === 'form') {
            labelEl.textContent = 'LOOP RUN CLUB 4기';
            title.textContent = '클래스 신청서';
        } else {
            labelEl.textContent = 'COMPLETE';
            title.textContent = '신청이 접수되었습니다';
        }
        // 클래스 선택에서 들어온 신청서에서만 '뒤로' 버튼 노출
        modal.classList.toggle('has-back', name === 'form' && startedFromSelect);
    }

    function setClass(key) {
        const info = CLASSES[key];
        if (!info) return;
        classInput.value = info.name;
        chosen.textContent = info.name;
    }

    /* ---------- 열기 / 닫기 ---------- */
    function open(key) {
        lastFocus = document.activeElement;
        resetForm();

        if (key && CLASSES[key]) {
            startedFromSelect = false;
            setClass(key);
            showStep('form');
        } else {
            startedFromSelect = true;
            showStep('select');
        }

        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.documentElement.classList.add('apply-lock');
        setTimeout(() => dialog.focus(), 50);
    }

    function close() {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.documentElement.classList.remove('apply-lock');
        if (lastFocus) lastFocus.focus();
    }

    function resetForm() {
        form.reset();
        form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    }

    /* ---------- 트리거 연결 ---------- */
    // 1) 클래스 카드 (SEOUL FULL / SEOUL HALF + 10K / BUSAN 통합)
    //    기존 HTML을 수정하지 않도록, 카드 제목 텍스트로 어떤 클래스인지 찾음
    const TITLE_TO_KEY = {};
    Object.keys(CLASSES).forEach((k) => { TITLE_TO_KEY[CLASSES[k].name] = k; });

    document.querySelectorAll('.lineup-list .class-card').forEach((card) => {
        const titleEl = card.querySelector('.class-card-tit');
        const key = titleEl && TITLE_TO_KEY[titleEl.textContent.trim()];
        if (!key) return;

        // 키보드 접근성 (HTML 파일은 그대로 두고 실행 시에만 속성 부여)
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');

        card.addEventListener('click', () => open(key));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                open(key);
            }
        });
    });

    // 2) 상단 메뉴 '클래스신청' (PC + 모바일) — 기존 href="#register" 버튼
    document.querySelectorAll('header a[href="#register"]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();

            // 모바일 메뉴가 열려 있으면 먼저 닫기 (기존 메뉴 스크립트와 동일한 클래스 해제)
            const menuBtn = document.querySelector('.menu-btn');
            const moBox = document.querySelector('.mo-navi-box');
            if (menuBtn && menuBtn.classList.contains('is-open')) {
                menuBtn.classList.remove('is-open');
                moBox && moBox.classList.remove('is-open');
                document.body.classList.remove('menu-open');
            }
            open();
        });
    });

    // 3) 모달 내부: 클래스 선택
    modal.querySelectorAll('.apply-class-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            setClass(btn.dataset.class);
            showStep('form');
        });
    });

    backBtn.addEventListener('click', () => showStep('select'));
    modal.querySelectorAll('[data-apply-close]').forEach((el) => el.addEventListener('click', close));

    document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('is-open')) return;
        if (e.key === 'Escape') close();

        // 포커스 트랩
        if (e.key === 'Tab') {
            const focusables = [...dialog.querySelectorAll('button, input, a[href]')]
                .filter((el) => el.offsetParent !== null);
            if (!focusables.length) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    });

    /* ---------- 입력값 정리 ---------- */
    form.birth.addEventListener('input', () => {
        form.birth.value = form.birth.value.replace(/\D/g, '').slice(0, 6);
    });
    form.phone.addEventListener('input', () => {
        form.phone.value = form.phone.value.replace(/\D/g, '').slice(0, 11);
    });
    form.insta.addEventListener('blur', () => {
        const v = form.insta.value.trim();
        if (v && !v.startsWith('@')) form.insta.value = '@' + v;
    });

    /* ---------- 유효성 검사 ---------- */
    const RULES = {
        name:   (v) => v.trim().length >= 2,
        gender: (v) => !!v,
        birth:  (v) => /^\d{6}$/.test(v),
        phone:  (v) => /^01\d{8,9}$/.test(v),
        size:   (v) => !!v,
        insta:  (v) => /^@?[A-Za-z0-9._]{1,30}$/.test(v.trim()),
    };

    function validate() {
        let firstInvalid = null;

        Object.keys(RULES).forEach((key) => {
            const field = form.querySelector(`[data-field="${key}"]`);
            const ok = RULES[key](new FormData(form).get(key) || '');
            field.classList.toggle('is-invalid', !ok);
            if (!ok && !firstInvalid) firstInvalid = field;
        });

        const agree = form.querySelector('.apply-agree');
        agree.classList.toggle('is-invalid', !form.agree.checked);
        if (!form.agree.checked && !firstInvalid) firstInvalid = agree;

        if (firstInvalid) {
            firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const input = firstInvalid.querySelector('input');
            input && input.focus({ preventScroll: true });
            return false;
        }
        return true;
    }

    // 입력 시 에러 해제
    form.addEventListener('input', (e) => {
        const field = e.target.closest('[data-field]');
        if (field) field.classList.remove('is-invalid');
        if (e.target.name === 'agree') form.querySelector('.apply-agree').classList.remove('is-invalid');
    });

    /* ---------- 제출 ---------- */
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validate()) return;

        const data = Object.fromEntries(new FormData(form).entries());

        // TODO: 실제 접수 처리 (예: 구글폼/Apps Script, 서버 API 등)로 data를 전송하세요.
        // fetch('/api/apply', { method: 'POST', body: JSON.stringify(data) });

        const rows = [
            ['클래스', data.class],
            ['성함', data.name],
            ['연락처', data.phone.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3')],
            ['상의 사이즈', data.size],
        ];
        summary.innerHTML = rows
            .map(([k, v]) => `<div><dt>${k}</dt><dd>${escapeHtml(v)}</dd></div>`)
            .join('');

        showStep('done');
    });

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, (c) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
        }[c]));
    }
})();
