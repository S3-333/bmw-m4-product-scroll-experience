
// 1. Estados Globales Fuera de React
// Estas variables existen en la RAM principal de Javascript.
// Sobreviven incluso si los componentes cambian o mueren.
const imageCache: Record<string, HTMLImageElement> = {}; // Diccionario con todas las imágenes ya cargadas. Ej: {"/frames/1/0001.jpg": <img />}
const loadingPromises: Record<string, Promise<HTMLImageElement> | undefined> = {}; // Rastreador para saber si una imagen ¡YA SE ESTÁ DESCARGANDO AHORA MISMO! Evita bajarse 3 veces la misma.
const preloadQueue: string[] = []; // La cola VIP del cine. Fila de URLs esperando descargarse.
let isPreloading = false; // "Semáforo" que avisa si el trabajador de fondo está ocupado.

// Generador de Nombres Predictivos:
// Convierte un id 'seccion1' y el index '2' en un link formateado con ceros (ej: /frames/seccion1/0002.jpg)
export const getFrameUrl = (sectionId: string, index: number): string => {
  return `/frames/${sectionId}/${String(index).padStart(4, '0')}.jpg`;
};

// 2. El Cargador Manual a Promesa
// Esto es lo que pide al navegador ir a tu disco duro o a internet a traer la .jpg
export const loadFrame = (url: string): Promise<HTMLImageElement> => {
  
  // Condición A: ¿Ya está lista y perfecta en caché? Retórnala inmediatamente resuelta.
  if (imageCache[url]) {
    return Promise.resolve(imageCache[url]);
  }

  // Condición B: GSAP la está pidiendo, pero otro componente ya empezó a pedirla hace unos milisegundos.
  // ¡Cálmate! Retorna *la misma promesa en curso* y ambos recibirán la imagen cuando acabe. (Anti-Doble Tráfico)
  if (loadingPromises[url]) {
    return loadingPromises[url];
  }

  // Condición C: No existe. Bueno, hay que crear la imagen en el DOM fantasma y hacer que cargue.
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image(); // Objeto del navegador nativo
    img.src = url;           // Dispara la descarga asíncrona tras bambalinas
    
    // Si triunfa:
    img.onload = () => {
      imageCache[url] = img; // La guardamos en el diccionario de la memoria permanente
      delete loadingPromises[url]; // Borramos el rastreador de promesa pendiente
      resolve(img); // Avisamos que ¡Terminó! y le damos la imagen al Componente que llamó.
    };
    
    // Si explota (ej. 404 No existe esa imagen):
    img.onerror = (err) => {
      delete loadingPromises[url];
      reject(err);
    };
  });

  // Guardamos esta nueva promesa en curso por si alguien más pide esta url
  loadingPromises[url] = promise;
  return promise;
};

// 3. El Motor "Obrero de Fondo"
// Una función asíncrona que va devorando la Array "preloadQueue" imagen por imagen ordenadamente 
const startPreloading = async () => {
  // Si ya está trabajando, o si no hay trabajo pendiente, aborta.
  if (isPreloading || preloadQueue.length === 0) return;
  isPreloading = true; // Prende la luz de trabajador ocupado

  // Mientras haya clientes en la fila...
  while (preloadQueue.length > 0) {
    const url = preloadQueue.shift(); // Quita al primero de la fila (.shift) y atiéndelo
    if (url && !imageCache[url]) {
      try {
        await loadFrame(url); // Detiene la ejecución aquí en el hilo de fondo hasta que esté cargada
      } catch (err) {
        // En caso de error, ignórala silenciosamente. Total es precarga, y no arruinará la experiencia.
      }
    }
  }

  // Si vaciamos toda la fila, apaga el semáforo y despide al trabajador.
  isPreloading = false;
};

// 4. El "Controlador de Multitudes"
// Esta función es la que llamas cuando quieres encolar TODA una sección de 100 frames al mismo tiempo.
export const preloadSection = (sectionId: string, frameCount: number) => {
  // Hace un loop de 1 al 100, genera las URLs, y las mete a empujones ordenadamente por detrás en la fila (Array p.push)
  for (let i = 1; i <= frameCount; i++) {
    const url = getFrameUrl(sectionId, i);
    if (!imageCache[url] && !preloadQueue.includes(url)) {
      preloadQueue.push(url);
    }
  }
  // Da un grito para despertar al Obrero de Fondo por si estaba dormido.
  startPreloading();
};

// 5. El Acceso Síncrono Veloz
// Para el método de dibujado loco que rinde a 60fps del React ScrollCanvas, las promesas son demasiado lentas.
// Esta función extrae instantáneamente el píxel puro si es que existe directamente del diccionario principal.
export const getFrameFromCache = (url: string): HTMLImageElement | undefined => {
  return imageCache[url];
};
