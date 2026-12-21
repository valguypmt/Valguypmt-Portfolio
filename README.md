# Valguy's Portfolio

My personal portfolio website, featuring information about me, my projects, and ways to get in touch!

## Features

- Responsive portfolio with Hero, About me, Projects, and Contact sections.
- English and Vietnamese translations, Dark and light themes.
- Dynamic Three.js hero scene paired with animated ambient 3D geometries
- Background music toggle, control and credits.
- Low-performance mode that pauses the live wallpaper, disables all Three.js scenes, and turns off Lenis smooth-scrolling effects.
- Loading screen, custom cursor, staged entrance animation, fade-and-rise reveals, and optional focus scrolling mode.
- Contact form email delivery through the `emailjs` SMTP client and a Vercel serverless function.

## Built With

- HTML5, CSS3, and TypeScript
- [React](https://react.dev/)
- [Three.js](https://threejs.org/)
- [Vite](https://vite.dev/)

### Extra Tools, Services, and Credits

- [Lenis](https://lenis.darkroom.engineering/) for smooth scrolling.
- [simple-icons](https://simpleicons.org/) for brand icons.
- [emailjs](https://www.npmjs.com/package/emailjs) for SMTP email delivery.
- [Node.js](https://nodejs.org/) 22.13.0 or later and npm.
- [Vercel](https://vercel.com/) for hosting and the contact form serverless function.
- [CodePen](https://codepen.io/kumarsidharth/pen/VBBbJW) for loading screen inspiration.

## Project Structure

```text
.
├── .gitignore
├── .env.example                            # SMTP environment variable template
├── api/contact.mjs                         # Vercel contact email function
├── index.html                              # HTML document shell
├── LICENSE.md
├── loading/
│   └── css.css                              # Loading screen overlay and text animation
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
│       ├── videos/                         # Light and dark hero live wallpaper
│       └── Backgroundmusic.mp3             # Background music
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
    │   ├── AmbientShapes.tsx               # Lazy-loaded ambient Three.js shapes
    │   ├── Skill.tsx                       # Skills section source (currently hidden)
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
    ├── styles/
    │   ├── index.css                       # Ordered stylesheet entry point
    │   ├── widgets.css                     # Lookup and utility styles
    │   ├── sections.css                    # About, projects, and contact
    │   ├── layout.css                      # Global layout and scroll behavior
    │   ├── hero.css                        # Hero and background styles
    │   ├── footer.css                      # Footer and utility components
    │   ├── header-controls.css             # Header and controls
    │   ├── theme.css                       # Light and dark themes
    │   └── responsive.css                  # Responsive and motion preferences
    ├── three/
    │   ├── AmbientShapes.ts                # Scroll-reactive background scene
    │   ├── Cube.ts                         # Ambient cube geometry
    │   ├── Cylinder.ts                     # Ambient cylinder geometry
    │   ├── Dodecahedron.ts                 # Ambient dodecahedron geometry
    │   ├── HeroScene.ts                    # Home logo hero scene
    │   └── Pyramid.ts                      # Ambient pyramid geometry
    ├── App.tsx                             # Main page and site-level behavior
    ├── PortfolioContext.tsx                # Theme and language context
    └── main.tsx                            # React entry point
```

## Development

Requires Node.js 22.13.0 or later and npm. Install the locked dependencies and start the Vite development server:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. This runs the portfolio frontend; the contact form API is served separately by Vercel Functions.

Run the TypeScript check and create a production build with:

```bash
npm run typecheck
npm run build
```

### Test Contact Form Email Locally

The contact form requires an SMTP account. Copy `.env.example` to `.env.local` and set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, and `CONTACT_TO_EMAIL`. `SMTP_FROM` must be an address your provider allows you to send from. For Gmail, use an app password rather than your regular account password.

Run the frontend and API together with the Vercel CLI:

```bash
npx vercel dev
```

Use the local URL printed by Vercel to test the form. Submissions are delivered to `CONTACT_TO_EMAIL`; the visitor's address is set as the reply-to. Check your inbox and spam folder.

For production, add the same environment variables in the Vercel project settings before deploying. Keep `.env.local` and SMTP credentials private; never expose them through `VITE_*` variables.
