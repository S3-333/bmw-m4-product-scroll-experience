import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ScrollCanvas from './ScrollCanvas';
import SectionText from './SectionText';

gsap.registerPlugin(ScrollTrigger);

// Definimos la estructura ("contrato") de las Propiedades que este componente espera recibir.
interface SectionProps {
  section: {
    id: string;
    frameCount: number; // Cuántas imágenes componen el video de esta sección particular
    text: string;
    position: string;
    size: string;
    logo?: string | boolean; // Propiedad opcional para saber si mostrar el logo
  };
  index: number;
}

const ScrollSection: React.FC<SectionProps> = ({ section, index }) => {
  // Referencias a los elementos físicos del DOM para que GSAP los pueda "agarrar" y animar directamente.
  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const innerRef = useRef<HTMLDivElement>(null); // Añadido para el efecto de transición
  
  // Estado de React. Cuando cambian, obligan al componente a re-dibujarse.
  const [frameIndex, setFrameIndex] = useState(1); // Mantiene el número de fotograma actual que se debe dibujar en el Canvas
  const [textActive, setTextActive] = useState(false); // Determina si el texto flotante debe mostrarse u ocultarse

  useEffect(() => {
    // Si la referencia al contenedor no existe (aún no renderizó), abortamos la ejecución
    if (!containerRef.current) return;

    // 1. Duración del Scroll (Velocidad Percibida):
    // Calculamos cuánto tienes que girar la rueda del ratón (en píxeles) para ver toda la sección.
    // Damos 15 píxeles (antes 30) por fotograma para que el paso entre imágenes sea muy veloz y ágil.
    // Math.max(500, ...) garantiza que las secciones cortitas tengan al menos 500px de recorrido de seguridad.
    const endDistance = Math.max(500, section.frameCount * 15);

    // Contexto de GSAP: Limpia automáticamente todas las animaciones anidadas al destruirse el componente (React 18 friendly)
    const ctx = gsap.context(() => {
      
      // 2. Animaciones GSAP Independientes para los Logos:
      // Controlamos la opacidad de las imágenes directamente con la GPU del navegador, sin molestar a React.
      if (section.logo && logoRef.current) {
        if (section.id === '1_pantallanegra') {
          // Aseguramos que el logo inicial empiece con opacidad 1 (100% visible)
          gsap.set(logoRef.current, { opacity: 1 });
          
          // Creamos una línea de tiempo mágica vinculada al "scrub" (el scroll del usuario)
          // Si el usuario baja, avanza. Si el usuario sube velozmente, la animación SE REVIERTE automáticamente.
          gsap.timeline({
            scrollTrigger: {
              trigger: containerRef.current,
              // Empieza a desaparecer a partir de usar el 10% del scroll de la sección inicial
              start: `top+=${endDistance * 0.1} top`,
              // Ha desaparecido para cuando el scroll llegue al 40% de la distancia total
              end: `top+=${endDistance * 0.4} top`,
              scrub: 1, // '1' añade un segundo de suavizado inercial a este fade out/in (Evita cambios bruscos)
            }
          }).to(logoRef.current, {
            opacity: 0,
            ease: "power1.inOut"
          });
        } else if (section.logo === 'end') {
          // Transición Inversa para el logo del Final (Outro): Comienza en opacidad 0 y va a 1
          gsap.fromTo(logoRef.current, { opacity: 0 }, {
            opacity: 1,
            scrollTrigger: {
              trigger: containerRef.current,
              start: `top+=${endDistance * 0.3} top`,
              end: `top+=${endDistance * 0.7} top`,
              scrub: true, // true (sin inercia estricta, reaccion instantánea al scroll)
            }
          });
        }
      }

      // 3. El Motor Principal del Video - Animación del Canvas (El "Proxy"):
      // GSAP no anima directamente videos, por lo que creamos un valor dummy oculto que va de 0 a 1 llamado "proxy"
      const proxy = { progress: 0 };

      gsap.to(proxy, {
        progress: 1, // Irá del 0% de la sección al 100% (el final de la misma)
        ease: 'none', // Lineal, sin curvas lentas/rápidas, queremos representación 1:1.
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: `+=${endDistance}`,
          pin: true, // ESTO ES LA MAGIA: Clava/asegura la pantalla (la vuelve position:fixed temporalmente) para que no avances hacia abajo, pero que "finjas" avanzar hasta terminar el video
          scrub: 0.5, // 0.5s de suavizado para el movimiento del motor (los frames del auto correrán aterciopelados)
        },
        // onUpdate salta 60 veces por segundo siempre que hagamos scroll en esta sección
        onUpdate: () => {
          const progress = proxy.progress;
          const maxFrame = section.frameCount;
          
          // Ecuación para encontrar que fotograma físico debemos mostrar.
          // Multiplica el porcentaje (ej: 0.5 que es el 50%) por el total de frames (ej. 100).
          // Da frame 50. Math.floor lo redondea y asegura que no haya número flotante.
          let currentFrame = Math.max(1, Math.min(maxFrame, Math.floor(progress * maxFrame) + 1));
          
          // Enviamos este número al Componente Canvas
          setFrameIndex(currentFrame);

          // Lógica de Aparición Elegante para los Textos:
          // Si tu progreso cruza del 10% principal y aún no sales por el 95%, el texto es verdadero (Renderiza)
          if (progress > 0.1 && progress < 0.95) {
            setTextActive(true);
          } else {
            setTextActive(false);
          }
        }
      });

      // 4. Transición tipo "Clip/Unmask" inspirada en el CodePen
      // Crea la ilusión de que la nueva sección está fija debajo y la sección anterior desliza hacia arriba como una cortina.
      if (index > 0 && innerRef.current) {
        gsap.fromTo(innerRef.current, {
          yPercent: -100 // Empieza desplazado hacia arriba (parallax exacto al scroll)
        }, {
          yPercent: 0,   // Termina en su posición natural
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom', // La animación empieza cuando el borde superior asoma por abajo
            end: 'top top',      // La animación termina cuando el borde superior llega arriba
            scrub: true          // El progreso va atado estrictamente al scroll
          }
        });
      }
    }, containerRef); // Acotamos el alcance de GSAP exclusivamente a "este DOM", ideal si tienes múltiples copias.

    return () => {
      ctx.revert(); // Mata todas las animaciones, liberando CPU si vas a otra ruta de la app web.
    };
  }, [section.frameCount]);

  return (
    <div ref={containerRef} className="scroll-section">
      {/* Nuevo wrapper interno para la transición de cortina */}
      <div 
        ref={innerRef} 
        className="scroll-section-inner" 
        style={{ width: '100%', height: '100%', overflow: 'hidden', position: 'relative' }}
      >
        {/* 
          El "Director de Fotografía": Un script de Canvas puro que es
          mucho más rápido pintando píxeles en binario que modificando 100 tags <img> en HTML.
        */}
        <ScrollCanvas 
          sectionId={section.id} 
          frameCount={section.frameCount} 
          currentFrameIndex={frameIndex} 
        />
        
        {/* Overlay Layers: Capas Transparentes Superpuestas que alojan Logos y Tipografía */}
        <div className="section-overlay">
          {section.logo && section.id === '1_pantallanegra' && (
             <img ref={logoRef} src="/BMW.svg" alt="BMW Logo" className="bmw-logo central-logo" style={{ opacity: 0 }} />
          )}
          
          {section.logo === 'end' && (
             <img ref={logoRef} src="/BMW.svg" alt="BMW Logo" className="bmw-logo central-logo" style={{ opacity: 0 }} />
          )}
          
          {/* Usamos el componente SectionText pasándole si está Active (verdadero o falso) para disparar el renderizado */}
          {section.text && (
            <SectionText 
              text={section.text} 
              position={section.position} 
              size={section.size} 
              isActive={textActive}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ScrollSection;
