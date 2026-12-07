# Valguy's Portfolio

My personal portfolio website, built with React and Vite. It introduces me, shares my education journey and projects, and provides ways to contact me.

## Features

- Responsive portfolio layout with Home, About (including the Journey timeline), Projects, and Contact.
- English and Vietnamese translations, with the selected language remembered in the browser.
- Dark and light themes, including theme-matched logos, icons, and hero backgrounds.
- Animated Three.js hero graphic with a fallback for browsers where WebGL is unavailable.
- A featured-project panel with a horizontal logo selector, localized details, technology lists, and repository or deployment links.
- Background video and music controls.
- Cinematic eased wheel and anchor scrolling, with reduced-motion support.
- Desktop middle-click auto-scroll with pointer-controlled speed and direction.
- Scroll-based navigation state and section reveal animations.
- Contact form that prepares an email using the visitor's email application.
- Hero entrance: the background fades in, then the navbar and hero fall into place. Lower panels and project cards keep their original fade-and-rise reveal as they enter view.

## Built With

- HTML5
- CSS3
- TypeScript
- [React](https://react.dev/)
- [Lenis](https://lenis.darkroom.engineering/)
- [Three.js](https://threejs.org/)
- [Vite](https://vite.dev/)

## Project Structure

```text
.
├── index.html                              # HTML document shell
├── package.json                            # Dependencies and scripts
├── package-lock.json                       # Locked dependency versions
├── README.md                               # Project overview and setup
├── tsconfig.json                           # TypeScript configuration
├── vercel.json                             # Vercel deployment settings
├── vite.config.mjs                         # Vite configuration
├── public/assets/                          # Images, videos, and music
└── src/
    ├── animations/
    │   ├── CardsReveal.tsx                 # Scroll reveal for lower sections
    │   ├── Cursor.tsx                      # Custom cursor
    │   ├── HeroReveal.tsx                  # Entrance animation for the hero
    │   └── SmoothScroll.tsx                # Smooth scrolling behavior
    ├── components/
    │   ├── About.tsx                       # About section, personal details, and journey timeline
    │   ├── Contact.tsx                     # Contact form and social links
    │   ├── Hero.tsx                        # Hero introduction and Three.js visual
    │   ├── Icons.tsx                       # Reusable icons
    │   ├── MusicControl.ts                 # Background music controls
    │   ├── Navbar.tsx                      # Navigation bar
    │   └── projects/
    │       ├── Projects.tsx                # Showcase, project card, and selector
    │       ├── backup.tsx                  # Simple Auto Backup project content
    │       ├── ctu-ms.tsx                  # Student Account Portal project content
    │       ├── portfolio.tsx               # Portfolio project content
    │       ├── sullivan.tsx                # Sullivan Server project content
    │       └── projectTypes.ts             # Shared project and selector types
    ├── locale/                             # English and Vietnamese translations
    ├── three/                              # Three.js hero scene
    ├── App.tsx                             # Main page and site-level behavior
    ├── PortfolioContext.tsx                # Theme and language context
    ├── index.css                           # Site styles and responsive layouts
    └── main.tsx                            # React entry point
```