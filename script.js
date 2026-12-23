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
            link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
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
})();
