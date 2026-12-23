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
            var replyToField = form.querySelector('input[name="_replyto"]');
            if (replyToField) {
                replyToField.value = data.email || '';
            }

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
})();
