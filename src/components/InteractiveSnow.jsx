import React, { useEffect, useRef } from 'react';

const InteractiveSnow = () => {
    const canvasRef = useRef(null);
    const mouseRef = useRef({ x: 0, y: 0, isActive: false });
    const reduceMotionRef = useRef(false);
    const visibilityRef = useRef(true);
    const mouseStopTimerRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let lastFrameTime = 0;
        const targetFrameMs = 1000 / 30;
        let isMounted = true;

        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        reduceMotionRef.current = mediaQuery.matches;

        const handleMotionPreference = (e) => {
            reduceMotionRef.current = e.matches;
        };
        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener('change', handleMotionPreference);
        } else {
            mediaQuery.addListener(handleMotionPreference);
        }

        // Set canvas size
        const handleResize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            canvas.style.width = `${window.innerWidth}px`;
            canvas.style.height = `${window.innerHeight}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        handleResize();
        window.addEventListener('resize', handleResize);

        // Mouse interation
        const handleMouseMove = (e) => {
            mouseRef.current = { x: e.clientX, y: e.clientY, isActive: true };
            // Reset active state after delay to stop effect when mouse stops
            if (mouseStopTimerRef.current) {
                clearTimeout(mouseStopTimerRef.current);
            }
            mouseStopTimerRef.current = setTimeout(() => {
                mouseRef.current.isActive = false;
            }, 100);
        };
        window.addEventListener('mousemove', handleMouseMove);

        const handleVisibility = () => {
            visibilityRef.current = document.visibilityState === 'visible';
        };
        document.addEventListener('visibilitychange', handleVisibility);

        // Responsive settings based on screen width
        const isMobile = window.innerWidth < 768;
        const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;
        const flakeCount = reduceMotionRef.current ? 30 : isMobile ? 40 : isTablet ? 90 : 130;
        const maxSize = isMobile ? 1.5 : isTablet ? 2 : 3;
        const minSize = isMobile ? 0.5 : isTablet ? 1 : 1;
        const maxOpacity = isMobile ? 0.4 : isTablet ? 0.45 : 0.7;

        // Snowflake class
        class Snowflake {
            constructor() {
                this.reset();
                // Start at random y to behave like already raining
                this.y = Math.random() * canvas.height;
            }

            reset() {
                this.x = Math.random() * canvas.width;
                this.y = -10;
                this.size = Math.random() * (maxSize - minSize) + minSize;
                this.speedY = Math.random() * 1 + 0.5;
                this.speedX = Math.random() * 0.5 - 0.25;
                this.opacity = Math.random() * 0.3 + (maxOpacity - 0.3);
                this.friction = 0.98;
                this.vx = 0;
                this.vy = 0;
            }

            update() {
                // Normal gravity
                this.y += this.speedY + this.vy;
                this.x += this.speedX + this.vx;

                // Interaction with mouse (desktop only)
                if (!isMobile && mouseRef.current.isActive) {
                    const dx = this.x - mouseRef.current.x;
                    const dy = this.y - mouseRef.current.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    const forceDirectionX = dx / distance;
                    const forceDirectionY = dy / distance;
                    const maxDistance = 200;
                    const force = (maxDistance - distance) / maxDistance;

                    if (distance < maxDistance) {
                        this.vx += forceDirectionX * force * 0.8;
                        this.vy += forceDirectionY * force * 0.8;
                    }
                }

                // Apply friction to return to normal
                this.vx *= this.friction;
                this.vy *= this.friction;

                // Reset if out of bounds
                if (this.y > canvas.height + 10 || this.x > canvas.width + 10 || this.x < -10) {
                    this.reset();
                }
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
                ctx.fill();
            }
        }

        const snowflakes = Array.from({ length: flakeCount }, () => new Snowflake());

        const animate = (timestamp) => {
            if (!isMounted) return;
            if (visibilityRef.current && !reduceMotionRef.current) {
                if (timestamp - lastFrameTime >= targetFrameMs) {
                    lastFrameTime = timestamp;
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    snowflakes.forEach(flake => {
                        flake.update();
                        flake.draw();
                    });
                }
            } else if (reduceMotionRef.current) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            isMounted = false;
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('visibilitychange', handleVisibility);
            if (mouseStopTimerRef.current) {
                clearTimeout(mouseStopTimerRef.current);
            }
            if (mediaQuery.removeEventListener) {
                mediaQuery.removeEventListener('change', handleMotionPreference);
            } else {
                mediaQuery.removeListener(handleMotionPreference);
            }
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{ background: 'transparent' }}
            className="fixed inset-0 pointer-events-none z-[9]"
        />
    );
};

export default InteractiveSnow;
