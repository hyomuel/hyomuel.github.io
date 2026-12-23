(function () {
    'use strict';

    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var header = document.getElementById('siteHeader');
    var nav = document.getElementById('primaryNav');
    var navToggle = document.getElementById('navToggle');
    var progress = document.getElementById('scrollProgress');

    /* ---------- 모바일 메뉴 ---------- */

    function closeMenu() {
        if (!nav || !navToggle) return;
        nav.classList.remove('is-open');
        navToggle.classList.remove('is-active');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', '메뉴 열기');
        document.body.classList.remove('menu-open');
    }

    if (nav && navToggle) {
        navToggle.addEventListener('click', function () {
            var isOpen = nav.classList.toggle('is-open');
            navToggle.classList.toggle('is-active', isOpen);
            navToggle.setAttribute('aria-expanded', String(isOpen));
            navToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
            document.body.classList.toggle('menu-open', isOpen);
        });

        nav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') closeMenu();
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 900) closeMenu();
        });
    }

    /* ---------- 헤더 상태 & 스크롤 진행률 ---------- */

    var ticking = false;

    function onScrollFrame() {
        var y = window.scrollY || window.pageYOffset || 0;

        if (header) {
            header.classList.toggle('is-scrolled', y > 24);
        }

        if (progress) {
            var doc = document.documentElement;
            var max = doc.scrollHeight - window.innerHeight;
            var ratio = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
            progress.style.transform = 'scaleX(' + ratio + ')';
        }

        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(onScrollFrame);
    }, { passive: true });

    onScrollFrame();

    /* ---------- 스크롤 등장 애니메이션 ---------- */

    // 그리드 안의 형제 요소들은 자동으로 순차 등장하도록 지연 부여
    document.querySelectorAll('.pillars, .work__grid, .toolbox__list').forEach(function (group) {
        Array.prototype.forEach.call(group.querySelectorAll('.reveal'), function (el, index) {
            if (!el.style.getPropertyValue('--delay')) {
                el.style.setProperty('--delay', (index * 90) + 'ms');
            }
        });
    });

    var revealEls = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        var revealObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

        revealEls.forEach(function (el) {
            revealObserver.observe(el);
        });
    } else {
        revealEls.forEach(function (el) {
            el.classList.add('is-visible');
        });
    }

    /* ---------- 숫자 카운트 애니메이션 ---------- */

    var statNumbers = document.querySelectorAll('.stat-number[data-target]');

    function animateCount(el) {
        var target = parseInt(el.getAttribute('data-target'), 10);
        if (isNaN(target)) return;

        if (prefersReducedMotion) {
            el.textContent = String(target);
            return;
        }

        var duration = 1400;
        var startTime = null;

        function step(now) {
            if (startTime === null) startTime = now;
            var progressRatio = Math.min((now - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progressRatio, 3);
            el.textContent = String(Math.round(target * eased));

            if (progressRatio < 1) {
                requestAnimationFrame(step);
            }
        }

        requestAnimationFrame(step);
    }

    if (statNumbers.length && 'IntersectionObserver' in window) {
        if (!prefersReducedMotion) {
            statNumbers.forEach(function (el) {
                el.textContent = '0';
            });
        }

        var statObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        statNumbers.forEach(function (el) {
            statObserver.observe(el);
        });
    }

    /* ---------- 현재 섹션 네비게이션 표시 ---------- */

    var sections = document.querySelectorAll('main section[id]');
    var navLinks = document.querySelectorAll('.nav__link');

    function setActiveNav(id) {
        navLinks.forEach(function (link) {
            var href = link.getAttribute('href') || '';
            if (href.charAt(0) !== '#') return;
            link.classList.toggle('is-active', href === '#' + id);
        });
    }

    if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
        var sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    setActiveNav(entry.target.id);
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

        sections.forEach(function (section) {
            sectionObserver.observe(section);
        });
    }

    /* ---------- 서울 시간 (KST) ---------- */

    var clockEl = document.getElementById('kstClock');

    if (clockEl) {
        var formatter = null;

        try {
            formatter = new Intl.DateTimeFormat('en-GB', {
                timeZone: 'Asia/Seoul',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hourCycle: 'h23'
            });
        } catch (error) {
            formatter = null;
        }

        if (formatter) {
            var updateClock = function () {
                clockEl.textContent = formatter.format(new Date());
            };

            updateClock();
            setInterval(updateClock, 1000);
        }
    }

    /* ---------- 푸터 연도 ---------- */

    var yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    /* ---------- 알림 ---------- */

    function showNotification(message, type) {
        var notification = document.createElement('div');
        notification.className = 'notification notification--' + (type || 'info');
        notification.setAttribute('role', 'status');
        notification.textContent = message;
        document.body.appendChild(notification);

        requestAnimationFrame(function () {
            notification.classList.add('is-visible');
        });

        setTimeout(function () {
            notification.classList.remove('is-visible');
            setTimeout(function () {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 350);
        }, 3200);
    }

    /* ---------- 연락처 폼 ---------- */

    var form = document.getElementById('contactForm');

    if (form) {
        var submitBtn = form.querySelector('button[type="submit"]');
        var submitHTML = submitBtn ? submitBtn.innerHTML : '';
        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        function setError(field, message) {
            var errorEl = document.getElementById(field.id + '-error');

            if (errorEl) {
                errorEl.textContent = message || '';
            }

            field.classList.toggle('is-invalid', Boolean(message));

            if (message) {
                field.setAttribute('aria-invalid', 'true');
            } else {
                field.removeAttribute('aria-invalid');
            }
        }

        function validateField(field) {
            var value = field.value.trim();

            if (!value) {
                setError(field, field.name === 'message' ? '메시지를 입력해주세요.' : '필수 항목입니다.');
                return false;
            }

            if (field.name === 'email' && !emailRegex.test(value)) {
                setError(field, '올바른 이메일 형식을 입력해주세요.');
                return false;
            }

            setError(field, '');
            return true;
        }

        var fields = form.querySelectorAll('input:not([type="hidden"]), textarea');

        fields.forEach(function (field) {
            field.addEventListener('blur', function () {
                validateField(field);
            });

            field.addEventListener('input', function () {
                if (field.classList.contains('is-invalid')) {
                    validateField(field);
                } else {
                    setError(field, '');
                }
            });
        });

        form.addEventListener('submit', function (event) {
            event.preventDefault();

            var data = {};
            new FormData(form).forEach(function (value, key) {
                data[key] = value;
            });

            var firstInvalid = null;

            fields.forEach(function (field) {
                if (!validateField(field) && !firstInvalid) {
                    firstInvalid = field;
                }
            });

            if (firstInvalid) {
                firstInvalid.focus();
                showNotification('입력한 내용을 다시 확인해주세요.', 'error');
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="btn-text">전송 중...</span><span class="btn__icon" aria-hidden="true"><i class="fas fa-spinner fa-spin"></i></span>';
            }

            fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' }
            })
                .then(function (response) {
                    if (!response.ok) {
                        throw new Error('Request failed with status ' + response.status);
                    }

                    showNotification('메시지가 성공적으로 전송되었습니다! 곧 답변드리겠습니다.', 'success');
                    form.reset();
                    fields.forEach(function (field) {
                        setError(field, '');
                    });
                })
                .catch(function (error) {
                    console.error('Error:', error);
                    showNotification('전송 중 오류가 발생했습니다. help@hyomuel.com으로 직접 이메일을 보내주세요.', 'error');

                    setTimeout(function () {
                        var subject = '포트폴리오 문의 - ' + (data.name || '');
                        var body = '이름: ' + (data.name || '') + '\n이메일: ' + (data.email || '') + '\n\n메시지:\n' + (data.message || '');
                        var mailtoLink = 'mailto:help@hyomuel.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

                        if (window.confirm('폼 전송에 실패했습니다. 이메일 클라이언트로 직접 메시지를 보내시겠습니까?')) {
                            window.open(mailtoLink, '_blank', 'noopener');
                        }
                    }, 1800);
                })
                .finally(function () {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = submitHTML;
                    }
                });
        });
    }

    /* ---------- 목차 스크롤 하이라이트 ---------- */

    var tocLinks = document.querySelectorAll('.toc__list a[href^="#"]');

    if (tocLinks.length) {
        var tocItems = [];

        tocLinks.forEach(function (link) {
            var id = link.getAttribute('href').slice(1);
            var target = document.getElementById(id);

            if (target) {
                tocItems.push({ link: link, target: target });
            }
        });

        function updateTocActive() {
            if (!tocItems.length) return;

            var header = document.getElementById('siteHeader');
            var headerHeight = header ? header.getBoundingClientRect().height : 72;
            var threshold = headerHeight + 120;
            var current = null;
            var bestTop = -Infinity;

            tocItems.forEach(function (item) {
                var top = item.target.getBoundingClientRect().top;

                if (top <= threshold && top > bestTop) {
                    bestTop = top;
                    current = item;
                }
            });

            tocItems.forEach(function (item) {
                var active = item === current;
                item.link.classList.toggle('is-active', active);

                if (active) {
                    item.link.setAttribute('aria-current', 'location');
                } else {
                    item.link.removeAttribute('aria-current');
                }
            });
        }

        var tocTicking = false;

        window.addEventListener('scroll', function () {
            if (tocTicking) return;
            tocTicking = true;
            window.requestAnimationFrame(function () {
                updateTocActive();
                tocTicking = false;
            });
        }, { passive: true });

        window.addEventListener('resize', updateTocActive);
        window.addEventListener('hashchange', updateTocActive);
        updateTocActive();
    }

    /* ---------- 라이브 코드 에디터 ---------- */

    var liveEditor = document.getElementById('liveEditor');

    if (liveEditor) {
        var liveTabs = liveEditor.querySelectorAll('.live-editor__tab');
        var liveCodeEls = liveEditor.querySelectorAll('.live-editor__code');
        var livePreview = document.getElementById('livePreview');
        var liveStatus = document.getElementById('liveStatus');
        var liveReset = document.getElementById('liveReset');
        var liveCopy = document.getElementById('liveCopy');
        var liveOpen = document.getElementById('liveOpen');
        var livePresetBtns = liveEditor.querySelectorAll('.live-editor__preset');
        var liveTimer = null;
        var initialCode = {};

        var presets = {
            card: {
                html: `<div class="card">
  <h1>안녕, 라이브 코드!</h1>
  <p>왼쪽 코드를 고치면 오른쪽 화면이 바로 바뀝니다.</p>
  <button id="hello">클릭해 보세요</button>
</div>`,
                css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: sans-serif;
  background: #f2ede3;
  color: #13120f;
}

.card {
  padding: 28px;
  border: 1px solid #13120f;
  border-radius: 18px;
  text-align: center;
  box-shadow: 8px 8px 0 #ff5a1f;
}

h1 {
  margin-top: 0;
  font-size: 1.4rem;
}

button {
  padding: 10px 16px;
  border: 0;
  border-radius: 999px;
  background: #13120f;
  color: #f2ede3;
  cursor: pointer;
}`,
                js: `document.getElementById('hello').addEventListener('click', function () {
  this.textContent = '잘 동작해요!';
});`
            },
            counter: {
                html: `<div class="counter">
  <p class="counter__label">오늘 클릭한 횟수</p>
  <strong id="count">0</strong>
  <div class="counter__actions">
    <button id="minus" type="button">-1</button>
    <button id="plus" type="button">+1</button>
    <button id="reset" type="button">초기화</button>
  </div>
</div>`,
                css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: sans-serif;
  background: #13120f;
  color: #f2ede3;
}

.counter {
  padding: 28px;
  border: 1px solid #f2ede3;
  border-radius: 18px;
  text-align: center;
}

.counter__label {
  margin: 0 0 8px;
  font-size: 0.85rem;
  color: #bdb6a8;
}

#count {
  font-size: 3.5rem;
  line-height: 1;
  color: #ff5a1f;
}

.counter__actions {
  display: flex;
  gap: 8px;
  margin-top: 20px;
}

button {
  padding: 10px 14px;
  border: 0;
  border-radius: 999px;
  background: #f2ede3;
  color: #13120f;
  cursor: pointer;
}

button:hover {
  background: #ff5a1f;
}`,
                js: `let count = 0;
const output = document.getElementById('count');

function update() {
  output.textContent = count;
}

document.getElementById('plus').addEventListener('click', function () {
  count += 1;
  update();
});

document.getElementById('minus').addEventListener('click', function () {
  count -= 1;
  update();
});

document.getElementById('reset').addEventListener('click', function () {
  count = 0;
  update();
});`
            },
            animation: {
                html: `<div class="scene">
  <div class="orb"></div>
  <p class="caption">CSS 애니메이션 예제 · 공을 클릭해 보세요</p>
</div>`,
                css: `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: sans-serif;
  background: #f2ede3;
  color: #13120f;
}

.scene {
  text-align: center;
}

.orb {
  width: 96px;
  height: 96px;
  margin: 0 auto 24px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #ffb38f, #ff5a1f 60%, #13120f);
  animation: float 2.4s ease-in-out infinite;
  box-shadow: 0 20px 35px -18px rgba(19, 18, 15, 0.6);
  cursor: pointer;
}

@keyframes float {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-18px) scale(1.06); }
}

.caption {
  margin: 0;
  font-weight: 700;
  letter-spacing: -0.02em;
}`,
                js: `const orb = document.querySelector('.orb');

orb.addEventListener('click', function () {
  const paused = orb.style.animationPlayState === 'paused';
  orb.style.animationPlayState = paused ? 'running' : 'paused';
});`
            }
        };

        liveCodeEls.forEach(function (el) {
            initialCode[el.getAttribute('data-lang')] = el.value;
        });

        function renderLivePreview() {
            if (!livePreview) return;

            var code = { html: '', css: '', js: '' };

            liveCodeEls.forEach(function (el) {
                code[el.getAttribute('data-lang')] = el.value;
            });

            var safeJs = code.js.replace(/<\/script>/gi, '<\\/script>');

            livePreview.srcdoc =
                '<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8">' +
                '<style>body{margin:0;font-family:sans-serif;}' + code.css + '</style></head><body>' +
                code.html +
                '<script>' + safeJs + '<\/script></body></html>';
        }

        function scheduleLivePreview() {
            if (liveStatus) liveStatus.textContent = '업데이트 중...';
            window.clearTimeout(liveTimer);
            liveTimer = window.setTimeout(function () {
                renderLivePreview();
                if (liveStatus) liveStatus.textContent = '실시간 미리보기';
            }, 300);
        }

        function copyText(text) {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                return navigator.clipboard.writeText(text);
            }

            return new Promise(function (resolve, reject) {
                var helper = document.createElement('textarea');
                helper.value = text;
                helper.setAttribute('readonly', '');
                helper.style.position = 'fixed';
                helper.style.opacity = '0';
                document.body.appendChild(helper);
                helper.select();

                try {
                    if (document.execCommand('copy')) {
                        resolve();
                    } else {
                        reject(new Error('copy failed'));
                    }
                } catch (error) {
                    reject(error);
                }

                document.body.removeChild(helper);
            });
        }

        liveTabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                var lang = tab.getAttribute('data-lang');

                liveTabs.forEach(function (other) {
                    var active = other === tab;
                    other.classList.toggle('is-active', active);
                    other.setAttribute('aria-selected', String(active));
                });

                liveCodeEls.forEach(function (el) {
                    el.hidden = el.getAttribute('data-lang') !== lang;
                });
            });
        });

        liveCodeEls.forEach(function (el) {
            el.addEventListener('input', scheduleLivePreview);
        });

        livePresetBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var name = btn.getAttribute('data-preset');
                var preset = presets[name];

                if (!preset) return;

                initialCode = { html: preset.html, css: preset.css, js: preset.js };

                liveCodeEls.forEach(function (el) {
                    el.value = preset[el.getAttribute('data-lang')] || '';
                });

                livePresetBtns.forEach(function (other) {
                    other.classList.toggle('is-active', other === btn);
                });

                renderLivePreview();
                if (liveStatus) liveStatus.textContent = '예제 불러옴';
            });
        });

        if (liveCopy) {
            liveCopy.addEventListener('click', function () {
                var activeTab = liveEditor.querySelector('.live-editor__tab.is-active');
                var lang = activeTab ? activeTab.getAttribute('data-lang') : 'html';
                var activeEl = liveEditor.querySelector('.live-editor__code[data-lang="' + lang + '"]');
                var text = activeEl ? activeEl.value : '';

                copyText(text).then(function () {
                    if (liveStatus) liveStatus.textContent = '복사됨';
                    liveCopy.textContent = '복사됨!';
                    window.setTimeout(function () {
                        liveCopy.textContent = '복사';
                        if (liveStatus && liveStatus.textContent === '복사됨') {
                            liveStatus.textContent = '실시간 미리보기';
                        }
                    }, 1500);
                }).catch(function () {
                    if (liveStatus) liveStatus.textContent = '복사 실패';
                });
            });
        }

        if (liveOpen) {
            liveOpen.addEventListener('click', function () {
                renderLivePreview();

                var blob = new Blob([livePreview.srcdoc], { type: 'text/html;charset=utf-8' });
                var url = URL.createObjectURL(blob);
                var opened = window.open(url, '_blank');

                if (!opened && liveStatus) {
                    liveStatus.textContent = '팝업이 차단됨';
                }

                window.setTimeout(function () {
                    URL.revokeObjectURL(url);
                }, 60000);
            });
        }

        if (liveReset) {
            liveReset.addEventListener('click', function () {
                liveCodeEls.forEach(function (el) {
                    el.value = initialCode[el.getAttribute('data-lang')] || '';
                });
                renderLivePreview();
                if (liveStatus) liveStatus.textContent = '초기화됨';
            });
        }

        renderLivePreview();
    }

    /* ---------- 학습 허브 ---------- */

    var studyTracks = {
            web: {
                name: '웹 기초',
                title: 'HTML · CSS · JavaScript',
                desc: '브라우저에서 바로 결과를 보며 웹 페이지를 만들고 배포까지 경험하는 8주 코스입니다.',
                tags: ['HTML', 'CSS', 'JavaScript', '배포'],
                weeks: [
                    { title: 'HTML 구조와 시맨틱', desc: '태그, 문서 구조, 접근성 기초를 익히고 의미 있는 마크업을 작성합니다.', output: '프로필 카드 페이지' },
                    { title: 'CSS 레이아웃', desc: '선택자와 박스 모델, Flexbox와 Grid로 반응형 레이아웃을 만듭니다.', output: '반응형 프로필 카드' },
                    { title: 'JavaScript 기초', desc: '변수, 조건문, 함수, 배열을 활용해 간단한 로직을 작성합니다.', output: '카운터 · 계산기' },
                    { title: 'DOM과 이벤트', desc: '요소를 선택하고 이벤트를 처리하며 화면 상태를 바꾸는 방법을 배웁니다.', output: '투두 리스트' },
                    { title: '비동기와 API', desc: 'fetch와 Promise, JSON을 다루며 외부 데이터를 화면에 표시합니다.', output: '날씨 · 검색 앱' },
                    { title: 'Git과 배포', desc: '커밋과 브랜치를 사용하고 GitHub Pages로 사이트를 배포합니다.', output: '첫 배포 링크' },
                    { title: '미니 프로젝트', desc: '기획부터 구현까지 직접 하나의 페이지를 완성합니다.', output: '프로젝트 상세 페이지 1개' },
                    { title: '리팩터링과 회고', desc: '코드를 정리하고 성능을 점검하며 배운 점을 기록합니다.', output: '포트폴리오에 연결' }
                ]
            },
            python: {
                name: 'Python',
                title: 'Python 프로그래밍',
                desc: '문법이 간결한 Python으로 기본기를 다지고 자동화 스크립트까지 만들어 보는 8주 코스입니다.',
                tags: ['Python', '자동화', 'API', 'CLI'],
                weeks: [
                    { title: '환경과 기본 문법', desc: '설치, 변수, 입출력, 자료형을 익히고 첫 프로그램을 실행합니다.', output: '간단한 계산기' },
                    { title: '조건문과 반복문', desc: 'if, for, while과 들여쓰기 규칙을 활용해 흐름을 제어합니다.', output: '숫자 맞히기 게임' },
                    { title: '함수와 모듈', desc: '함수를 설계하고 모듈을 불러와 코드를 재사용합니다.', output: '단위 변환기' },
                    { title: '리스트 · 딕셔너리', desc: '컬렉션을 다루고 컴프리헨션으로 데이터를 가공합니다.', output: '할 일 관리 CLI' },
                    { title: '파일과 예외 처리', desc: '파일을 읽고 쓰며 try/except로 오류를 안전하게 처리합니다.', output: '메모장 저장 프로그램' },
                    { title: '라이브러리 활용', desc: 'pip로 패키지를 설치하고 requests와 JSON으로 API를 다룹니다.', output: '공공 API 조회 스크립트' },
                    { title: '미니 프로젝트', desc: '문제를 정의하고 직접 자동화 스크립트를 완성합니다.', output: '자동화 스크립트 1개' },
                    { title: '리팩터링과 회고', desc: '테스트와 코드 정리, README 작성을 통해 결과물을 다듬습니다.', output: 'GitHub에 정리해 공유' }
                ]
            },
            java: {
                name: 'Java',
                title: 'Java 객체지향',
                desc: '클래스와 객체지향 개념을 차근차근 익히며 콘솔 애플리케이션을 완성하는 8주 코스입니다.',
                tags: ['Java', '객체지향', '컬렉션', 'CLI'],
                weeks: [
                    { title: '개발 환경과 기본 문법', desc: 'JDK를 설치하고 클래스, 변수, 입출력의 기본을 익힙니다.', output: '콘솔 계산기' },
                    { title: '조건문과 반복문', desc: 'if, switch, for, while로 프로그램의 흐름을 제어합니다.', output: '숫자 맞히기 게임' },
                    { title: '메서드와 클래스', desc: '메서드 분리, 객체, 생성자를 이해하고 직접 설계합니다.', output: '은행 계좌 모델' },
                    { title: '배열과 컬렉션', desc: '배열과 ArrayList, Map을 활용해 데이터를 관리합니다.', output: '학생 성적 관리' },
                    { title: '상속과 인터페이스', desc: '다형성, 추상 클래스, 인터페이스의 역할을 배웁니다.', output: '도형 넓이 계산기' },
                    { title: '예외 처리와 파일 입출력', desc: 'try/catch와 Stream으로 오류를 처리하고 파일에 저장합니다.', output: '메모 저장 프로그램' },
                    { title: '미니 프로젝트', desc: '객체 설계부터 구현까지 콘솔 앱을 직접 완성합니다.', output: '콘솔 앱 1개' },
                    { title: '리팩터링과 회고', desc: '코드를 정리하고 테스트와 README로 결과물을 마무리합니다.', output: 'GitHub에 정리해 공유' }
                ]
            },
            c: {
                name: 'C',
                title: 'C 언어 기초',
                desc: '메모리와 포인터의 기본 개념을 이해하며 절차지향 프로그래밍을 익히는 8주 코스입니다.',
                tags: ['C', '포인터', '메모리', 'CLI'],
                weeks: [
                    { title: '개발 환경과 기본 문법', desc: '컴파일러를 설정하고 main, 변수, printf의 기본을 익힙니다.', output: '콘솔 계산기' },
                    { title: '조건문과 반복문', desc: 'if, switch, for, while로 반복과 분기를 구현합니다.', output: '숫자 맞히기 게임' },
                    { title: '함수와 포인터 기초', desc: '함수를 분리하고 주소와 포인터의 개념을 이해합니다.', output: '값 교환 프로그램' },
                    { title: '배열과 문자열', desc: '배열을 순회하고 문자열을 직접 처리합니다.', output: '단어 개수 세기' },
                    { title: '구조체와 파일 입출력', desc: 'struct와 fopen/fprintf로 데이터를 구조화해 저장합니다.', output: '성적 저장 프로그램' },
                    { title: '동적 메모리와 연결 리스트', desc: 'malloc/free와 노드 구조로 연결 리스트를 구현합니다.', output: '간단한 주소록' },
                    { title: '미니 프로젝트', desc: '요구사항을 정리하고 C 콘솔 앱을 직접 완성합니다.', output: 'C 콘솔 앱 1개' },
                    { title: '리팩터링과 회고', desc: '메모리를 점검하고 코드 정리와 README로 마무리합니다.', output: 'GitHub에 정리해 공유' }
                ]
            }
        };

    var studyHub = document.getElementById('studyHub');

    if (studyHub) {
        var studyStorageKey = 'hyomuel-study-language';
        var languageCards = studyHub.querySelectorAll('.language-card');
        var languageStatus = document.getElementById('languageStatus');
        var roadmapTitle = document.getElementById('roadmapTitle');
        var roadmapDesc = document.getElementById('roadmapDesc');
        var roadmapTags = document.getElementById('roadmapTags');
        var roadmapList = document.getElementById('roadmapList');

        var getStoredTrack = function () {
            try {
                var saved = window.localStorage.getItem(studyStorageKey);
                return saved && studyTracks[saved] ? saved : null;
            } catch (error) {
                return null;
            }
        };

        var saveTrack = function (key) {
            try {
                window.localStorage.setItem(studyStorageKey, key);
            } catch (error) {
                /* 저장이 막힌 환경에서도 선택은 동작해야 합니다. */
            }
        };

        var renderTrack = function (key, announce) {
            var track = studyTracks[key] || studyTracks.web;
            var resolvedKey = studyTracks[key] ? key : 'web';

            languageCards.forEach(function (card) {
                var isSelected = card.getAttribute('data-language') === resolvedKey;
                card.classList.toggle('is-active', isSelected);
                card.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
            });

            if (roadmapTitle) roadmapTitle.textContent = track.title;
            if (roadmapDesc) roadmapDesc.textContent = track.desc;

            if (roadmapTags) {
                roadmapTags.textContent = '';
                track.tags.forEach(function (tag) {
                    var tagEl = document.createElement('span');
                    tagEl.className = 'study-tag';
                    tagEl.textContent = tag;
                    roadmapTags.appendChild(tagEl);
                });
            }

            if (roadmapList) {
                roadmapList.textContent = '';
                track.weeks.forEach(function (week, index) {
                    var item = document.createElement('li');
                    item.className = 'study-week';

                    var link = document.createElement('a');
                    link.className = 'study-week__link';
                    link.href = 'lesson.html?track=' + encodeURIComponent(resolvedKey) + '&week=' + (index + 1);

                    var num = document.createElement('span');
                    num.className = 'study-week__num';
                    num.textContent = ('0' + (index + 1)).slice(-2);

                    var body = document.createElement('div');
                    body.className = 'study-week__body';

                    var title = document.createElement('h3');
                    title.className = 'study-week__title';
                    title.textContent = week.title;

                    var desc = document.createElement('p');
                    desc.className = 'study-week__desc';
                    desc.textContent = week.desc;

                    var output = document.createElement('span');
                    output.className = 'study-week__output';
                    output.textContent = week.output;

                    body.appendChild(title);
                    body.appendChild(desc);
                    body.appendChild(output);
                    link.appendChild(num);
                    link.appendChild(body);
                    item.appendChild(link);
                    roadmapList.appendChild(item);
                });
            }

            if (announce && languageStatus) {
                languageStatus.textContent = track.name + ' 트랙을 선택했습니다. 8주 로드맵을 아래에 표시합니다.';
            }
        };

        languageCards.forEach(function (card) {
            card.addEventListener('click', function () {
                var key = card.getAttribute('data-language');
                if (!studyTracks[key]) return;
                saveTrack(key);
                renderTrack(key, true);
            });
        });

        var initialTrack = getStoredTrack() || 'web';
        renderTrack(initialTrack, false);

        if (languageStatus) {
            languageStatus.textContent = '현재 ' + studyTracks[initialTrack].name + ' 트랙 · 선택은 이 브라우저에 자동 저장됩니다.';
        }
    }

    /* ---------- 학습 문서 ---------- */

    var lessonPage = document.querySelector('[data-lesson-page]');

    if (lessonPage) {
        var lessonParams = new URLSearchParams(window.location.search);
        var requestedTrack = lessonParams.get('track');
        var requestedWeek = parseInt(lessonParams.get('week'), 10);
        var lessonTrackKey = studyTracks[requestedTrack] ? requestedTrack : 'web';
        var lessonTrack = studyTracks[lessonTrackKey];
        var lessonWeek = requestedWeek >= 1 && requestedWeek <= lessonTrack.weeks.length ? requestedWeek : 1;
        var lesson = lessonTrack.weeks[lessonWeek - 1];

        var setLessonText = function (id, text) {
            var el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        document.title = lesson.title + ' · ' + lessonTrack.name + ' | 효무엘';

        var lessonMetaDesc = document.querySelector('meta[name="description"]');
        if (lessonMetaDesc) {
            lessonMetaDesc.setAttribute('content', lesson.title + ' — ' + lessonTrack.name + ' ' + lessonWeek + '주차 학습 문서입니다.');
        }

        setLessonText('lessonTitle', lesson.title);
        setLessonText('lessonLead', lesson.desc);
        setLessonText('lessonTrack', lessonTrack.name + ' 트랙');
        setLessonText('lessonWeek', lessonWeek + '주차');
        setLessonText('lessonOutput', lesson.output);
        setLessonText('goalDesc', lesson.desc + ' 이번 주에는 아래 결과물을 완성하는 것을 목표로 합니다.');
        setLessonText('goalOutput', lesson.output);
        setLessonText('conceptDesc', lesson.title + '의 핵심 개념을 익히고, 작은 예제부터 직접 작성해 봅니다.');
        setLessonText('practiceDesc', lessonTrack.name + ' 트랙의 ' + lessonWeek + '주차 목표는 ' + lesson.output + '입니다. 로드맵을 참고해 직접 코드를 작성해 보고, 막히면 이전 주차 내용을 다시 확인하세요.');

        var isWebTrack = lessonTrackKey === 'web';
        var lessonLiveSection = document.getElementById('liveSection');
        var lessonLiveToc = document.getElementById('liveToc');
        if (lessonLiveSection) lessonLiveSection.hidden = !isWebTrack;
        if (lessonLiveToc) lessonLiveToc.hidden = !isWebTrack;

        var prevLink = document.getElementById('prevLink');
        var prevTitle = document.getElementById('prevTitle');
        var nextLink = document.getElementById('nextLink');
        var nextTitle = document.getElementById('nextTitle');

        if (lessonWeek > 1) {
            if (prevLink) prevLink.href = 'lesson.html?track=' + encodeURIComponent(lessonTrackKey) + '&week=' + (lessonWeek - 1);
            if (prevTitle) prevTitle.textContent = (lessonWeek - 1) + '주차 · ' + lessonTrack.weeks[lessonWeek - 2].title;
        } else {
            if (prevLink) prevLink.href = 'study.html';
            if (prevTitle) prevTitle.textContent = '학습 허브';
        }

        if (lessonWeek < lessonTrack.weeks.length) {
            if (nextLink) nextLink.href = 'lesson.html?track=' + encodeURIComponent(lessonTrackKey) + '&week=' + (lessonWeek + 1);
            if (nextTitle) nextTitle.textContent = (lessonWeek + 1) + '주차 · ' + lessonTrack.weeks[lessonWeek].title;
        } else {
            if (nextLink) nextLink.href = 'project.html';
            if (nextTitle) nextTitle.textContent = '프로젝트 상세 템플릿';
        }
    }
})();
