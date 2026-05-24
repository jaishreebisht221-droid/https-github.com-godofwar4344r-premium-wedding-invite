document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const preloader = document.getElementById('preloader');
  const openBtn = document.getElementById('openBtn');
  const sealContainer = document.querySelector('.seal-container');
  const bgMusic = document.getElementById('bgMusic');
  
  const playPauseBtn = document.getElementById('playPauseBtn');
  const playSvg = playPauseBtn.querySelector('.play-svg');
  const pauseSvg = playPauseBtn.querySelector('.pause-svg');
  
  const muteBtn = document.getElementById('muteBtn');
  const volumeUpSvg = muteBtn.querySelector('.volume-up-svg');
  const volumeOffSvg = muteBtn.querySelector('.volume-off-svg');
  
  const progressBar = document.getElementById('progressBar');
  const progressContainer = document.querySelector('.progress-container');
  const currentTimeDisplay = document.getElementById('currentTime');
  const totalTimeDisplay = document.getElementById('totalTime');
  const calendarBtn = document.getElementById('calendarBtn');
  
  const slides = document.querySelectorAll('.slide');
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');

  // Invitation Settings
  const SLIDE_DURATION = 6; // seconds per slide
  const TOTAL_DURATION = slides.length * SLIDE_DURATION; // 24 seconds total
  let isPlaying = false;
  let animationFrameId;

  // Format time (MM:SS)
  function formatTime(secs) {
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  // Initialize total time display
  totalTimeDisplay.textContent = formatTime(TOTAL_DURATION);

  // Set up audio duration and properties
  bgMusic.addEventListener('loadedmetadata', () => {
    // We force the slideshow loop length as our virtual duration
    currentTimeDisplay.textContent = formatTime(0);
  });

  // Handle Playback State
  function togglePlay(forcePlay = null) {
    isPlaying = forcePlay !== null ? forcePlay : !isPlaying;

    if (isPlaying) {
      bgMusic.play().catch(e => console.log("Audio play blocked/failed", e));
      playSvg.classList.add('hidden');
      pauseSvg.classList.remove('hidden');
    } else {
      bgMusic.pause();
      playSvg.classList.remove('hidden');
      pauseSvg.classList.add('hidden');
    }
  }

  // Handle Audio Mute
  muteBtn.addEventListener('click', () => {
    bgMusic.muted = !bgMusic.muted;
    if (bgMusic.muted) {
      volumeUpSvg.classList.add('hidden');
      volumeOffSvg.classList.remove('hidden');
    } else {
      volumeUpSvg.classList.remove('hidden');
      volumeOffSvg.classList.add('hidden');
    }
  });

  // Open Invitation / Start Experience
  function startInvitation() {
    preloader.classList.add('fade-out');
    
    // Play music
    togglePlay(true);
    
    // Start canvas animations
    resizeCanvas();
    initParticles();
    animate();
    
    // Start timeline update loop
    setInterval(updateTimeline, 100);
  }

  openBtn.addEventListener('click', startInvitation);
  sealContainer.addEventListener('click', startInvitation);

  // Synchronization: Slide Progression linked to Audio / Timer
  function updateTimeline() {
    if (!isPlaying) return;

    // Get current time from audio (if loaded, otherwise fallback to internal timer)
    let current = bgMusic.currentTime;
    
    // Loop the virtual invitation length
    if (current >= TOTAL_DURATION) {
      bgMusic.currentTime = 0;
      current = 0;
    }

    // Update Progress Bar UI
    const progressPercent = (current / TOTAL_DURATION) * 100;
    progressBar.style.width = `${progressPercent}%`;
    currentTimeDisplay.textContent = formatTime(current);

    // Calculate active slide index
    const activeIndex = Math.floor(current / SLIDE_DURATION) % slides.length;
    
    // Switch slides if changed
    slides.forEach((slide, idx) => {
      if (idx === activeIndex) {
        if (!slide.classList.contains('active')) {
          slide.classList.add('active');
        }
      } else {
        slide.classList.remove('active');
      }
    });
  }

  // Progress Scrubber Interaction
  progressContainer.addEventListener('click', (e) => {
    const rect = progressContainer.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const widthPercent = clickX / rect.width;
    const targetTime = widthPercent * TOTAL_DURATION;

    bgMusic.currentTime = targetTime;
    updateTimeline();
  });

  playPauseBtn.addEventListener('click', () => togglePlay());

  // Add to Calendar Integration
  calendarBtn.addEventListener('click', () => {
    const title = encodeURIComponent("Wedding of Vansh & Riya");
    const dates = encodeURIComponent("20261124T130000Z/20261124T183000Z"); // Nov 24, 2026 UTC
    const details = encodeURIComponent("Join us for the wedding ceremony and reception of Vansh & Riya at the Taj Mahal Palace.");
    const location = encodeURIComponent("The Taj Mahal Palace, Ballroom, Apollo Bandar, Colaba, Mumbai, Maharashtra 400001");
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
    
    window.open(googleCalendarUrl, '_blank');
  });

  // --- CANVAS PARTICLE SYSTEM (Rose Petals & Golden Sparkles) ---
  let particles = [];
  const MAX_PETALS = 18;
  const MAX_SPARKLES = 25;

  function resizeCanvas() {
    const viewport = document.getElementById('cardViewport');
    canvas.width = viewport.clientWidth;
    canvas.height = viewport.clientHeight;
  }
  
  window.addEventListener('resize', () => {
    resizeCanvas();
  });

  class Petal {
    constructor() {
      this.reset();
      this.y = Math.random() * canvas.height; // scatter at start
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = -20;
      this.size = Math.random() * 8 + 6;
      this.speedY = Math.random() * 1.2 + 0.8;
      this.speedX = Math.random() * 0.6 - 0.3;
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 1.5 - 0.75;
      this.opacity = Math.random() * 0.4 + 0.5;
      
      // Warm pinks and rich wine red shades for petals
      const colors = [
        'rgba(219, 39, 119, opacity)',  // deep pink
        'rgba(190, 24, 74, opacity)',   // dark rose
        'rgba(136, 19, 55, opacity)',   // deep wine
        'rgba(244, 63, 94, opacity)'    // rose pink
      ];
      this.colorPattern = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX + Math.sin(this.y / 30) * 0.2; // drifting effect
      this.rotation += this.rotationSpeed;

      if (this.y > canvas.height + 20) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      
      // Interpolate opacity into color
      ctx.fillStyle = this.colorPattern.replace('opacity', this.opacity.toFixed(2));
      
      // Draw organic petal shape using bezier curves
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-this.size, -this.size / 2, -this.size, this.size, 0, this.size * 1.5);
      ctx.bezierCurveTo(this.size, this.size, this.size, -this.size / 2, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  class Sparkle {
    constructor() {
      this.reset();
      this.y = Math.random() * canvas.height;
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = -10;
      this.size = Math.random() * 2 + 1;
      this.speedY = Math.random() * 0.5 + 0.4;
      this.speedX = Math.random() * 0.4 - 0.2;
      this.alpha = Math.random() * 0.5 + 0.2;
      this.fadeSpeed = Math.random() * 0.005 + 0.002;
      this.twinkleDirection = Math.random() > 0.5 ? 1 : -1;
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      
      // Twinkle logic
      this.alpha += this.fadeSpeed * this.twinkleDirection;
      if (this.alpha >= 0.8) {
        this.twinkleDirection = -1;
      } else if (this.alpha <= 0.1) {
        this.twinkleDirection = 1;
      }

      if (this.y > canvas.height + 10) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(229, 193, 88, ${this.alpha.toFixed(2)})`; // Gold sparkle
      ctx.shadowBlur = 6;
      ctx.shadowColor = '#e5c158';
      ctx.fill();
      ctx.restore();
    }
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < MAX_PETALS; i++) {
      particles.push(new Petal());
    }
    for (let i = 0; i < MAX_SPARKLES; i++) {
      particles.push(new Sparkle());
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    animationFrameId = requestAnimationFrame(animate);
  }
});
