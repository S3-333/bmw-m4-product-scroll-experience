import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FinalSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLDivElement>(null);
  const specsRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !innerRef.current) return;

    const ctx = gsap.context(() => {
      // 1. Transición de Cortina (Curtain Reveal)
      // Sincronizada con el resto de las secciones
      gsap.fromTo(innerRef.current, {
        yPercent: -100
      }, {
        yPercent: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top bottom',
          end: 'top top',
          scrub: true
        }
      });

      // 2. Animación de los elementos de contenido al entrar
      // El video se "abre" o sube con elegancia
      gsap.fromTo(videoRef.current, 
        { scale: 0.8, opacity: 0, y: 50 },
        { 
          scale: 1, 
          opacity: 1, 
          y: 0, 
          duration: 1.2, 
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 40%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      // 3. Stagger para las especificaciones (similar al efecto de texto del CodePen)
      if (specsRef.current) {
        const specs = specsRef.current.querySelectorAll('.spec-row');
        gsap.fromTo(specs, 
          { x: -30, opacity: 0 },
          { 
            x: 0, 
            opacity: 1, 
            duration: 0.8, 
            stagger: 0.15, 
            ease: 'power2.out',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top 30%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      }

      // 4. Parallax suave para el fondo desenfocado
      gsap.to(bgRef.current, {
        yPercent: 15,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="final-section">
      <div ref={innerRef} className="final-inner-container">
        
        {/* Background Layer with Blur */}
        <div 
          ref={bgRef}
          className="final-bg-image" 
          style={{ backgroundImage: 'url("/bmw_final.avif")' }}
        ></div>
        <div className="final-overlay-vignette"></div>

        <div className="final-content">
          
          {/* Centered Video Strip inspired by the reference image */}
          <div ref={videoRef} className="final-video-wrapper">
             <video 
                autoPlay 
                muted 
                loop 
                playsInline 
                className="final-loop-video"
              >
                <source src="/m4_cut.webm" type="video/webm" />
              </video>
              <div className="final-video-text">
                <h3>BMW</h3>
                <h2>M4</h2>
              </div>
          </div>

          {/* Specifications Panel */}
          <div ref={specsRef} className="final-specs-panel">
            <h2 className="spec-row">Datos Adicionales</h2>
            <div className="spec-row">
              <span className="spec-title">Transmisión</span>
              <span className="spec-value">M Steptronic 8 vel.</span>
            </div>
            <div className="spec-row">
              <span className="spec-title">Track data</span>
              <span className="spec-value">M Drift Analyzer</span>
            </div>
            <div className="spec-row">
              <span className="spec-title"> cockpit</span>
              <span className="spec-value">M Curved Display</span>
            </div>
            <div className="spec-row">
              <span className="spec-title">Audio</span>
              <span className="spec-value">Bowers & Wilkins</span>
            </div>
          </div>

        </div>

        <footer className="final-legal">
          <p>© 2026 BMW M4 COMPETITION | DIGITAL EXPERIENCE</p>
        </footer>
      </div>
    </section>
  );
};

export default FinalSection;
