import React, { useEffect } from 'react';
import sectionsData from './data/sections.json';
import ScrollSection from './components/ScrollSection';
import FinalSection from './components/FinalSection';
import CustomCursor from './components/CustomCursor';
import { preloadSection } from './utils/FrameManager';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import './styles/main.scss';

// Registramos el plugin ScrollTrigger de GSAP para habilitar animaciones basadas en el scroll.
gsap.registerPlugin(ScrollTrigger);

const App: React.FC = () => {

  useEffect(() => {
    // 1. Precarga Inicial (Optimizacion de Memoria):
    // No queremos descargar las 1000 imágenes al abrir la página, esto colapsaría todo.
    // Solo cargamos la primera sección (el logo inicial) y la segunda (el comienzo del coche).
    preloadSection(sectionsData.sections[0].id, sectionsData.sections[0].frameCount);
    preloadSection(sectionsData.sections[1].id, sectionsData.sections[1].frameCount);

    const triggers: globalThis.ScrollTrigger[] = [];
    
    // 2. Sistema Predictivo de Precarga (Lazy Loading):
    // Recorremos todas nuestras secciones configuradas en sections.json
    sectionsData.sections.forEach((section, index) => {
      // Creamos un disparador (ScrollTrigger) transparente que simplemente "siente" 
      // cuando el usuario llega al final de una sección mientras hace scroll.
      const st = ScrollTrigger.create({
        trigger: `.section-${index}`,
        start: 'top bottom', // Detecta cuando el inicio de la sección toca abajo en la pantalla (entra)
        onEnter: () => {
          // Si el usuario entra en esta sección, precargamos los fotogramas de la sección ACTUAL por si acaso
          preloadSection(section.id, section.frameCount);
          
          // Y nos adelantamos al usuario precargando la SIGUIENTE sección.
          // Así, cuando el usuario llegue, la animación del coche ya estará en la caché del navegador.
          if (index + 1 < sectionsData.sections.length) {
            const next = sectionsData.sections[index + 1];
            preloadSection(next.id, next.frameCount);
          }
        }
      });
      triggers.push(st); // Guardamos la referencia para destruirlo al salir
    });

    // 3. Inicialización del Smooth Scrolling (Lenis):
    // Lenis secuestra el rudimentario "scroll a saltos" de Windows/Ratón normal 
    // y lo convierte en un deslizamiento cinemático fluido basado en la física y el tiempo (Request Animation Frame).
    const lenis = new Lenis({
      duration: 1.2, // Duración de la inercia (cuánto tiempo sigue resbalando al soltar el ratón)
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Ecuación matemática para la aceleración y frenado del freno
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true, // Habilita inercia matemática para las ruedas de ratón
      touchMultiplier: 2, // Cuánto reacciona la pantalla al ser deslizada desde el celular
    });

    // 4. Sincronización Lenis <=> GSAP:
    // Vinculamos cada actualización milimétrica del motor de Lenis con GSAP ScrollTrigger 
    // para que las animaciones reaccionen a esta inercia nueva.
    lenis.on('scroll', ScrollTrigger.update);
    
    // Le decimos al motor maestro de GSAP (ticker) que incluya el cálculo de tiempo de Lenis
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000); // raf = requestAnimationFrame, procesando la física del scroll
    });
    
    // Deshabilitamos la corrección de lag por defecto en GSAP para evitar peleas con Lenis.
    gsap.ticker.lagSmoothing(0);

    // 5. Cleanup (Limpieza al desmontar el componente):
    // En React, el useEffect siempre debe tener un return que limpie todo lo inicializado,
    // de otra manera, tendríamos bucles infinitos y fugas de memoria al cambiar de pantallas.
    return () => {
      triggers.forEach(t => t.kill()); // Matamos los triggers predictivos creados arriba
      gsap.ticker.remove((time) => {
        lenis.raf(time * 1000);
      });
      lenis.destroy(); // Apagamos el motor Lenis
    };
  }, []);

  return (
    <div className="app-container">
      {/* Añadimos el cursor personalizado */}
      <CustomCursor />
      {/* 
        Mapeamos la matriz de JSON y por cada objeto,
        creamos dinámicamente el componente contenedor (ScrollSection) que
        inicia la magia principal. Pasamos la capa actual (section) y el index como propiedades (Props).
      */}
      {sectionsData.sections.map((section, index) => (
        <div key={section.id} className={`section-wrapper section-${index}`}>
          <ScrollSection section={section} index={index} />
        </div>
      ))}
      {/* Sección final especial con specs y video central */}
      <FinalSection />
    </div>
  );
};

export default App;
