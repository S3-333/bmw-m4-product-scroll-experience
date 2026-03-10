import React, { useEffect, useRef, useCallback } from 'react';
import { getFrameUrl, loadFrame, getFrameFromCache } from '../utils/FrameManager';

interface ScrollCanvasProps {
  sectionId: string;
  frameCount: number; // No lo usamos dentro directamente, pero viene por herencia
  currentFrameIndex: number; // El número de foto exacta dictada por GSAP ScrollTrigger
}

const ScrollCanvas: React.FC<ScrollCanvasProps> = ({ sectionId, currentFrameIndex }) => {
  // Las Referencias a elementos nativos de HTML (Punteros)
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Guardamos el "Pincel" del canvas (Contexto 2D) de manera persistente
  // Esto evita tener que llamar a .getContext('2d') 60 veces por segundo.
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  // 1. Lógica Matemática de Redimensionado (Emulación de object-fit: cover en Canvas)
  // Como usamos un rectangulo (pantalla) para mostrar una imagen (fotograma coche), 
  // necesitamos asegurarnos de que la imagen siempre cubra toda la pantalla sin distorsionar su aspecto (estirarse)
  const resizeCanvas = useCallback((context: CanvasRenderingContext2D, image: HTMLImageElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Tomamos el cuadro div "padre" para saber exactamente de qué tamaño es la pantalla
    const wrapper = canvas.parentElement;
    if (wrapper) {
      // Optimizacion HD: Multiplicamos los pixeles lógicos por la densidad de la pantalla del usuario (Retina/4K).
      // window.devicePixelRatio hace que NO se vea borroso tu canvas en móviles gama alta o monitores Apple.
      canvas.width = wrapper.clientWidth * window.devicePixelRatio;
      canvas.height = wrapper.clientHeight * window.devicePixelRatio;
      
      // Pero le decimos visualmente a CSS que debe mantenerse ocupando el 100% obvio.
      canvas.style.width = `${wrapper.clientWidth}px`;
      canvas.style.height = `${wrapper.clientHeight}px`;
      
      // Matemáticas para encontrar el radio (Ratio) perfecto de recorte (Cover)
      const ratio = Math.max(canvas.width / image.width, canvas.height / image.height);
      const scaledWidth = image.width * ratio;
      const scaledHeight = image.height * ratio;
      
      // Centramos el recorte sobrante tanto en el eje X como en el Y
      const offsetX = (canvas.width - scaledWidth) / 2;
      const offsetY = (canvas.height - scaledHeight) / 2;

      // Un paso ultra rápido: "Borramos" la imagen anterior del coche enteramente y pintamos la siguiente.
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, offsetX, offsetY, scaledWidth, scaledHeight);
    }
  }, []);

  // 2. Lógica Principal de Dibujo
  const drawFrame = useCallback((index: number) => {
    const context = contextRef.current;
    if (!context || !canvasRef.current) return;

    // Generamos la URL de la imagen que nos están implorando que mostremos (Ej: 0024.jpg)
    const url = getFrameUrl(sectionId, index);
    
    // Primero, miramos en nuestro FrameManager Global (El cerebro de memoria RAM)
    // a ver si ya descargó y cacheó esa imagen en memoria anteriormente.
    const cachedImage = getFrameFromCache(url);

    if (cachedImage) {
      // ¡Excelente! Estaba en memoria Ram local (súper veloz sin Internet), dibujamos de inmediato.
      resizeCanvas(context, cachedImage);
    } else {
      // Hmmm, hicimos scroll a un frame que aún no había descargado su imagen.
      // Le pedimos al internet que porfavor traiga esta imagen por promesa asíncrona (Async)
      loadFrame(url).then(image => {
        // MUY IMPORTANTE GUARDAR ESPALDAS (Race Conditions):
        // Como el internet es lento y el scroll humano es muy rápido, es posible que el ratón
        // haya avanzado del frame 20 al 60 mientras esperábamos que el 20 descargara.
        // Aquí verificamos: "Oye compa, la url que acabo de descargar de internet ¿SIGUE SIENDO la que está apuntando GSAP en este milisegundo?"
        if (canvasRef.current && canvasRef.current.dataset.currentFrame === url) {
          resizeCanvas(context, image);
        }
      });
    }
  }, [sectionId, resizeCanvas]);

  // 3. Puesta a punto (Primer Renderizado y Evento Resize de la Ventana)
  useEffect(() => {
    if (canvasRef.current && !contextRef.current) {
      // Conseguimos nuestra pluma 2D por primera y única vez en la vida útil de este componente
      contextRef.current = canvasRef.current.getContext('2d');
    }

    const handleResize = () => {
      // Si el usuario achica la ventana del navegador (o gira su celular de vertical a horizontal),
      // repintamos obligatoriamente el canvas para recalcular nuestro "object-fit: cover".
      drawFrame(currentFrameIndex);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawFrame, currentFrameIndex]);

  // 4. El Gatillo Frecuente (Actualizaciones frame a frame)
  // Este es el Hook mágico que reacciona CADA vez que GSAP ScrollSection cambia el valor del progress,
  // y actualiza el valor "currentFrameIndex" unas increíbles +60 VECES POR SEGUNDO.
  useEffect(() => {
    if (canvasRef.current) {
      const url = getFrameUrl(sectionId, currentFrameIndex);
      // Guardamos la dirección en forma cruda dentro del código HTML para comparaciones de "Race Conditions" seguras (Dato dataset)
      canvasRef.current.dataset.currentFrame = url;
    }
    // Dibuja papá, ¡DIBUJA RÁPIDO!
    drawFrame(currentFrameIndex);
  }, [currentFrameIndex, drawFrame, sectionId]);

  return (
    <div className="canvas-wrapper">
      <canvas ref={canvasRef} className="scroll-canvas" />
    </div>
  );
};

export default ScrollCanvas;
