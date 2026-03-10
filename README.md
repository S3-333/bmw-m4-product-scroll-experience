# BMW M4 Competition - Interactive Scroll Experience

An immersive, high-performance web experience showcasing the **BMW M4 Competition (G82)**. This project uses advanced scroll-triggered animations and high-quality image sequences to create a cinematic product reveal.

![BMW M4 Preview](public/bmw_final.avif)

## 🚀 Key Features

- **Kinetic Scroll Engine**: Powered by **GSAP** and **ScrollTrigger** for frame-perfect animation synchronization.
- **Cinematic Transitions**: Custom "Curtain Reveal" transitions between product sections, mimicking high-end automotive configurators.
- **Dynamic Content**: Responsive typography and specifications that react to scroll progress with staggered animations.
- **Smooth Navigation**: Integrated **Lenis** for ultra-smooth inertia scrolling across all browsers.
- **Premium UI/UX**:
  - **Custom Interactive Cursor**: A dual-layered cursor with inertia and smart hover interactions.
  - **Blur & Depth**: Real-time background blurs and depth-of-field effects for the final reveal.
  - **Canvas Video Engine**: High-performance image sequence rendering for liquid-smooth transformations.

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite
- **Language**: TypeScript
- **Styles**: Sass (SCSS)
- **Animation**: GSAP (GreenSock Animation Platform)
- **Smooth Scroll**: Lenis
- **Deployment**: Optimized for static hosting

## 📂 Project Structure

- `src/components/ScrollSection.tsx`: Core engine for section-based scroll animations.
- `src/components/ScrollCanvas.tsx`: High-performance canvas renderer for image sequences.
- `src/components/FinalSection.tsx`: The cinematic outro with specs and background blur.
- `src/components/CustomCursor.tsx`: Custom GSAP-powered interaction layer.
- `src/utils/FrameManager.ts`: Asset preloader to ensure zero-lag playback.

## 🚦 Getting Started

1. **Clone the repository**:

   ```bash
   git clone https://github.com/S3-333/bmw-m4-product-scroll-experience.git
   cd bmw-m4-product-scroll-experience
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Run development server**:

   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## 📸 Final Experience Design

The experience culminates in a dedicated specifications section, featuring:

- **Vertical Video Strip**: Masked loop of the M4 in action.
- **Interactive Specs**: Staggered reveal of technical data (M Steptronic, Drift Analyzer, etc.).
- **Immersive Background**: Dynamic `blur` and `vignette` overlays for a focused viewing experience.

---

_Created as a digital showcase for the BMW M4 Competition._
