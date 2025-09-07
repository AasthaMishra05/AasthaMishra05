// True Fractal Tree Generator
function initFractalTree() {
    const container = document.getElementById('fractal-container');
    if (!container) return;
    
    // Create SVG for fractal tree
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'fractal-tree');
    svg.setAttribute('width', '400');
    svg.setAttribute('height', '500');
    svg.setAttribute('viewBox', '0 0 400 500');
    
    // Add gradient definitions
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    
    // Branch gradient
    const branchGradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    branchGradient.setAttribute('id', 'branchGradient');
    branchGradient.setAttribute('x1', '0%');
    branchGradient.setAttribute('y1', '0%');
    branchGradient.setAttribute('x2', '0%');
    branchGradient.setAttribute('y2', '100%');
    
    const stops = [
        {offset: '0%', color: '#8B4513'},
        {offset: '30%', color: '#A0522D'},
        {offset: '60%', color: '#D2691E'},
        {offset: '100%', color: '#64ffda'}
    ];
    
    stops.forEach(stop => {
        const stopElement = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stopElement.setAttribute('offset', stop.offset);
        stopElement.setAttribute('stop-color', stop.color);
        branchGradient.appendChild(stopElement);
    });
    
    defs.appendChild(branchGradient);
    svg.appendChild(defs);
    
    container.appendChild(svg);
    
    // Fractal tree state
    let allBranches = [];
    let allNodes = [];
    let isGrowing = false;
    let isAnimating = false;
    
    // Mobile detection and optimization
    const isMobile = window.innerWidth <= 768;
    const maxDepth = isMobile ? 6 : 7; // Reduce depth on mobile for performance
    const branchAngle = Math.PI / 6; // 30 degrees
    const lengthRatio = 0.75;
    const angleVariation = Math.PI / 15; // Random angle variation
    const animationSpeed = isMobile ? 1.5 : 1; // Faster animations on mobile
    
    // Clear tree
    function clearTree() {
        allBranches = [];
        allNodes = [];
        svg.innerHTML = '';
        svg.appendChild(defs);
    }
    
    // Create a single branch
    function createBranch(x1, y1, x2, y2, depth) {
        const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
        const strokeWidth = Math.max(1.5, (maxDepth - depth + 1) * 1.8);
        
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
        line.setAttribute('stroke', 'url(#branchGradient)');
        line.setAttribute('stroke-width', strokeWidth);
        line.setAttribute('stroke-linecap', 'round');
        line.setAttribute('class', `branch-depth-${depth}`);
        
        // Initial state for animation - fully hidden
        line.style.strokeDasharray = length;
        line.style.strokeDashoffset = length;
        line.style.transition = `stroke-dashoffset ${0.4 / animationSpeed}s ease-out`; // Mobile-optimized animation
        
        svg.appendChild(line);
        
        return {
            element: line,
            x1, y1, x2, y2,
            depth,
            length,
            grown: false,
            id: `branch-${depth}-${allBranches.length}`
        };
    }
    
    // Create a node (dot) at branch endpoint
    function createNode(x, y, depth) {
        const radius = Math.max(2, (maxDepth - depth + 1) * 0.8);
        
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', x);
        circle.setAttribute('cy', y);
        circle.setAttribute('r', radius);
        circle.setAttribute('fill', depth < 3 ? '#8B4513' : '#64ffda');
        circle.setAttribute('stroke', '#ffffff');
        circle.setAttribute('stroke-width', '0.5');
        circle.setAttribute('class', `node-depth-${depth}`);
        
        // Initial state - hidden
        circle.style.opacity = '0';
        circle.style.transform = 'scale(0)';
        circle.style.transformOrigin = 'center';
        circle.style.transition = `all ${0.3 / animationSpeed}s ease-out`; // Mobile-optimized node animation
        
        svg.appendChild(circle);
        
        return {
            element: circle,
            x, y,
            depth,
            visible: false,
            id: `node-${depth}-${allNodes.length}`
        };
    }
    
    // Collect all branches and nodes first, then animate in proper order
    function collectFractalBranches(x, y, angle, length, depth, parentId = null) {
        if (depth >= maxDepth || length < 8) return;
        
        // Calculate end point
        const x2 = x + Math.cos(angle) * length;
        const y2 = y + Math.sin(angle) * length;
        
        // Create and collect branch
        const branch = createBranch(x, y, x2, y2, depth);
        branch.parentId = parentId;
        allBranches.push(branch);
        
        // Create node at end of branch (except for trunk base)
        if (depth > 0) {
            const node = createNode(x2, y2, depth);
            node.parentBranch = branch.id;
            allNodes.push(node);
        }
        
        // Generate child branches recursively
        if (depth < maxDepth - 1) {
            // Left branch
            const leftAngle = angle - branchAngle + (Math.random() - 0.5) * angleVariation;
            const leftLength = length * lengthRatio * (0.85 + Math.random() * 0.3);
            collectFractalBranches(x2, y2, leftAngle, leftLength, depth + 1, branch.id);
            
            // Right branch  
            const rightAngle = angle + branchAngle + (Math.random() - 0.5) * angleVariation;
            const rightLength = length * lengthRatio * (0.85 + Math.random() * 0.3);
            collectFractalBranches(x2, y2, rightAngle, rightLength, depth + 1, branch.id);
            
            // Sometimes add a middle branch for variety
            if (Math.random() < 0.25 && depth < maxDepth - 2) {
                const middleAngle = angle + (Math.random() - 0.5) * angleVariation * 0.3;
                const middleLength = length * lengthRatio * 0.7;
                collectFractalBranches(x2, y2, middleAngle, middleLength, depth + 1, branch.id);
            }
        }
    }
    
    // Animate branches and nodes in proper sequence (trunk first, then depth by depth)
    function animateGrowth() {
        if (isAnimating) return;
        isAnimating = true;
        isGrowing = true;
        
        // Group branches and nodes by depth for sequential animation
        const branchesByDepth = {};
        const nodesByDepth = {};
        
        allBranches.forEach(branch => {
            if (!branchesByDepth[branch.depth]) {
                branchesByDepth[branch.depth] = [];
            }
            branchesByDepth[branch.depth].push(branch);
        });
        
        allNodes.forEach(node => {
            if (!nodesByDepth[node.depth]) {
                nodesByDepth[node.depth] = [];
            }
            nodesByDepth[node.depth].push(node);
        });
        
        // Animate each depth level sequentially
        let currentDepth = 0;
        const animateDepthLevel = () => {
            if (currentDepth >= maxDepth || !branchesByDepth[currentDepth]) {
                isAnimating = false;
                return;
            }
            
            const branchesAtDepth = branchesByDepth[currentDepth];
            const nodesAtDepth = nodesByDepth[currentDepth] || [];
            
            // Animate all branches at this depth simultaneously
            branchesAtDepth.forEach((branch, index) => {
                setTimeout(() => {
                    branch.element.style.strokeDashoffset = '0';
                    branch.grown = true;
                }, index * 30); // Faster delay between branches
            });
            
            // Show nodes after branches appear
            nodesAtDepth.forEach((node, index) => {
                setTimeout(() => {
                    node.element.style.opacity = '1';
                    node.element.style.transform = 'scale(1)';
                    node.visible = true;
                }, branchesAtDepth.length * 30 + index * 20 + 100); // Show nodes after branches
            });
            
            // Move to next depth after current level completes
            setTimeout(() => {
                currentDepth++;
                animateDepthLevel();
            }, branchesAtDepth.length * 25 + nodesAtDepth.length * 15 + 120); // Much faster timing
        };
        
        animateDepthLevel();
    }
    
    // Animate shrinking (reverse order - leaves to trunk, but KEEP NODES VISIBLE)
    function animateShrinking() {
        if (isAnimating) return;
        isAnimating = true;
        isGrowing = false;
        
        // Group branches by depth for reverse animation (nodes stay visible!)
        const branchesByDepth = {};
        allBranches.forEach(branch => {
            if (!branchesByDepth[branch.depth]) {
                branchesByDepth[branch.depth] = [];
            }
            branchesByDepth[branch.depth].push(branch);
        });
        
        // Animate from highest depth to lowest (leaves to trunk)
        let currentDepth = maxDepth - 1;
        const shrinkDepthLevel = () => {
            if (currentDepth < 0 || !branchesByDepth[currentDepth]) {
                // Animation complete - branches gone but nodes remain visible
                isAnimating = false;
                return;
            }
            
            const branchesAtDepth = branchesByDepth[currentDepth];
            
            // Shrink all branches at this depth simultaneously (nodes stay!)
            branchesAtDepth.forEach((branch, index) => {
                setTimeout(() => {
                    branch.element.style.strokeDashoffset = branch.length;
                    branch.grown = false;
                }, index * 25); // Faster shrinking
            });
            
            // Move to previous depth after current level completes
            setTimeout(() => {
                currentDepth--;
                shrinkDepthLevel();
            }, branchesAtDepth.length * 20 + 100); // Much faster shrinking
        };
        
        shrinkDepthLevel();
    }
    
    // Fade out old dots before creating new ones
    function fadeOutOldDots(callback) {
        if (allNodes.length === 0) {
            callback();
            return;
        }
        
        // Fade out all existing nodes
        allNodes.forEach((node, index) => {
            setTimeout(() => {
                node.element.style.transition = 'all 0.15s ease-out'; // Faster fade
                node.element.style.opacity = '0';
                node.element.style.transform = 'scale(0)';
            }, index * 5); // Much quicker staggered fade
        });
        
        // Remove all old nodes after fade completes
        setTimeout(() => {
            allNodes.forEach(node => {
                if (node.element.parentNode) {
                    node.element.parentNode.removeChild(node.element);
                }
            });
            allNodes = [];
            callback();
        }, allNodes.length * 5 + 150); // Much shorter wait
    }
    
    // Clear only branches (keep nodes for now)
    function clearBranchesOnly() {
        // Remove only branch elements
        allBranches.forEach(branch => {
            if (branch.element.parentNode) {
                branch.element.parentNode.removeChild(branch.element);
            }
        });
        allBranches = [];
    }
    
    // Start growing the tree
    function startGrowth() {
        if (isGrowing || isAnimating) return;
        
        // Clear branches first
        clearBranchesOnly();
        
        // If there are existing nodes, fade them out before creating new ones
        if (allNodes.length > 0) {
            fadeOutOldDots(() => {
                generateNewTree();
            });
        } else {
            // First time - no existing nodes
            generateNewTree();
        }
    }
    
    // Generate new tree structure
    function generateNewTree() {
        // Start from trunk
        const centerX = 200;
        const rootY = 480;
        const trunkLength = 80;
        const trunkAngle = -Math.PI / 2; // Point upward
        
        // Collect all branches and nodes
        collectFractalBranches(centerX, rootY, trunkAngle, trunkLength, 0);
        
        // Then animate them in proper sequence
        setTimeout(() => {
            animateGrowth();
        }, 50); // Faster start
    }
    
    // Shrink the tree (reverse animation)
    function shrinkTree() {
        if (!isGrowing || isAnimating) return;
        
        animateShrinking();
    }
    
    // Flower-like animation (opening/closing)
    function toggleTree() {
        if (isAnimating) return; // Don't interrupt ongoing animation
        
        if (isGrowing) {
            shrinkTree();
        } else {
            startGrowth();
        }
    }
    
    // Auto-animate the tree
    function startAutoAnimation() {
        startGrowth();
        
        setInterval(() => {
            if (!isAnimating) { // Only toggle if not currently animating
                toggleTree();
            }
        }, isMobile ? 4000 : 2500); // Longer cycle on mobile for better UX
    }
    
    // Click interaction
    container.addEventListener('click', () => {
        if (!isAnimating) {
            toggleTree();
        }
    });
    
    // Mouse hover effects
    container.addEventListener('mouseenter', () => {
        if (!isGrowing && !isAnimating) {
            startGrowth();
        }
    });
    
    // Start the fractal tree
    setTimeout(() => {
        startAutoAnimation();
    }, 1000);
}

// Architecture Cards Animation
function initArchitectureAnimations() {
    const philosophyCards = document.querySelectorAll('.philosophy-card');
    const principleItems = document.querySelectorAll('.principle-item');
    
    // Staggered animation for philosophy cards
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 150);
            }
        });
    }, { threshold: 0.2 });
    
    philosophyCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s ease';
        cardObserver.observe(card);
    });
    
    // Principle items animation
    const principleObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateX(0)';
                }, index * 100);
            }
        });
    }, { threshold: 0.3 });
    
    principleItems.forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateX(-30px)';
        item.style.transition = 'all 0.5s ease';
        principleObserver.observe(item);
    });
}


// Dynamic fractal background for architecture section
function createFractalBackground() {
    const architectureSection = document.querySelector('.architecture');
    if (!architectureSection) return;
    
    const canvas = document.createElement('canvas');
    canvas.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        opacity: 0.1;
        z-index: -1;
    `;
    
    architectureSection.style.position = 'relative';
    architectureSection.appendChild(canvas);
    
    const ctx = canvas.getContext('2d');
    let animationId;
    
    function resizeCanvas() {
        canvas.width = architectureSection.offsetWidth;
        canvas.height = architectureSection.offsetHeight;
    }
    
    function drawFractalPattern(x, y, size, depth) {
        if (depth === 0 || size < 1) return;
        
        ctx.strokeStyle = `rgba(100, 255, 218, ${0.1 + depth * 0.05})`;
        ctx.lineWidth = Math.max(1, depth * 0.5);
        
        // Draw branches
        ctx.beginPath();
        ctx.moveTo(x, y);
        
        const angle1 = -Math.PI / 6;
        const angle2 = Math.PI / 6;
        const newSize = size * 0.7;
        
        const x1 = x + Math.cos(angle1) * size;
        const y1 = y + Math.sin(angle1) * size;
        const x2 = x + Math.cos(angle2) * size;
        const y2 = y + Math.sin(angle2) * size;
        
        ctx.lineTo(x1, y1);
        ctx.moveTo(x, y);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        
        // Recursive calls
        drawFractalPattern(x1, y1, newSize, depth - 1);
        drawFractalPattern(x2, y2, newSize, depth - 1);
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const time = Date.now() * 0.001;
        const centerX = canvas.width / 2;
        const startY = canvas.height - 50;
        
        // Add slight rotation animation
        ctx.save();
        ctx.translate(centerX, startY);
        ctx.rotate(Math.sin(time * 0.1) * 0.1);
        
        drawFractalPattern(0, 0, 80, 4);
        
        ctx.restore();
        
        animationId = requestAnimationFrame(animate);
    }
    
    resizeCanvas();
    animate();
    
    window.addEventListener('resize', resizeCanvas);
    
    // Clean up animation when element is no longer visible
    const archObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting && animationId) {
                cancelAnimationFrame(animationId);
            } else if (entry.isIntersecting && !animationId) {
                animate();
            }
        });
    });
    
    archObserver.observe(architectureSection);
}

// DOM Elements
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');
const tabButtons = document.querySelectorAll('.tab-button');
const jobPanels = document.querySelectorAll('.job-panel');
const navbar = document.querySelector('.navbar');
const sections = document.querySelectorAll('section[id]');

// Mobile Navigation Toggle
function toggleMobileNav() {
    navMenu.classList.toggle('active');
    navToggle.classList.toggle('active');
    document.body.classList.toggle('nav-open');
}

// Close mobile nav when clicking on a link
function closeMobileNav() {
    navMenu.classList.remove('active');
    navToggle.classList.remove('active');
    document.body.classList.remove('nav-open');
}

// Experience Tabs Functionality
function switchTab(targetTab) {
    // Remove active class from all tabs and panels
    tabButtons.forEach(tab => tab.classList.remove('active'));
    jobPanels.forEach(panel => panel.classList.remove('active'));
    
    // Add active class to clicked tab
    document.querySelector(`[data-tab="${targetTab}"]`).classList.add('active');
    
    // Show corresponding job panel
    document.getElementById(targetTab).classList.add('active');
}

// Smooth scrolling for navigation links
function smoothScroll(e) {
    e.preventDefault();
    const targetId = this.getAttribute('href').substring(1);
    const targetSection = document.getElementById(targetId);
    
    if (targetSection) {
        const offsetTop = targetSection.offsetTop - 100;
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
    
    // Close mobile nav if open
    closeMobileNav();
}

// Navbar scroll effect
function handleNavbarScroll() {
    const scrolled = window.scrollY;
    const navHeight = navbar.offsetHeight;
    
    if (scrolled > navHeight) {
        navbar.style.height = 'var(--nav-scroll-height)';
        navbar.style.boxShadow = '0 10px 30px -10px rgba(2, 12, 27, 0.7)';
    } else {
        navbar.style.height = 'var(--nav-height)';
        navbar.style.boxShadow = 'none';
    }
}

// Active navigation link highlighting
function highlightActiveNavLink() {
    let currentSection = '';
    const scrollPosition = window.scrollY + 200;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            currentSection = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
            link.classList.add('active');
        }
    });
}

// Intersection Observer for fade-in animations
function createIntersectionObserver() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe elements that should animate in
    const animatedElements = document.querySelectorAll('.about-content, .project-card, .contact-content');
    animatedElements.forEach(element => {
        observer.observe(element);
    });
}

// Typing animation for hero section
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.innerHTML = '';
    
    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    
    type();
}

// Initialize typing animation
function initHeroAnimations() {
    const heroName = document.querySelector('.hero-name');
    const heroTitle = document.querySelector('.hero-title');
    const heroDescription = document.querySelector('.hero-description');
    
    if (heroName && heroTitle && heroDescription) {
        // Add initial opacity 0 to elements
        heroTitle.style.opacity = '0';
        heroDescription.style.opacity = '0';
        
        // Start typing animation for name
        setTimeout(() => {
            typeWriter(heroName, 'Aastha Mishra.', 100);
        }, 500);
        
        // Show title after name is typed
        setTimeout(() => {
            heroTitle.style.opacity = '1';
            heroTitle.classList.add('fade-in-up');
        }, 2000);
        
        // Show description after title
        setTimeout(() => {
            heroDescription.style.opacity = '1';
            heroDescription.classList.add('fade-in-up');
        }, 2500);
    }
}

// Skills animation
function animateSkills() {
    const skillItems = document.querySelectorAll('.skill-item');
    
    skillItems.forEach((skill, index) => {
        setTimeout(() => {
            skill.style.opacity = '1';
            skill.style.transform = 'translateX(0)';
        }, index * 100);
    });
}

// Project cards hover effect
function initProjectCardEffects() {
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Scroll to top functionality
function createScrollToTop() {
    const scrollButton = document.createElement('button');
    scrollButton.innerHTML = '↑';
    scrollButton.className = 'scroll-to-top';
    scrollButton.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background-color: var(--green);
        color: var(--navy);
        border: none;
        font-size: 20px;
        font-weight: bold;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        z-index: 1000;
    `;
    
    document.body.appendChild(scrollButton);
    
    // Show/hide scroll button
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            scrollButton.style.opacity = '1';
            scrollButton.style.visibility = 'visible';
        } else {
            scrollButton.style.opacity = '0';
            scrollButton.style.visibility = 'hidden';
        }
    });
    
    // Scroll to top when clicked
    scrollButton.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Loading screen
function initLoadingScreen() {
    const loading = document.createElement('div');
    loading.className = 'loading';
    loading.innerHTML = `
        <div style="text-align: center;">
            <div style="width: 50px; height: 50px; border: 3px solid var(--green-tint); border-top: 3px solid var(--green); border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;"></div>
            <p style="color: var(--green); font-family: var(--font-mono); font-size: var(--fz-sm);">Loading...</p>
        </div>
    `;
    
    // Add spin animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(loading);
    
    // Hide loading screen after page loads
    window.addEventListener('load', () => {
        setTimeout(() => {
            loading.classList.add('hidden');
        }, 1500);
    });
}

// Email copy functionality
function initEmailCopy() {
    const emailLinks = document.querySelectorAll('a[href^="mailto:"]');
    
    emailLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const email = link.href.replace('mailto:', '');
            
            navigator.clipboard.writeText(email).then(() => {
                // Show temporary notification
                const notification = document.createElement('div');
                notification.textContent = 'Email copied to clipboard!';
                notification.style.cssText = `
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    background-color: var(--green);
                    color: var(--navy);
                    padding: 15px 25px;
                    border-radius: var(--border-radius);
                    font-family: var(--font-mono);
                    font-size: var(--fz-sm);
                    z-index: 10000;
                    animation: fadeInUp 0.3s ease;
                `;
                
                document.body.appendChild(notification);
                
                setTimeout(() => {
                    notification.remove();
                }, 2000);
            }).catch(() => {
                // Fallback: open email client
                window.location.href = link.href;
            });
        });
    });
}

// Parallax effect for hero section
function initParallax() {
    const hero = document.querySelector('.hero');
    
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const rate = scrolled * -0.5;
        
        if (hero) {
            hero.style.transform = `translateY(${rate}px)`;
        }
    });
}

// Random tech skill highlight
function initSkillHighlight() {
    const skills = document.querySelectorAll('.skill-item');
    
    function highlightRandomSkill() {
        // Remove previous highlights
        skills.forEach(skill => skill.classList.remove('highlight-skill'));
        
        // Add highlight to random skill
        const randomIndex = Math.floor(Math.random() * skills.length);
        skills[randomIndex].classList.add('highlight-skill');
    }
    
    // Add CSS for highlight effect
    const style = document.createElement('style');
    style.textContent = `
        .highlight-skill {
            color: var(--green) !important;
            transform: scale(1.1);
            transition: all 0.3s ease;
        }
    `;
    document.head.appendChild(style);
    
    // Start highlighting every 3 seconds
    setInterval(highlightRandomSkill, 3000);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initialize loading screen
    initLoadingScreen();
    
    // Mobile navigation
    if (navToggle) {
        navToggle.addEventListener('click', toggleMobileNav);
    }
    
    // Navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', smoothScroll);
    });
    
    // Experience tabs
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            switchTab(targetTab);
        });
    });
    
    // Scroll events
    window.addEventListener('scroll', () => {
        handleNavbarScroll();
        highlightActiveNavLink();
    });
    
    // Initialize animations and effects
    setTimeout(() => {
        createIntersectionObserver();
        initHeroAnimations();
        initProjectCardEffects();
        createScrollToTop();
        initEmailCopy();
        initParallax();
        initSkillHighlight();
        initFractalTree();
        initArchitectureAnimations();
        createFractalBackground();
    }, 100);
    
    // Close mobile nav when clicking outside
    document.addEventListener('click', function(e) {
        if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
            closeMobileNav();
        }
    });
    
    // Close mobile nav on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeMobileNav();
        }
    });
    
    // Resize handler
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            closeMobileNav();
        }
    });
});

// Disable right-click context menu (optional)
// document.addEventListener('contextmenu', function(e) {
//     e.preventDefault();
// });

// Console message for visitors
console.log('%c👋 Hello there!', 'color: #64ffda; font-size: 20px; font-weight: bold;');
console.log('%cThanks for checking out my portfolio! Feel free to explore the code.', 'color: #8892b0; font-size: 14px;');
console.log('%cBuilt with ❤️ by Aastha Mishra', 'color: #64ffda; font-size: 12px;');