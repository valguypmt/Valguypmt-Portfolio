# Valguy's Portfolio

My personal portfolio website, featuring information about me, my journey, projects, and ways to get in touch!


## Features

- Responsive portfolio with Home, About and Journey, Skills, Projects, and Contact sections.
- English and Vietnamese translations, Dark and light themes.
- Skills overview with technology groups, current learning, and future direction.
- Animated Three.js hero scene, with a CSS fallback when WebGL is unavailable.
- Hero video wallpaper and background music controls.
- Custom cursor, staged entrance animation, and fade-and-rise reveals, with optional focus scrolling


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
├── .gitignore
├── index.html                              # HTML document shell
├── LICENSE.md
├── package.json                            # Dependencies and scripts
├── package-lock.json                       # Locked dependency versions
├── README.md                               # Project overview and setup
├── tsconfig.json                           # TypeScript configuration
├── vercel.json                             # Vercel deployment settings
├── vite.config.mjs                         # Vite configuration
├── public/.well-known/discord              # Discord Domain verification                      
│   └── assets/
│       ├── images/                         # Hero, site, and project images
│       │   └── projects/                   # Project thumbnails and logos
│       ├── videos/                         # Light and dark hero livewallpaper
│       └── OST.mp3                         # Background music
└── src/
    ├── animations/
    │   ├── CardsReveal.tsx                 # Scroll reveal for lower sections
    │   ├── Cursor.tsx                      # Custom cursor
    │   ├── HeroReveal.tsx                  # Entrance animation for the hero
    │   └── ScrollBehavior.tsx              # Smooth and animated scrolling behavior
    ├── components/
    │   ├── About.tsx                       # About section, personal details, and journey timeline
    │   ├── Contact.tsx                     # Contact form and social links
    │   ├── Hero.tsx                        # Hero introduction and Three.js visual
    │   ├── Icons.tsx                       # Reusable icons
    │   ├── MusicControl.ts                 # Background music controls
    │   ├── Navbar.tsx                      # Navigation bar
    │   ├── Skill.tsx                       # Skills, technologies, and future plans
    │   └── projects/
    │       ├── Projects.tsx                # Showcase, project card, and selector
    │       ├── backup.tsx                  # Simple Auto Backup project content
    │       ├── ctu-ms.tsx                  # Student Account Portal project content
    │       ├── portfolio.tsx               # Portfolio project content
    │       ├── sullivan.tsx                # Sullivan Server project content
    │       └── projectTypes.ts             # Shared project and selector types
    ├── locale/
    │   ├── en.json                         # English translations
    │   └── vi.json                         # Vietnamese translations
    ├── three/
    │   └── heroScene.ts                    # Three.js hero scene
    ├── App.tsx                             # Main page and site-level behavior
    ├── PortfolioContext.tsx                # Theme and language context
    ├── index.css                           # Site styles and responsive layouts
    └── main.tsx                            # React entry point
```