let scene, camera, renderer, particles, particleGeometry, particleMaterial;
let stars = [];

function initThreeJS() {
    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.z = 5;

    const canvas = document.getElementById('bg-canvas');
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    createParticles();

    createFloating3DShapes();

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xFFB3D9, 1);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    animate();
}

function createParticles() {
    particleGeometry = new THREE.BufferGeometry();
    const particleCount = 50;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const pastelColors = [
        { r: 1.0, g: 0.7, b: 0.85 },
        { r: 0.83, g: 0.65, b: 0.98 },
        { r: 0.65, g: 0.85, b: 1.0 },
        { r: 0.9, g: 0.84, b: 1.0 }
    ];

    for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 50;
        positions[i + 1] = (Math.random() - 0.5) * 50;
        positions[i + 2] = (Math.random() - 0.5) * 50;

        const color = pastelColors[Math.floor(Math.random() * pastelColors.length)];
        colors[i] = color.r;
        colors[i + 1] = color.g;
        colors[i + 2] = color.b;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    particleMaterial = new THREE.PointsMaterial({
        size: 0.3,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);
}

function createFloating3DShapes() {
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0);
    heartShape.bezierCurveTo(0, -0.3, -0.6, -0.3, -0.6, 0);
    heartShape.bezierCurveTo(-0.6, 0.3, 0, 0.6, 0, 1);
    heartShape.bezierCurveTo(0, 0.6, 0.6, 0.3, 0.6, 0);
    heartShape.bezierCurveTo(0.6, -0.3, 0, -0.3, 0, 0);

    const extrudeSettings = {
        depth: 0.2,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 2,
        bevelSize: 0.1,
        bevelThickness: 0.1
    };

    for (let i = 0; i < 5; i++) {
        const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
        const material = new THREE.MeshPhongMaterial({
            color: Math.random() > 0.5 ? 0xFFB3D9 : 0xD4A5F9,
            transparent: true,
            opacity: 0.6
        });

        const heart = new THREE.Mesh(geometry, material);
        heart.position.set(
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 20
        );
        heart.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        heart.scale.set(0.5, 0.5, 0.5);

        stars.push({
            mesh: heart,
            speed: Math.random() * 0.02 + 0.01
        });

        scene.add(heart);
    }
}

function animate() {
    requestAnimationFrame(animate);

    if (particles) {
        particles.rotation.y += 0.001;
        particles.rotation.x += 0.0005;
    }

    stars.forEach(star => {
        star.mesh.rotation.x += star.speed;
        star.mesh.rotation.y += star.speed;
        star.mesh.position.y += Math.sin(Date.now() * 0.001 + star.mesh.position.x) * 0.01;
    });

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

function initParallax() {
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;

        const nameBanner = document.querySelector('.name-banner');
        if (nameBanner) {
            if (scrolled > 100) {
                nameBanner.style.opacity = '0';
                nameBanner.style.pointerEvents = 'none';
            } else {
                nameBanner.style.opacity = '1';
                nameBanner.style.pointerEvents = 'auto';
            }
        }

        const parallaxSections = document.querySelectorAll('.parallax-section');
        parallaxSections.forEach(section => {
            const speed = section.dataset.speed || 0.5;
            const yPos = -(scrolled * speed);
            section.style.transform = `translateY(${yPos}px)`;
        });

        if (camera) {
            camera.position.y = scrolled * 0.002;
            camera.rotation.x = scrolled * 0.0001;
        }

        revealOnScroll();
    });
}

function revealOnScroll() {
    const reveals = document.querySelectorAll('.reveal-text');

    reveals.forEach(element => {
        const windowHeight = window.innerHeight;
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;

        if (elementTop < windowHeight - elementVisible) {
            element.classList.add('revealed');
        }
    });
}

function initPhotoGallery() {
    const photoCards = document.querySelectorAll('.photo-card');

    photoCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.zIndex = '100';
        });

        card.addEventListener('mouseleave', function() {
            this.style.zIndex = '1';
        });

        card.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;

            this.style.transform = `
                rotate(0deg)
                rotateX(${rotateX}deg)
                rotateY(${rotateY}deg)
                scale(1.1)
                translateZ(50px)
            `;
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = `rotate(${this.style.getPropertyValue('--rotation')}) scale(1)`;
        });
    });
}

function initCandle() {
    const birthdayCake = document.querySelector('.birthday-cake');
    const flame = document.querySelector('.flame');
    let isBlownOut = false;

    birthdayCake.addEventListener('click', () => {
        if (!isBlownOut) {
            flame.classList.add('blown-out');

            setTimeout(() => {
                alert('🎉 Your wish is granted! 🎉');
            }, 500);

            createSparkles(birthdayCake);

            isBlownOut = true;
        }
    });
}

function createSparkles(element) {
    const rect = element.getBoundingClientRect();
    const sparkleCount = 30;
    const sparkles = ['✨', '💫', '⭐', '🌟'];

    for (let i = 0; i < sparkleCount; i++) {
        const sparkle = document.createElement('div');
        sparkle.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
        sparkle.style.position = 'fixed';
        sparkle.style.left = rect.left + rect.width / 2 + 'px';
        sparkle.style.top = rect.top + rect.height / 2 + 'px';
        sparkle.style.pointerEvents = 'none';
        sparkle.style.zIndex = '9999';
        sparkle.style.fontSize = '20px';

        document.body.appendChild(sparkle);

        const randomX = (Math.random() - 0.5) * 300;
        const randomY = (Math.random() - 0.5) * 300;

        sparkle.animate([
            { transform: 'translate(0, 0) scale(0)', opacity: 1 },
            { transform: `translate(${randomX}px, ${randomY}px) scale(1)`, opacity: 0 }
        ], {
            duration: 1500 + Math.random() * 500,
            easing: 'ease-out'
        }).onfinish = () => sparkle.remove();
    }
}

function initMusicPlayer() {
    const musicBtn = document.getElementById('music-toggle');
    const audio = document.getElementById('birthday-music');
    let isPlaying = true;

    audio.play().catch(error => {
        console.log('Autoplay prevented by browser:', error);
        isPlaying = false;
        musicBtn.textContent = '🎵 Play Music';
    });

    musicBtn.addEventListener('click', () => {
        if (!isPlaying) {
            audio.play().catch(error => {
                console.log('Audio playback failed:', error);
                alert('Please click again to play music (browser autoplay policy)');
            });
            musicBtn.textContent = '🎵 Pause Music';
            isPlaying = true;
        } else {
            audio.pause();
            musicBtn.textContent = '🎵 Play Music';
            isPlaying = false;
        }
    });
}

function init3DMouseEffect() {
    document.addEventListener('mousemove', (e) => {
        const mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        const mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

        if (camera) {
            camera.position.x = mouseX * 2;
            camera.position.y = mouseY * 2;
            camera.lookAt(scene.position);
        }

        const cards = document.querySelectorAll('.card-3d');
        cards.forEach(card => {
            const rect = card.getBoundingClientRect();
            const cardCenterX = rect.left + rect.width / 2;
            const cardCenterY = rect.top + rect.height / 2;

            const distanceX = e.clientX - cardCenterX;
            const distanceY = e.clientY - cardCenterY;

            const maxDistance = 500;
            if (Math.abs(distanceX) < maxDistance && Math.abs(distanceY) < maxDistance) {
                const rotateY = (distanceX / maxDistance) * 10;
                const rotateX = -(distanceY / maxDistance) * 10;

                card.style.transform = `rotateY(${rotateY}deg) rotateX(${rotateX}deg) translateZ(20px)`;
            }
        });
    });
}

window.addEventListener('DOMContentLoaded', () => {
    initThreeJS();
    initParallax();
    initPhotoGallery();
    initCandle();
    initMusicPlayer();
    init3DMouseEffect();

    revealOnScroll();

    console.log('🎉 Birthday website loaded! 🎂');
});
