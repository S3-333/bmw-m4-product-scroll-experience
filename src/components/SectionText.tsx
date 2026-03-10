import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

// Propiedades que el texto necesita saber para dibujarse donde le toca.
interface SectionTextProps {
  text: string;     // Lo que va a decir el texto (ej: "650 NM DE TORQUE")
  position: string; // La clase CSS que lo acomodará en pantalla (ej: "top-left", "bottom-center")
  size: string;     // Clase CSS para el tamaño
  isActive: boolean;// Interruptor maestro gestionado por ScrollSection (Muestra u Oculta)
}

const SectionText: React.FC<SectionTextProps> = ({ text, position, size, isActive }) => {
  // Referencia física para que GSAP pueda agarrar este 'div' en el DOM virtual
  const textRef = useRef<HTMLDivElement>(null);

  // Cada vez que cambia el estado "isActive" (entras o sales a la zona del scroll), esto se dispara.
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;

    // 1. Sistema Defensivo Anti-Glitches (GSAP Kill Tweens)
    // Cuando haces scroll muy loco/rápido, puedes encender (isActive=true) y apagar (isActive=false)
    // el texto en menos de medio segundo. 
    // Si no pusiéramos esto, GSAP intentaría desvanecerlo hacia abajo Y aparecerlo hacia arriba
    // ¡AL MISMO TIEMPO!, bugeando el texto para siempre al romper la opacidad.
    // .killTweensOf() asesina cualquier animación pasada inconclusa antes de empezar la nueva.
    gsap.killTweensOf(el);

    if (isActive) {
      // 2. Animación de Aparición (Entrar en escena)
      // fromTo: Pon la opacidad en 0 y empújalo 30 pixeles abajo (y=30), 
      // LUEGO tráelo a opacidad 1 y posición original (y=0) usando una transición elástica 'power3'
      gsap.fromTo(
        el,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }
      );
    } else {
      // 3. Animación de Desaparición (Salir de escena)
      // Solo usa .to() porque ya sabemos donde está. Lo manda -30px hacia arriba y lo funde a opacidad 0
      gsap.to(el, { opacity: 0, y: -30, duration: 0.5, ease: 'power2.in' });
    }
  }, [isActive]);

  // Si no hay texto, no renderizamos absolutamente nada en el DOM.
  if (!text) return null;

  return (
    <div className={`section-text-container pos-${position}`}>
      <div ref={textRef} className={`section-text size-${size}`}>
        {/*
           Pepequeño truco maestro: 
           Como algunos textos del JSON vienen con saltos de linea usando el caracter '\n',
           React no los lee naturalmente. Entonces partimos el string .split('\n')
           y mapeamos cada trozo agregando una etiqueta literal HTML <br /> entre ellos.
        */}
        {text.split('\n').map((line, i) => (
          <React.Fragment key={i}>
            {line}
            {i < text.split('\n').length - 1 && <br />}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default SectionText;
