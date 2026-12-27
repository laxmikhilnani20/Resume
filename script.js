// Run a callback once the section partials are in the DOM (works even when the
// loader has already finished, e.g. the synchronous file:// path).
window.onSectionsLoaded = function (fn) {
    if (document.documentElement.dataset.sectionsLoaded === 'true') {
        fn();
    } else {
        document.addEventListener('sectionsLoaded', fn, { once: true });
    }
};

// ── Section Loader: fetch all section HTML files and inject into #mainContent ──
(function loadSections() {
    const sectionFiles = [
        'sections/hero.html',
        'sections/about.html',
        'sections/skills.html',
        'sections/experience.html',
        'sections/projects.html',
        'sections/research.html',
        'sections/education.html',
        'sections/achievements.html',
        'sections/leadership.html',
        'sections/certificates.html',
        'sections/volunteering.html',
        'sections/contact.html'
    ];

    const mainContent = document.getElementById('mainContent');
    const loadingIndicator = document.getElementById('sectionsLoadingIndicator');

    function injectSections(htmlParts) {
        if (loadingIndicator) loadingIndicator.remove();
        htmlParts.forEach(function(html) {
            const wrapper = document.createElement('div');
            wrapper.innerHTML = html;
            while (wrapper.firstChild) {
                mainContent.appendChild(wrapper.firstChild);
            }
        });
        // Fire a custom event so the rest of the JS initialises after sections exist in the DOM
        document.documentElement.dataset.sectionsLoaded = 'true';
        document.dispatchEvent(new Event('sectionsLoaded'));
    }

    // On file:// protocol, fetch() is blocked by CORS — use synchronous XHR instead
    if (window.location.protocol === 'file:') {
        try {
            var parts = sectionFiles.map(function(url) {
                var xhr = new XMLHttpRequest();
                xhr.open('GET', url, false); // synchronous
                xhr.send(null);
                if (xhr.status === 0 || xhr.status === 200) {
                    return xhr.responseText;
                }
                throw new Error('XHR failed for: ' + url + ' (status ' + xhr.status + ')');
            });
            injectSections(parts);
        } catch (err) {
            console.error('Section load failed (file protocol):', err);
            if (loadingIndicator) {
                loadingIndicator.innerHTML = '<p style="color:#f87171;font-family:sans-serif;padding:2rem;">Could not load sections via file:// protocol.<br>Please open this portfolio through a local server (e.g. <code>npx serve .</code>) or deploy it.</p>';
            }
        }
    } else {
        // Served over HTTP(S) — use async fetch for parallel loading
        Promise.all(sectionFiles.map(function(url) {
            return fetch(url).then(function(r) { return r.text(); });
        }))
        .then(injectSections)
        .catch(function(err) {
            console.error('Section load failed:', err);
            if (loadingIndicator) {
                loadingIndicator.innerHTML = '<p style="color:#f87171;font-family:sans-serif;padding:2rem;">Failed to load portfolio sections. Please refresh.</p>';
            }
        });
    }
})();

// Dynamic year update
window.onSectionsLoaded(function () {
    // ── Theme Logic: System preference → localStorage → toggle ──────────────
    function safeGet(key) {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            return null;
        }
    }

    function safeSet(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (e) {
            // Storage may be blocked; the theme still applies for this session.
        }
    }

    const prefersReducedMotion = typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const themeToggleBtn = document.getElementById('themeToggle');
    const savedTheme     = safeGet('theme');                          // explicit user choice
    const systemDark     = window.matchMedia('(prefers-color-scheme: dark)').matches; // OS setting

    // Priority: saved preference > system setting > default light
    const initialTheme = savedTheme !== null ? savedTheme : (systemDark ? 'dark' : 'light');

    function applyTheme(theme) {
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            if (themeToggleBtn) themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            document.documentElement.removeAttribute('data-theme');
            if (themeToggleBtn) themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
        }
    }

    applyTheme(initialTheme);

    // Toggle button click
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', function () {
            const isDark = document.documentElement.hasAttribute('data-theme');
            const newTheme = isDark ? 'light' : 'dark';
            applyTheme(newTheme);
            safeSet('theme', newTheme);
        });
    }

    // Auto-switch when OS preference changes (only if user never manually toggled)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
        if (!safeGet('theme')) {
            applyTheme(e.matches ? 'dark' : 'light');
        }
    });

    // Update copyright year
    const currentYearElement = document.getElementById('currentYear');
    if (currentYearElement) {
        currentYearElement.textContent = new Date().getFullYear();
    }
    // Mobile menu toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function () {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');

            // Animate hamburger menu
            const spans = navToggle.querySelectorAll('span');
            if (navMenu.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }

    // Smooth scrolling for navigation links
    document.querySelectorAll('.nav-link').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                const headerOffset = 70;
                const elementPosition = targetElement.offsetTop;
                const offsetPosition = elementPosition - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });

                // Close mobile menu if open
                if (navMenu && navMenu.classList.contains('active')) {
                    navMenu.classList.remove('active');
                    navToggle.classList.remove('active');
                    const spans = navToggle.querySelectorAll('span');
                    spans[0].style.transform = 'none';
                    spans[1].style.opacity = '1';
                    spans[2].style.transform = 'none';
                }

                // Update active link
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                });
                this.classList.add('active');
            }
        });
    });

    // Update active navigation link on scroll
    function updateActiveLink() {
        const sections = document.querySelectorAll('section[id]');
        const scrollY = window.pageYOffset;

        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 100;
            const sectionId = section.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + sectionId) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', updateActiveLink);

    // Scroll to top button
    const scrollToTopBtn = document.getElementById('scrollToTop');

    function toggleScrollToTop() {
        if (window.pageYOffset > 300) {
            scrollToTopBtn.classList.add('show');
        } else {
            scrollToTopBtn.classList.remove('show');
        }
    }

    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', function () {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    window.addEventListener('scroll', toggleScrollToTop);

    // Contact form handling
    const contactForm = document.getElementById('contactForm');

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const formData = new FormData(this);
            const name = formData.get('name');
            const email = formData.get('email');
            const subject = formData.get('subject');
            const message = formData.get('message');

            // Basic form validation
            if (!name || !email || !subject || !message) {
                showNotification('Please fill in all fields', 'error');
                return;
            }

            if (!isValidEmail(email)) {
                showNotification('Please enter a valid email address', 'error');
                return;
            }

            // Static site, no backend: hand the message to the visitor's email app.
            const subjectLine = String(subject);
            const bodyText = 'Name: ' + String(name) + '\nEmail: ' + String(email) + '\n\n' + String(message);
            const mailtoHref = 'mailto:laxmikhilnani04@gmail.com' +
                '?subject=' + encodeURIComponent(subjectLine) +
                '&body=' + encodeURIComponent(bodyText);
            window.location.href = mailtoHref;

            showNotification('Opening your email app to send the message…', 'success');

            // Reset form
            this.reset();
        });
    }

    // Email validation helper
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Notification system
    function showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => notification.remove());

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        // Add notification styles
        notification.style.cssText = `
            position: fixed;
            top: 90px;
            right: 20px;
            z-index: 10000;
            min-width: 300px;
            padding: 1rem;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            transform: translateX(100%);
            transition: transform 0.3s ease;
            font-family: 'Poppins', sans-serif;
        `;

        if (type === 'success') {
            notification.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            notification.style.color = 'white';
        } else if (type === 'error') {
            notification.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
            notification.style.color = 'white';
        } else {
            notification.style.background = 'linear-gradient(135deg, #3b82f6, #2563eb)';
            notification.style.color = 'white';
        }

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }

    // Skill tags hover effect
    document.querySelectorAll('.skill-tag').forEach(tag => {
        tag.addEventListener('mouseenter', function () {
            this.style.transform = 'scale(1.1) translateY(-2px)';
        });

        tag.addEventListener('mouseleave', function () {
            this.style.transform = 'scale(1) translateY(0)';
        });
    });

    // Project cards hover effect
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('mouseenter', function () {
            this.style.transform = 'translateY(-10px)';
        });

        card.addEventListener('mouseleave', function () {
            this.style.transform = 'translateY(0)';
        });
    });

    // Typing and cycling animation for hero roles
    const roleCycler = document.getElementById('roleCycler');
    if (roleCycler) {
        const roles = ["AI Engineer", "Data Analyst", "Full-Stack Developer", "Researcher"];
        if (prefersReducedMotion) {
            // Show the first role statically and skip the typing timer.
            roleCycler.textContent = roles[0];
        } else {
            let roleIndex = 0;
            let charIndex = 0;
            let isDeleting = false;
            let typeSpeed = 100;

            function typeRole() {
                const currentRole = roles[roleIndex];
                
                if (isDeleting) {
                    roleCycler.textContent = currentRole.substring(0, charIndex - 1);
                    charIndex--;
                    typeSpeed = 50;
                } else {
                    roleCycler.textContent = currentRole.substring(0, charIndex + 1);
                    charIndex++;
                    typeSpeed = 100;
                }

                if (!isDeleting && charIndex === currentRole.length) {
                    isDeleting = true;
                    typeSpeed = 2000; // Wait 2s on full text
                } else if (isDeleting && charIndex === 0) {
                    isDeleting = false;
                    roleIndex = (roleIndex + 1) % roles.length;
                    typeSpeed = 500; // Wait 0.5s before typing next
                }

                setTimeout(typeRole, typeSpeed);
            }

            setTimeout(typeRole, 1000);
        }
    }

    // Counter animation for stats
    const statNumbers = document.querySelectorAll('.stat-number');

    function animateCounter(element) {
        const target = parseFloat(element.getAttribute('data-target'));
        const suffix = element.getAttribute('data-suffix') || '';
        const decimals = parseInt(element.getAttribute('data-decimal')) || 0;
        const duration = 2000; // 2 seconds
        const startTime = performance.now();
        
        function updateCounter(currentTime) {
            const elapsed = Math.max(0, currentTime - startTime);
            const progress = Math.min(elapsed / duration, 1);
            
            // Use easing function for smooth animation
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = target * easeOutQuart;
            
            if (decimals > 0) {
                element.textContent = current.toFixed(decimals) + suffix;
            } else {
                element.textContent = Math.floor(current) + suffix;
            }
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                // Ensure final value is exact
                element.textContent = (decimals > 0 ? target.toFixed(decimals) : target) + suffix;
            }
        }
        
        requestAnimationFrame(updateCounter);
    }

    function startCounters() {
        statNumbers.forEach(stat => {
            const target = parseFloat(stat.getAttribute('data-target'));
            if (!isNaN(target)) {
                if (prefersReducedMotion) {
                    const suffix = stat.getAttribute('data-suffix') || '';
                    const decimals = parseInt(stat.getAttribute('data-decimal')) || 0;
                    stat.textContent = (decimals > 0 ? target.toFixed(decimals) : target) + suffix;
                    return;
                }
                // Reset to 0 before animation
                stat.textContent = '0';
                // Small delay for staggered effect
                setTimeout(() => {
                    animateCounter(stat);
                }, Math.random() * 200);
            }
        });
    }

    // Trigger counters when stats section is visible
    const statsSection = document.querySelector('.hero-stats');
    if (statsSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    startCounters();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        observer.observe(statsSection);
    }

    // Hide scroll indicator once user scrolls past hero
    const scrollIndicatorEl = document.querySelector('.scroll-indicator');
    window.addEventListener('scroll', function () {
        if (scrollIndicatorEl) {
            if (window.pageYOffset > 120) {
                scrollIndicatorEl.style.opacity = '0';
                scrollIndicatorEl.style.pointerEvents = 'none';
            } else {
                scrollIndicatorEl.style.opacity = '1';
                scrollIndicatorEl.style.pointerEvents = 'auto';
            }
        }
    });

    // Add loading animation
    window.addEventListener('load', function () {
        document.body.classList.add('loaded');
    });

    // Add ripple effect to buttons
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', function (e) {
            const ripple = document.createElement('span');
            ripple.className = 'ripple';
            ripple.style.left = (e.offsetX - 10) + 'px';
            ripple.style.top = (e.offsetY - 10) + 'px';

            ripple.style.cssText = `
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.6);
                transform: scale(0);
                animation: ripple 0.6s linear;
                width: 20px;
                height: 20px;
            `;

            this.appendChild(ripple);

            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // Add ripple animation CSS
    const rippleStyle = document.createElement('style');
    rippleStyle.textContent = `
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        .btn {
            position: relative;
            overflow: hidden;
        }
    `;
    document.head.appendChild(rippleStyle);

    
    // --- Certificate Category Filtering ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const certCards = document.querySelectorAll('.certificate-card');
    
    if (filterBtns && certCards) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                filterBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                const filterVal = this.getAttribute('data-filter');
                certCards.forEach(card => {
                    if (filterVal === 'all' || card.classList.contains('cert-type-' + filterVal)) {
                        card.classList.remove('hide');
                    } else {
                        card.classList.add('hide');
                    }
                });
            });
        });
    }

    // --- PDF Modal Logic ---
    const pdfModal = document.getElementById('pdfModal');
    const pdfFrame = document.getElementById('pdfFrame');
    const pdfModalTitle = document.getElementById('pdfModalTitle');
    const pdfModalIssuer = document.getElementById('pdfModalIssuer');
    const pdfModalDate = document.getElementById('pdfModalDate');
    const pdfModalId = document.getElementById('pdfModalId');
    const pdfModalIdContainer = document.getElementById('pdfModalIdContainer');
    const pdfModalVerifyBtn = document.getElementById('pdfModalVerifyBtn');
    const pdfModalVerifyContainer = document.getElementById('pdfModalVerifyContainer');
    const closePdfModalBtn = document.getElementById('closePdfModal');

    function openPdfModal(pdfPath, title, issuer, date, id, verifyUrl) {
        if (!pdfModal || !pdfFrame) return;
        pdfFrame.src = pdfPath;
        
        if (pdfModalTitle) pdfModalTitle.innerHTML = `<b>${title}</b>`;
        if (pdfModalIssuer) pdfModalIssuer.textContent = issuer;
        if (pdfModalDate) pdfModalDate.textContent = date;
        
        if (pdfModalIdContainer) {
            if (id && id !== 'N/A' && id !== 'None' && id !== 'null') {
                pdfModalIdContainer.style.display = 'block';
                if (pdfModalId) pdfModalId.textContent = id;
            } else {
                pdfModalIdContainer.style.display = 'none';
            }
        }
        
        if (pdfModalVerifyContainer && pdfModalVerifyBtn) {
            if (verifyUrl && verifyUrl !== 'null' && verifyUrl !== '') {
                pdfModalVerifyContainer.style.display = 'block';
                pdfModalVerifyBtn.href = verifyUrl;
            } else {
                pdfModalVerifyContainer.style.display = 'none';
            }
        }
        
        pdfModal.classList.add('show');
    }

    // Bind certificate card View PDF buttons
    document.querySelectorAll('.certificate-card .btn-preview-pdf').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const card = this.closest('.certificate-card');
            const pdf = card.getAttribute('data-pdf');
            const title = card.getAttribute('data-title');
            const issuer = card.getAttribute('data-issuer');
            const date = card.getAttribute('data-date');
            const id = card.getAttribute('data-id') || 'N/A';
            const verify = card.getAttribute('data-verify') || '';
            openPdfModal(pdf, title, issuer, date, id, verify);
        });
    });

    if (closePdfModalBtn) {
        closePdfModalBtn.addEventListener('click', function() {
            pdfModal.classList.remove('show');
            pdfFrame.src = '';
        });
    }


    // --- Skill Proof Mapping & Verification Modal ---
    const skillProofs = {
        "Java": {
            certificates: [
                { name: "Java Fundamentals (Oracle Academy)", file: "Oracle- java foundations.pdf", issuer: "Oracle Academy", date: "April 13, 2024", id: "None" },
                { name: "Software Engineer Intern Certification", file: "HakerrankSDE.pdf", issuer: "HackerRank", date: "May 25, 2024", id: "8ECD5314531F" }
            ],
            projects: [],
            experience: []
        },
        "C": {
            certificates: [
                { name: "Software Engineer Intern Certificate", file: "HakerrankSDE.pdf", issuer: "HackerRank", date: "May 25, 2024", id: "8ECD5314531F" }
            ],
            projects: [],
            experience: []
        },
        "C++": {
            certificates: [
                { name: "Software Engineer Intern Certificate", file: "HakerrankSDE.pdf", issuer: "HackerRank", date: "May 25, 2024", id: "8ECD5314531F" }
            ],
            projects: [],
            experience: []
        },
        "Python": {
            certificates: [
                { name: "Python for Data Science, AI & Development (IBM)", file: "IBM Data Certificate.pdf", issuer: "IBM", date: "November 13, 2023", id: "TCVNMB8UUF58", verifyUrl: "https://coursera.org/verify/TCVNMB8UUF58" },
                { name: "Supervised Machine Learning (Stanford / DeepLearning.AI)", file: "Coursera 6VM5RWLKJLP3.pdf", issuer: "Stanford Online", date: "July 15, 2024", id: "6VM5RWLKJLP3", verifyUrl: "https://coursera.org/verify/6VM5RWLKJLP3" },
                { name: "Python Programming Internship Completion", file: "First Impression.pdf", issuer: "First Impression Technologies", date: "July – August 2024", id: "None" },
                { name: "AI and Blockchain Research Publication", file: "AI and Blockchain.pdf", issuer: "IEEE Conference", date: "June 26–28, 2024", id: "None" },
                { name: "AI in Finance Research Publication", file: "AI in Finance.pdf", issuer: "Research Publication", date: "2024", id: "None" }
            ],
            projects: [
                {
                    name: "Real-Time Missing Person Detection",
                    tech: ["Python", "OpenCV", "Multithreading", "Computer Vision"],
                    desc: "Developed a face-matching pipeline that processes live camera feeds in real time, built to work in crowded environments with low latency using multi-threaded video pipelines.",
                    github: "https://github.com/laxmikhilnani20/Finding_Missing_Person"
                },
                {
                    name: "Macro-Economic Predictive Engine",
                    tech: ["Python", "Streamlit", "Scikit-learn", "Ensemble ML", "Pandas", "NumPy", "Matplotlib", "Seaborn"],
                    desc: "Trained and compared 35+ ensemble models to forecast African trade trends; shipped as a Streamlit app so non-technical users could explore the predictions themselves.",
                    github: "https://github.com/laxmikhilnani20/DS_Mini_Project",
                    demo: "https://ds-mini-project.streamlit.app"
                },
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "GenAI", "Streamlit"],
                    desc: "Built a legal compliance checker using RAG: set up the vector knowledge base, wrote the retrieval and generation prompts, and put together a full-stack interface for end users.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                },
                {
                    name: "Blockchain Event Verification System",
                    tech: ["Python", "MongoDB", "Flask", "Blockchain"],
                    desc: "Developed a secure decentralized verification platform for SIT Nagpur to ensure event records immutability, reducing verification fraud and serving 2000+ students.",
                    github: "https://github.com/laxmikhilnani20"
                },
                {
                    name: "Full-Stack Quiz Application",
                    tech: ["ReactJS", "Python", "SQL", "RESTful APIs"],
                    desc: "Architected and developed a scalable quiz application serving 1000+ concurrent users. Features real-time scoring, dynamic leaderboards, and optimized SQL schemas.",
                    github: "https://github.com/laxmikhilnani20"
                }
            ],
            experience: [
                {
                    role: "Academic Trainee",
                    company: "HCL Technologies",
                    bullet: "Writing PL/SQL stored procedures and triggers; also handling data extraction and validation pipelines in Python."
                },
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Built sequential LLM pipelines in Python where each model's output feeds directly into the next prompt, used for multi-step reasoning tasks across internal projects; also built an ATS resume parser in Python and NLP."
                },
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Handled large datasets in Snowflake and Python; built dashboards that made it easier for the team to spot trends and make decisions."
                }
            ]
        },
        "JavaScript": {
            certificates: [
                { name: "Introduction to Front-End Development (Meta)", file: "Meta - frontEnd.pdf", issuer: "Meta", date: "November 16, 2023", id: "6ZUZZRXAP4EX", verifyUrl: "https://coursera.org/verify/6ZUZZRXAP4EX" },
                { name: "Full Stack Developer Internship Completion", file: "metacraftlab.pdf", issuer: "Meta Craftlab Private Limited", date: "June 1, 2024 – July 12, 2024", id: "q6a41Ve2fZ" }
            ],
            projects: [
                {
                    name: "Full-Stack Quiz Application",
                    tech: ["ReactJS", "Python", "SQL", "RESTful APIs"],
                    desc: "Architected and developed a scalable quiz application serving 1000+ concurrent users. Features real-time scoring, dynamic leaderboards, and optimized SQL schemas.",
                    github: "https://github.com/laxmikhilnani20"
                }
            ],
            experience: [
                {
                    role: "Front-End Engineer Intern",
                    company: "Meta Craftlab",
                    bullet: "Built SvelteKit components as part of an Agile team, connecting frontend work with backend APIs through Git-managed workflows."
                }
            ]
        },
        "SQL": {
            certificates: [
                { name: "Database Foundations (Oracle Academy)", file: "Oracle- database foundations.pdf", issuer: "Oracle Academy", date: "August 26, 2024", id: "None" },
                { name: "GDG Code Vipassana - Postgres AI Applications", file: "code_vipasana.pdf", issuer: "GDG Cloud Kochi", date: "Season 13", id: "None" }
            ],
            projects: [
                {
                    name: "Full-Stack Quiz Application",
                    tech: ["ReactJS", "Python", "SQL", "RESTful APIs"],
                    desc: "Architected and developed a scalable quiz application serving 1000+ concurrent users. Features real-time scoring, dynamic leaderboards, and optimized SQL schemas.",
                    github: "https://github.com/laxmikhilnani20"
                }
            ],
            experience: [
                {
                    role: "Academic Trainee",
                    company: "HCL Technologies",
                    bullet: "Working with Snowflake on schema design and query optimisation for large structured datasets in a production environment; writing PL/SQL stored procedures and triggers."
                },
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Queried large datasets in Snowflake database to isolate metrics for business intelligence reports."
                }
            ]
        },
        "HTML": {
            certificates: [
                { name: "Introduction to Front-End Development (Meta)", file: "Meta - frontEnd.pdf", issuer: "Meta", date: "November 16, 2023", id: "6ZUZZRXAP4EX", verifyUrl: "https://coursera.org/verify/6ZUZZRXAP4EX" }
            ],
            projects: [
                {
                    name: "Full-Stack Quiz Application",
                    tech: ["ReactJS", "Python", "SQL", "RESTful APIs"],
                    desc: "Architected and developed a scalable quiz application serving 1000+ concurrent users. Features real-time scoring, dynamic leaderboards, and optimized SQL schemas.",
                    github: "https://github.com/laxmikhilnani20"
                }
            ],
            experience: [
                {
                    role: "Front-End Engineer Intern",
                    company: "Meta Craftlab",
                    bullet: "Built responsive SvelteKit pages structured using semantic HTML elements for optimal SEO performance."
                }
            ]
        },
        "CSS": {
            certificates: [
                { name: "Introduction to Front-End Development (Meta)", file: "Meta - frontEnd.pdf", issuer: "Meta", date: "November 16, 2023", id: "6ZUZZRXAP4EX", verifyUrl: "https://coursera.org/verify/6ZUZZRXAP4EX" }
            ],
            projects: [
                {
                    name: "Full-Stack Quiz Application",
                    tech: ["ReactJS", "Python", "SQL", "RESTful APIs"],
                    desc: "Architected and developed a scalable quiz application serving 1000+ concurrent users. Features real-time scoring, dynamic leaderboards, and optimized SQL schemas.",
                    github: "https://github.com/laxmikhilnani20"
                }
            ],
            experience: [
                {
                    role: "Front-End Engineer Intern",
                    company: "Meta Craftlab",
                    bullet: "Styled user dashboard views and responsive grid layouts utilizing advanced CSS frameworks and custom Svelte styling blocks."
                }
            ]
        },
        "ReactJS": {
            certificates: [
                { name: "Introduction to Front-End Development (Meta)", file: "Meta - frontEnd.pdf", issuer: "Meta", date: "November 16, 2023", id: "6ZUZZRXAP4EX", verifyUrl: "https://coursera.org/verify/6ZUZZRXAP4EX" }
            ],
            projects: [
                {
                    name: "Full-Stack Quiz Application",
                    tech: ["ReactJS", "Python", "SQL", "RESTful APIs"],
                    desc: "Architected and developed a scalable quiz application serving 1000+ concurrent users. Features real-time scoring, dynamic leaderboards, and optimized SQL schemas.",
                    github: "https://github.com/laxmikhilnani20"
                }
            ],
            experience: [
                {
                    role: "Front-End Engineer Intern",
                    company: "Meta Craftlab",
                    bullet: "Studied components state management and designed modular code blocks compatible with modern reactive frameworks (Svelte/React)."
                }
            ]
        },
        "Node.js": {
            certificates: [
                { name: "Full Stack Developer Internship Completion", file: "metacraftlab.pdf", issuer: "Meta Craftlab Private Limited", date: "June 1, 2024 – July 12, 2024", id: "q6a41Ve2fZ" }
            ],
            projects: [
                {
                    name: "Full-Stack Quiz Application",
                    tech: ["ReactJS", "Python", "SQL", "RESTful APIs"],
                    desc: "Architected and developed a scalable quiz application serving 1000+ concurrent users with Node.js backend considerations.",
                    github: "https://github.com/laxmikhilnani20"
                }
            ],
            experience: [
                {
                    role: "Front-End Engineer Intern",
                    company: "Meta Craftlab",
                    bullet: "Connected frontend work with Node.js backend services through API endpoints in Git-managed repositories."
                }
            ]
        },
        "Express.js": {
            certificates: [
                { name: "Full Stack Developer Internship Completion", file: "metacraftlab.pdf", issuer: "Meta Craftlab Private Limited", date: "June 1, 2024 – July 12, 2024", id: "q6a41Ve2fZ" }
            ],
            projects: [
                {
                    name: "Full-Stack Quiz Application",
                    tech: ["ReactJS", "Python", "SQL", "RESTful APIs"],
                    desc: "Architected and developed a scalable quiz application serving 1000+ concurrent users, communicating with routing modules.",
                    github: "https://github.com/laxmikhilnani20"
                }
            ],
            experience: [
                {
                    role: "Front-End Engineer Intern",
                    company: "Meta Craftlab",
                    bullet: "Built client API requests mapping directly to routing logic on Express.js server frameworks."
                }
            ]
        },
        "MongoDB": {
            certificates: [
                { name: "Research: AI and Blockchain for Decentralized E-Voting System", file: "AI and Blockchain.pdf", issuer: "IEEE Conference", date: "June 26–28, 2024", id: "None" }
            ],
            projects: [
                {
                    name: "Blockchain Event Verification System",
                    tech: ["Python", "MongoDB", "Flask", "Blockchain"],
                    desc: "Developed a secure blockchain-based event verification website for SIT Nagpur ensuring reliable and tamper-proof event records in MongoDB.",
                    github: "https://github.com/laxmikhilnani20"
                }
            ],
            experience: []
        },
        "MySQL": {
            certificates: [
                { name: "Database Foundations (Oracle Academy)", file: "Oracle- database foundations.pdf", issuer: "Oracle Academy", date: "August 26, 2024", id: "None" }
            ],
            projects: [
                {
                    name: "Full-Stack Quiz Application",
                    tech: ["ReactJS", "Python", "SQL", "RESTful APIs"],
                    desc: "Integrated SQL schema definitions and structured relational databases using MySQL paradigms.",
                    github: "https://github.com/laxmikhilnani20"
                }
            ],
            experience: []
        },
        "PostgreSQL": {
            certificates: [
                { name: "GDG Code Vipassana - Postgres AI Applications", file: "code_vipasana.pdf", issuer: "GDG Cloud Kochi", date: "Season 13", id: "None" }
            ],
            projects: [],
            experience: []
        },
        "TensorFlow": {
            certificates: [
                { name: "Machine Learning Specialization", file: "machine_learning_8HI3GLH0P7Q4.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "8HI3GLH0P7Q4", verifyUrl: "https://coursera.org/verify/specialization/8HI3GLH0P7Q4" },
                { name: "Advanced Learning Algorithms", file: "Coursera N2VOOAM1L7BA.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "N2VOOAM1L7BA", verifyUrl: "https://coursera.org/verify/N2VOOAM1L7BA" }
            ],
            projects: [
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "GenAI", "Streamlit", "TensorFlow"],
                    desc: "Integrated NLP libraries and deep learning text embedding models to check documentation against regulatory rules.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                }
            ],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Used Hugging Face transformers and custom Deep Learning model structures for intelligent tutoring modules."
                }
            ]
        },
        "Keras": {
            certificates: [
                { name: "Machine Learning Specialization", file: "machine_learning_8HI3GLH0P7Q4.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "8HI3GLH0P7Q4", verifyUrl: "https://coursera.org/verify/specialization/8HI3GLH0P7Q4" },
                { name: "Advanced Learning Algorithms", file: "Coursera N2VOOAM1L7BA.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "N2VOOAM1L7BA", verifyUrl: "https://coursera.org/verify/N2VOOAM1L7BA" }
            ],
            projects: [
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "GenAI", "Streamlit", "Keras"],
                    desc: "Optimized model validation pipelines using Keras layers for NLP classification tasks.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                }
            ],
            experience: []
        },
        "Scikit-learn": {
            certificates: [
                { name: "Machine Learning Specialization", file: "machine_learning_8HI3GLH0P7Q4.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "8HI3GLH0P7Q4", verifyUrl: "https://coursera.org/verify/specialization/8HI3GLH0P7Q4" },
                { name: "Supervised Machine Learning", file: "Coursera 6VM5RWLKJLP3.pdf", issuer: "Stanford Online", date: "July 15, 2024", id: "6VM5RWLKJLP3", verifyUrl: "https://coursera.org/verify/6VM5RWLKJLP3" }
            ],
            projects: [
                {
                    name: "Macro-Economic Predictive Engine",
                    tech: ["Python", "Streamlit", "Scikit-learn", "Ensemble ML", "Pandas"],
                    desc: "Trained and compared 35+ ensemble models (RandomForests, GradientBoosting, Regressions) in Scikit-learn to forecast African trade trends.",
                    github: "https://github.com/laxmikhilnani20/DS_Mini_Project",
                    demo: "https://ds-mini-project.streamlit.app"
                }
            ],
            experience: [
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Applied Scikit-learn algorithms for data mining and predictive analysis on consumer metrics."
                }
            ]
        },
        "NLTK": {
            certificates: [
                { name: "Infosys Springboard AI Completion Letter", file: "infosys.pdf", issuer: "Infosys", date: "March 4, 2025", id: "None" }
            ],
            projects: [
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "GenAI", "Streamlit", "NLTK"],
                    desc: "Leveraged NLTK for text preprocessing, tokenization, and formatting compliance rules to train context match models.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                }
            ],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Built an ATS resume parser in Python and NLP/NLTK that reformats profiles to match company-specific requirements."
                },
                {
                    role: "Springboard Intern",
                    company: "Infosys",
                    bullet: "Built a legal compliance checker using RAG, writing NLP-based retrieval prompts and structuring documents with regex and NLTK."
                }
            ]
        },
        "Pandas": {
            certificates: [
                { name: "Python for Data Science, AI & Development (IBM)", file: "IBM Data Certificate.pdf", issuer: "IBM", date: "November 13, 2023", id: "TCVNMB8UUF58", verifyUrl: "https://coursera.org/verify/TCVNMB8UUF58" }
            ],
            projects: [
                {
                    name: "Macro-Economic Predictive Engine",
                    tech: ["Python", "Streamlit", "Scikit-learn", "Ensemble ML", "Pandas"],
                    desc: "Utilized Pandas DataFrames for complex aggregation, cleaning, and preprocessing of over 35 African economic datasets.",
                    github: "https://github.com/laxmikhilnani20/DS_Mini_Project",
                    demo: "https://ds-mini-project.streamlit.app"
                }
            ],
            experience: [
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Handled large datasets in Snowflake and Python; cleaned and formatted structured data with Pandas for analytics dashboard builds."
                }
            ]
        },
        "NumPy": {
            certificates: [
                { name: "Python for Data Science, AI & Development (IBM)", file: "IBM Data Certificate.pdf", issuer: "IBM", date: "November 13, 2023", id: "TCVNMB8UUF58", verifyUrl: "https://coursera.org/verify/TCVNMB8UUF58" }
            ],
            projects: [
                {
                    name: "Macro-Economic Predictive Engine",
                    tech: ["Python", "Streamlit", "Scikit-learn", "Ensemble ML", "NumPy"],
                    desc: "Executed matrix operations and mathematical arrays calculations inside training pipelines for ensemble model performance.",
                    github: "https://github.com/laxmikhilnani20/DS_Mini_Project",
                    demo: "https://ds-mini-project.streamlit.app"
                }
            ],
            experience: [
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Performed rapid mathematical calculations and dataset array manipulations using NumPy."
                }
            ]
        },
        "Matplotlib": {
            certificates: [
                { name: "Python for Data Science, AI & Development (IBM)", file: "IBM Data Certificate.pdf", issuer: "IBM", date: "November 13, 2023", id: "TCVNMB8UUF58", verifyUrl: "https://coursera.org/verify/TCVNMB8UUF58" }
            ],
            projects: [
                {
                    name: "Macro-Economic Predictive Engine",
                    tech: ["Python", "Streamlit", "Scikit-learn", "Ensemble ML", "Matplotlib"],
                    desc: "Rendered comparative trend line charts and prediction curve graphs displayed inside the interactive user interface.",
                    github: "https://github.com/laxmikhilnani20/DS_Mini_Project",
                    demo: "https://ds-mini-project.streamlit.app"
                }
            ],
            experience: [
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Generated custom data visualization plots with Matplotlib to present quarterly analysis charts to management."
                }
            ]
        },
        "Seaborn": {
            certificates: [
                { name: "Python for Data Science, AI & Development (IBM)", file: "IBM Data Certificate.pdf", issuer: "IBM", date: "November 13, 2023", id: "TCVNMB8UUF58", verifyUrl: "https://coursera.org/verify/TCVNMB8UUF58" }
            ],
            projects: [
                {
                    name: "Macro-Economic Predictive Engine",
                    tech: ["Python", "Streamlit", "Scikit-learn", "Ensemble ML", "Seaborn"],
                    desc: "Plotted correlation heatmaps and distribution diagrams to illustrate economic forecasting values.",
                    github: "https://github.com/laxmikhilnani20/DS_Mini_Project",
                    demo: "https://ds-mini-project.streamlit.app"
                }
            ],
            experience: [
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Designed heatmap plots and correlation matrix figures in Seaborn to reveal hidden customer patterns."
                }
            ]
        },
        "Scipy": {
            certificates: [
                { name: "Machine Learning Specialization", file: "machine_learning_8HI3GLH0P7Q4.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "8HI3GLH0P7Q4", verifyUrl: "https://coursera.org/verify/specialization/8HI3GLH0P7Q4" }
            ],
            projects: [
                {
                    name: "Macro-Economic Predictive Engine",
                    tech: ["Python", "Streamlit", "Scikit-learn", "Scipy"],
                    desc: "Employed SciPy stats packages to execute correlation tests and validate normal distribution assumptions.",
                    github: "https://github.com/laxmikhilnani20/DS_Mini_Project",
                    demo: "https://ds-mini-project.streamlit.app"
                }
            ],
            experience: []
        },
        "BeautifulSoup": {
            certificates: [
                { name: "Python for Data Science, AI & Development (IBM)", file: "IBM Data Certificate.pdf", issuer: "IBM", date: "November 13, 2023", id: "TCVNMB8UUF58", verifyUrl: "https://coursera.org/verify/TCVNMB8UUF58" }
            ],
            projects: [
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "BeautifulSoup"],
                    desc: "Extracted legal texts from public web pages using BeautifulSoup HTML parsers to compile training datasets.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                }
            ],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Developed components of a sales outreach tool using BeautifulSoup to parse target prospect bio info."
                }
            ]
        },
        "OpenCV": {
            certificates: [
                { name: "Machine Learning Specialization", file: "machine_learning_8HI3GLH0P7Q4.pdf", issuer: "Stanford Online & DeepLearning.AI", date: "August 3, 2024", id: "8HI3GLH0P7Q4", verifyUrl: "https://coursera.org/verify/specialization/8HI3GLH0P7Q4" }
            ],
            projects: [
                {
                    name: "Real-Time Missing Person Detection",
                    tech: ["Python", "OpenCV", "Multithreading", "Computer Vision", "MTCNN", "FaceNet"],
                    desc: "Face-matching system that processes live IP camera feeds in real time using OpenCV frame reading and preprocessing pipelines, designed for law enforcement use-cases.",
                    github: "https://github.com/laxmikhilnani20/Finding_Missing_Person"
                },
                {
                    name: "License Plate Detection",
                    tech: ["Python", "OpenCV", "YOLO", "Deep Learning"],
                    desc: "End-to-end computer vision pipeline using OpenCV to detect and extract vehicle license plates from images and video streams.",
                    github: "https://github.com/laxmikhilnani20/Automatic-License-Plate-Detection"
                }
            ],
            experience: [
                {
                    role: "Part-time AI Intern",
                    company: "Baseraa",
                    bullet: "Delivered an end-to-end Automated License Plate Recognition (ALPR) system using custom OCR pipelines built on OpenCV for the PARKQ application."
                }
            ]
        },
        "ServiceNow": {
            certificates: [
                { name: "ServiceNow Certified System Administrator", file: "CSA Certificate Laxmi.pdf", issuer: "ServiceNow", date: "May 3, 2025", id: "27087295" },
                { name: "ServiceNow Certified Application Developer", file: "CAD certificate.pdf", issuer: "ServiceNow", date: "May 29, 2025", id: "27157801" }
            ],
            projects: [],
            experience: []
        },
        "AWS": {
            certificates: [
                { name: "GDG Code Vipassana - Postgres AI Applications", file: "code_vipasana.pdf", issuer: "GDG Cloud Kochi", date: "Season 13", id: "None" }
            ],
            projects: [],
            experience: []
        },
        "Git": {
            certificates: [
                { name: "Software Engineer Intern Certificate", file: "HakerrankSDE.pdf", issuer: "HackerRank", date: "May 25, 2024", id: "8ECD5314531F" }
            ],
            projects: [
                {
                    name: "Real-Time Missing Person Detection",
                    tech: ["Python", "OpenCV", "Multithreading", "Computer Vision"],
                    desc: "Managed feature branches and version controls with Git workflows.",
                    github: "https://github.com/laxmikhilnani20/Finding_Missing_Person"
                },
                {
                    name: "Macro-Economic Predictive Engine",
                    tech: ["Python", "Streamlit", "Scikit-learn", "Ensemble ML", "Pandas"],
                    desc: "Maintained repository and Streamlit deployment synchronizations using Git.",
                    github: "https://github.com/laxmikhilnani20/DS_Mini_Project",
                    demo: "https://ds-mini-project.streamlit.app"
                },
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "GenAI"],
                    desc: "Managed multi-developer branches and compliance model parameters committing version controls.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                },
                {
                    name: "Blockchain Event Verification System",
                    tech: ["Python", "MongoDB", "Flask", "Blockchain"],
                    desc: "Developed a secure blockchain-based event verification website using Git version tracking.",
                    github: "https://github.com/laxmikhilnani20"
                },
                {
                    name: "Full-Stack Quiz Application",
                    tech: ["ReactJS", "Python", "SQL", "RESTful APIs"],
                    desc: "Managed collaborative React frontend and Python backend source branches via Git/GitHub repository merges.",
                    github: "https://github.com/laxmikhilnani20"
                }
            ],
            experience: [
                {
                    role: "Front-End Engineer Intern",
                    company: "Meta Craftlab",
                    bullet: "Built SvelteKit components as part of an Agile team, connecting frontend work with backend APIs through Git-managed workflows."
                }
            ]
        },
        "GitHub": {
            certificates: [
                { name: "Software Engineer Intern Certificate", file: "HakerrankSDE.pdf", issuer: "HackerRank", date: "May 25, 2024", id: "8ECD5314531F" }
            ],
            projects: [
                {
                    name: "devstar",
                    tech: ["HTML5", "CSS3", "JavaScript", "GitHub"],
                    desc: "Published open source repository with detailed documentation and automated build actions on GitHub.",
                    github: "https://github.com/laxmikhilnani20/devstar"
                }
            ],
            experience: [
                {
                    role: "Front-End Engineer Intern",
                    company: "Meta Craftlab",
                    bullet: "Managed code reviews, resolved pull request conflicts, and maintained project tasks via GitHub."
                }
            ]
        },
        "Docker": {
            certificates: [
                { name: "Red Hat System Administration I (RH124)", file: "Redhat.pdf", issuer: "Red Hat", date: "March 6, 2024", id: "None" }
            ],
            projects: [
                {
                    name: "Real-Time Missing Person Detection",
                    tech: ["Python", "OpenCV", "Multithreading", "Docker"],
                    desc: "Containerized the detection app environment using Docker for consistent cross-platform deployment.",
                    github: "https://github.com/laxmikhilnani20/Finding_Missing_Person"
                }
            ],
            experience: []
        },
        "Linux": {
            certificates: [
                { name: "Red Hat System Administration I (RH124)", file: "Redhat.pdf", issuer: "Red Hat", date: "March 6, 2024", id: "None" }
            ],
            projects: [
                {
                    name: "Real-Time Missing Person Detection",
                    tech: ["Python", "OpenCV", "Multithreading", "Linux"],
                    desc: "Deployed real-time image processing daemon scripts scheduled on Ubuntu Linux servers.",
                    github: "https://github.com/laxmikhilnani20/Finding_Missing_Person"
                }
            ],
            experience: []
        },
        "Microsoft Excel": {
            certificates: [
                { name: "Data Science Intern Certificate of Completion", file: "First Impression.pdf", issuer: "First Impression Technologies", date: "July – August 2024", id: "None" }
            ],
            projects: [],
            experience: [
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Imported large CSV database queries to create Pivot Tables and Excel charts for quick stakeholder trends review."
                }
            ]
        },
        "PowerBI": {
            certificates: [
                { name: "Data Science Intern Certificate of Completion", file: "First Impression.pdf", issuer: "First Impression Technologies", date: "July – August 2024", id: "None" }
            ],
            projects: [],
            experience: [
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Engineered SQL datasets connections to PowerBI dashboard, tracking performance indicators."
                }
            ]
        },
        "Microsoft Power Automate": {
            certificates: [],
            projects: [],
            experience: [
                {
                    role: "Graduate Engineer Trainee (AI Engineering)",
                    company: "National Highways Infra Trust (NHIT)",
                    bullet: "Engineering automated workflows via Microsoft Power Automate, integrating LLM orchestration to extract and validate operational metrics."
                }
            ]
        },
        "Tableau": {
            certificates: [
                { name: "Data Science Intern Certificate of Completion", file: "First Impression.pdf", issuer: "First Impression Technologies", date: "July – August 2024", id: "None" }
            ],
            projects: [],
            experience: [
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Designed visualization reports inside Tableau to showcase data relationships to decision makers."
                }
            ]
        },
        "IBM SPSS": {
            certificates: [
                { name: "Data Science Intern Certificate of Completion", file: "First Impression.pdf", issuer: "First Impression Technologies", date: "July – August 2024", id: "None" }
            ],
            projects: [],
            experience: []
        },
        "Machine Learning": {
            certificates: [
                { name: "Machine Learning Specialization", file: "machine_learning_8HI3GLH0P7Q4.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "8HI3GLH0P7Q4", verifyUrl: "https://coursera.org/verify/specialization/8HI3GLH0P7Q4" },
                { name: "Supervised Machine Learning", file: "Coursera 6VM5RWLKJLP3.pdf", issuer: "Stanford Online", date: "July 15, 2024", id: "6VM5RWLKJLP3", verifyUrl: "https://coursera.org/verify/6VM5RWLKJLP3" },
                { name: "Unsupervised Learning, Recommenders, Reinforcement Learning", file: "Coursera CJMX1K4PADUM.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "CJMX1K4PADUM", verifyUrl: "https://coursera.org/verify/CJMX1K4PADUM" },
                { name: "GDG Code Vipassana - Postgres AI Applications", file: "code_vipasana.pdf", issuer: "GDG Cloud Kochi", date: "Season 13", id: "None" }
            ],
            projects: [
                {
                    name: "Macro-Economic Predictive Engine",
                    tech: ["Python", "Streamlit", "Scikit-learn", "Ensemble ML"],
                    desc: "Trained and compared 35+ ensemble models to forecast African trade trends; built predictive intelligence algorithms.",
                    github: "https://github.com/laxmikhilnani20/DS_Mini_Project",
                    demo: "https://ds-mini-project.streamlit.app"
                },
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "GenAI"],
                    desc: "Built legal checker parsing rules and scanning context documents based on custom classification models.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                }
            ],
            experience: [
                {
                    role: "Springboard Intern",
                    company: "Infosys",
                    bullet: "Built a legal compliance checker using RAG: set up the vector knowledge base, wrote the retrieval and generation prompts, and put together a full-stack interface for end users."
                },
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Designed predictive models to automate data analysis tasks."
                }
            ]
        },
        "Data Science": {
            certificates: [
                { name: "Python for Data Science, AI & Development (IBM)", file: "IBM Data Certificate.pdf", issuer: "IBM", date: "November 13, 2023", id: "TCVNMB8UUF58", verifyUrl: "https://coursera.org/verify/TCVNMB8UUF58" },
                { name: "Data Science Intern Certificate of Completion", file: "First Impression.pdf", issuer: "First Impression Technologies", date: "July – August 2024", id: "None" },
                { name: "AI in Finance Research Publication", file: "AI in Finance.pdf", issuer: "Research Publication", date: "2024", id: "None" }
            ],
            projects: [
                {
                    name: "Macro-Economic Predictive Engine",
                    tech: ["Python", "Streamlit", "Scikit-learn", "Ensemble ML", "Pandas"],
                    desc: "Conducted data exploration, pre-processing, feature engineering, and ensemble prediction on global trade indicators.",
                    github: "https://github.com/laxmikhilnani20/DS_Mini_Project",
                    demo: "https://ds-mini-project.streamlit.app"
                }
            ],
            experience: [
                {
                    role: "Academic Trainee",
                    company: "HCL Technologies",
                    bullet: "Working with Snowflake database optimization and Python data pipelines to clean structured datasets."
                },
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Handled large datasets in Snowflake and Python; built dashboards that made it easier for the team to spot trends and make decisions."
                }
            ]
        },
        "Deep Learning": {
            certificates: [
                { name: "Machine Learning Specialization", file: "machine_learning_8HI3GLH0P7Q4.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "8HI3GLH0P7Q4", verifyUrl: "https://coursera.org/verify/specialization/8HI3GLH0P7Q4" },
                { name: "Advanced Learning Algorithms", file: "Coursera N2VOOAM1L7BA.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "N2VOOAM1L7BA", verifyUrl: "https://coursera.org/verify/N2VOOAM1L7BA" }
            ],
            projects: [
                {
                    name: "Real-Time Missing Person Detection",
                    tech: ["Python", "OpenCV", "Multithreading", "Computer Vision"],
                    desc: "Employed Deep Learning facial embeddings models matching live feeds parameters in sub-second latency.",
                    github: "https://github.com/laxmikhilnani20/Finding_Missing_Person"
                },
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "GenAI"],
                    desc: "Implemented neural token embeddings classifiers using transformer layers.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                }
            ],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Built an interactive 3D AI tutoring platform (Project Aura) using Google GenAI Studio and Hugging Face Transformers for real-time, personalised student interaction."
                }
            ]
        },
        "Natural Language Processing": {
            certificates: [
                { name: "Infosys Springboard AI Completion Letter", file: "infosys.pdf", issuer: "Infosys", date: "March 4, 2025", id: "None" }
            ],
            projects: [
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "GenAI"],
                    desc: "Built legal checker text extraction, query matching, and context summaries using Hugging Face language pipelines.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                }
            ],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Developed a sales outreach tool that takes a prospect's LinkedIn profile and runs it through a chained NLP/LLM pipeline to generate personalized messages; also built an NLP-based ATS resume parser."
                },
                {
                    role: "Springboard Intern",
                    company: "Infosys",
                    bullet: "Built a legal compliance checker using RAG: set up the vector knowledge base, wrote the NLP retrieval and generation prompts."
                }
            ]
        },
        "Computer Vision": {
            certificates: [
                { name: "Machine Learning Specialization", file: "machine_learning_8HI3GLH0P7Q4.pdf", issuer: "Stanford Online & DeepLearning.AI", date: "August 3, 2024", id: "8HI3GLH0P7Q4", verifyUrl: "https://coursera.org/verify/specialization/8HI3GLH0P7Q4" },
                { name: "Advanced Learning Algorithms", file: "Coursera N2VOOAM1L7BA.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "N2VOOAM1L7BA", verifyUrl: "https://coursera.org/verify/N2VOOAM1L7BA" }
            ],
            projects: [
                {
                    name: "Real-Time Missing Person Detection",
                    tech: ["Python", "OpenCV", "Multithreading", "Computer Vision", "MTCNN", "FaceNet"],
                    desc: "Designed sub-second face matching pipelines extracting facial keypoints and comparing against a verification database. Built for law enforcement with multi-threaded IP camera processing.",
                    github: "https://github.com/laxmikhilnani20/Finding_Missing_Person"
                },
                {
                    name: "License Plate Detection",
                    tech: ["Python", "OpenCV", "YOLO", "Deep Learning"],
                    desc: "End-to-end object detection pipeline using YOLO and OpenCV to detect and extract vehicle license plates from images and video.",
                    github: "https://github.com/laxmikhilnani20/Automatic-License-Plate-Detection"
                }
            ],
            experience: [
                {
                    role: "Part-time AI Intern",
                    company: "Baseraa",
                    bullet: "Delivered an end-to-end Automated License Plate Recognition (ALPR) system — a live computer vision pipeline for the PARKQ application, enhancing parking workflow automation through custom OCR pipelines."
                }
            ]
        },
        "Blockchain": {
            certificates: [
                { name: "Research: AI and Blockchain for Decentralized E-Voting System", file: "AI and Blockchain.pdf", issuer: "IEEE Conference", date: "June 26–28, 2024", id: "None" }
            ],
            projects: [],
            experience: []
        },
        "Cloud Computing": {
            certificates: [
                { name: "GDG Code Vipassana - Postgres AI Applications", file: "code_vipasana.pdf", issuer: "GDG Cloud Kochi", date: "Season 13", id: "None" }
            ],
            projects: [],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Built sales outreach automation tools deploying scripts and LLM prompts via Dify and n8n cloud server orchestrations."
                }
            ]
        },
        "IoT": {
            certificates: [
                { name: "IEEE Research: Advanced Technology in Energy-Efficient Dew Computing", file: "AI and Blockchain.pdf", issuer: "IEEE ICSD 2024 — Uttaranchal University", date: "May 2–3, 2024", id: "None" }
            ],
            projects: [],
            experience: []
        },
        "TypeScript": {
            certificates: [],
            projects: [],
            experience: [
                {
                    role: "Front-End Engineer Intern",
                    company: "Meta Craftlab",
                    bullet: "Built SvelteKit components in an Agile team using JavaScript/TypeScript, connecting frontend work with backend APIs through Git-managed workflows."
                }
            ]
        },
        "PL/SQL": {
            certificates: [
                { name: "Database Foundations (Oracle Academy)", file: "Oracle- database foundations.pdf", issuer: "Oracle Academy", date: "August 26, 2024", id: "None" }
            ],
            projects: [],
            experience: [
                {
                    role: "Academic Trainee",
                    company: "HCL Technologies",
                    bullet: "Writing PL/SQL stored procedures, functions, and triggers to support database workflows in a production environment."
                }
            ]
        },
        "RAG Pipelines": {
            certificates: [
                { name: "Infosys Springboard AI Completion Letter", file: "infosys.pdf", issuer: "Infosys", date: "March 4, 2025", id: "None" }
            ],
            projects: [
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "GenAI", "Streamlit"],
                    desc: "Built a legal compliance checker using RAG: set up the vector knowledge base, wrote the retrieval and generation prompts, and built a full-stack interface for end users.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                }
            ],
            experience: [
                {
                    role: "Graduate Engineer Trainee (AI Engineering)",
                    company: "National Highways Infra Trust (NHIT)",
                    bullet: "Architecting domain-specific RAG pipelines to streamline querying across highway infrastructure documentation, regulatory compliances, and contracts."
                },
                {
                    role: "Springboard Intern",
                    company: "Infosys",
                    bullet: "Built a legal compliance checker using RAG backed by a vector knowledge base and retrieval + generation prompts."
                }
            ]
        },
        "Agentic Workflows": {
            certificates: [],
            projects: [],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Deployed multi-agent AI systems (interactive 3D tutor and automated LinkedIn outreach bots), reducing manual operational time across internal workflows using Dify, n8n, and Hugging Face Transformers."
                }
            ]
        },
        "LLM Chaining": {
            certificates: [],
            projects: [],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Developed a sales outreach tool with a chained LLM pipeline — takes a product + LinkedIn profile, generates a tailored message, and sends it via Dify and n8n automatically."
                }
            ]
        },
        "Prompt Engineering": {
            certificates: [],
            projects: [
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "Prompt Engineering", "Streamlit"],
                    desc: "Wrote the retrieval and generation prompts that turn a legal question into a grounded, cited compliance answer.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                }
            ],
            experience: [
                {
                    role: "Graduate Engineer Trainee (AI Engineering)",
                    company: "National Highways Infra Trust (NHIT)",
                    bullet: "Integrating LLM orchestration to extract and validate operational metrics from highway infrastructure documents."
                }
            ]
        },
        "Hugging Face Transformers": {
            certificates: [
                { name: "Machine Learning Specialization", file: "machine_learning_8HI3GLH0P7Q4.pdf", issuer: "Stanford Online", date: "August 3, 2024", id: "8HI3GLH0P7Q4", verifyUrl: "https://coursera.org/verify/specialization/8HI3GLH0P7Q4" }
            ],
            projects: [],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Built an interactive 3D AI tutoring platform (Project Aura) using Google GenAI Studio and Hugging Face Transformers for real-time, personalised student interaction."
                }
            ]
        },
        "LangChain": {
            certificates: [],
            projects: [
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "LangChain", "Vector Database"],
                    desc: "Built the retrieval-augmented answering flow for the legal compliance checker: vector knowledge base, retriever and prompt chain.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                }
            ],
            experience: [
                {
                    role: "Springboard Intern",
                    company: "Infosys",
                    bullet: "Wired the vector knowledge base, retriever and generation prompt chain for the legal compliance checker."
                }
            ]
        },
        "Dify": {
            certificates: [],
            projects: [],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Built and deployed multi-agent workflows with Dify and n8n, including a chained LLM outreach pipeline and an interactive 3D tutor."
                }
            ]
        },
        "n8n": {
            certificates: [],
            projects: [],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Automated the sales outreach flow end-to-end with n8n — from product + LinkedIn profile input to a generated, tailored message sent automatically."
                }
            ]
        },
        "GCP": {
            certificates: [
                { name: "GDG Code Vipassana - Postgres AI Applications", file: "code_vipasana.pdf", issuer: "GDG Cloud Kochi", date: "Season 13", id: "None" }
            ],
            projects: [],
            experience: [
                {
                    role: "AI Engineer Intern",
                    company: "HumanizeIQ",
                    bullet: "Built the interactive 3D AI tutor (Project Aura) on Google GenAI Studio and Hugging Face Transformers."
                }
            ]
        },
        "Snowflake": {
            certificates: [],
            projects: [],
            experience: [
                {
                    role: "Academic Trainee",
                    company: "HCL Technologies",
                    bullet: "Designed advanced Snowflake schemas, configured virtual warehouses and optimised queries for production-scale structured datasets."
                },
                {
                    role: "Data Science Intern",
                    company: "First Impression Technologies",
                    bullet: "Handled large datasets in Snowflake and Python; built dashboards that made it easier for the team to spot trends and make decisions."
                }
            ]
        },
        "REST APIs": {
            certificates: [],
            projects: [
                {
                    name: "Full-Stack Quiz Application",
                    tech: ["ReactJS", "Python", "SQL", "RESTful APIs"],
                    desc: "Architected and developed a scalable quiz application serving 1000+ concurrent users with real-time scoring, dynamic leaderboards, and optimised SQL schemas.",
                    github: "https://github.com/laxmikhilnani20/ifsd-project"
                }
            ],
            experience: [
                {
                    role: "Front-End Engineer Intern",
                    company: "Meta Craftlab",
                    bullet: "Connected frontend work with backend APIs through Git-managed workflows."
                }
            ]
        },
        "Streamlit": {
            certificates: [],
            projects: [
                {
                    name: "AI-Powered Regulatory Compliance Checker",
                    tech: ["Python", "RAG", "NLP", "GenAI", "Streamlit"],
                    desc: "Built a legal compliance checker using RAG: set up the vector knowledge base, wrote the retrieval and generation prompts, and built a full-stack interface for end users.",
                    github: "https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant"
                },
                {
                    name: "Macro-Economic Predictive Engine",
                    tech: ["Python", "Streamlit", "Scikit-learn", "Ensemble ML"],
                    desc: "Shipped 35+ benchmarked ensemble models as an interactive Streamlit app with live scenario simulation.",
                    github: "https://github.com/laxmikhilnani20/DS_Mini_Project",
                    demo: "https://ds-mini-project.streamlit.app"
                }
            ],
            experience: []
        }
    };

    const skillModal = document.getElementById('skillModal');
    const skillModalName = document.getElementById('skillModalName');
    const closeSkillModalBtn = document.getElementById('closeSkillModal');

    function openSkillModal(skillName) {
        if (!skillModal || !skillModalName) return;
        skillModalName.textContent = skillName;
        
        const certsList = document.querySelector('#skillProofCerts .proof-list');
        const projList = document.querySelector('#skillProofProjects .projects-proof-list');
        const expList = document.querySelector('#skillProofExp .experience-proof-list');
        
        if (certsList) certsList.innerHTML = '';
        if (projList) projList.innerHTML = '';
        if (expList) expList.innerHTML = '';
        
        const proofs = skillProofs[skillName] || { certificates: [], projects: [], experience: [] };
        
        // Show/Hide and Populate Certificates
        const certsSection = document.getElementById('skillProofCerts');
        if (certsSection) {
            if (proofs.certificates && proofs.certificates.length > 0) {
                certsSection.style.display = 'block';
                proofs.certificates.forEach(c => {
                    const li = document.createElement('li');
                    if (c.file) {
                        li.innerHTML = `<strong>${c.name}</strong> – <a href="#" class="view-proof-pdf" data-pdf="proofs/${c.file}" data-title="${c.name}" data-issuer="${c.issuer}" data-date="${c.date}" data-id="${c.id}" data-verify="${c.verifyUrl || ''}">View PDF Proof</a>`;
                    } else {
                        li.innerHTML = `<strong>${c.name}</strong>`;
                    }
                    certsList.appendChild(li);
                });
            } else {
                certsSection.style.display = 'none';
            }
        }
        
        // Show/Hide and Populate Projects
        const projsSection = document.getElementById('skillProofProjects');
        if (projsSection) {
            if (proofs.projects && proofs.projects.length > 0) {
                projsSection.style.display = 'block';
                proofs.projects.forEach(p => {
                    const item = document.createElement('div');
                    item.className = 'project-proof-item';
                    
                    let techHtml = '';
                    if (p.tech && p.tech.length > 0) {
                        techHtml = `<div class="project-proof-tech">${p.tech.map(t => `<span>${t}</span>`).join('')}</div>`;
                    }
                    
                    let linksHtml = '';
                    if (p.demo || p.github) {
                        linksHtml = '<div class="project-proof-links">';
                        if (p.demo) {
                            linksHtml += `<a href="${p.demo}" target="_blank" class="btn btn-primary"><i class="fas fa-play"></i> Live Demo</a>`;
                        }
                        if (p.github) {
                            linksHtml += `<a href="${p.github}" target="_blank" class="btn btn-secondary"><i class="fab fa-github"></i> GitHub</a>`;
                        }
                        linksHtml += '</div>';
                    }
                    
                    item.innerHTML = `
                        <h5>${p.name}</h5>
                        <p>${p.desc}</p>
                        ${techHtml}
                        ${linksHtml}
                    `;
                    projList.appendChild(item);
                });
            } else {
                projsSection.style.display = 'none';
            }
        }
        
        // Show/Hide and Populate Experience
        const expSection = document.getElementById('skillProofExp');
        if (expSection) {
            if (proofs.experience && proofs.experience.length > 0) {
                expSection.style.display = 'block';
                proofs.experience.forEach(e => {
                    const item = document.createElement('div');
                    item.className = 'experience-proof-item';
                    item.innerHTML = `
                        <h5>${e.role} @ ${e.company}</h5>
                        <p>${e.bullet}</p>
                    `;
                    expList.appendChild(item);
                });
            } else {
                expSection.style.display = 'none';
            }
        }
        
        // Bind dynamic certificate PDF previews from inside skill modal
        if (certsList) {
            certsList.querySelectorAll('.view-proof-pdf').forEach(lnk => {
                lnk.addEventListener('click', function(e) {
                    e.preventDefault();
                    const pdf = this.getAttribute('data-pdf');
                    const title = this.getAttribute('data-title');
                    const issuer = this.getAttribute('data-issuer');
                    const date = this.getAttribute('data-date');
                    const id = this.getAttribute('data-id') || 'N/A';
                    const verify = this.getAttribute('data-verify') || '';
                    
                    skillModal.classList.remove('show');
                    openPdfModal(pdf, title, issuer, date, id, verify);
                });
            });
        }
        
        skillModal.classList.add('show');
    }

    // Attach click listeners to skill tags
    document.querySelectorAll('.skill-tag').forEach(tag => {
        tag.addEventListener('click', function() {
            const skillName = this.getAttribute('data-skill');
            if (skillName) {
                openSkillModal(skillName);
            }
        });
    });

    if (closeSkillModalBtn) {
        closeSkillModalBtn.addEventListener('click', function() {
            skillModal.classList.remove('show');
        });
    }

    // Close on click outside boundary
    window.addEventListener('click', function(e) {
        if (e.target === pdfModal) {
            pdfModal.classList.remove('show');
            pdfFrame.src = '';
        }
        if (e.target === skillModal) {
            skillModal.classList.remove('show');
        }
    });

    // Close modals on Esc keypress
    window.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            if (pdfModal && pdfModal.classList.contains('show')) {
                pdfModal.classList.remove('show');
                pdfFrame.src = '';
            }
            if (skillModal && skillModal.classList.contains('show')) {
                skillModal.classList.remove('show');
            }
        }
    });

    
    // Initialize all functionality
    updateActiveLink();
    toggleScrollToTop();
});

