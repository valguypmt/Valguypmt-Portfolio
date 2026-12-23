# Valguy's Portfolio

> My personal portfolio website, featuring information about me, my projects, and ways to get in touch!

## Overview

This portfolio introduces about Valguy, showcases selected projects, and provides a contact form for inquiries. Built with React, TypeScript, and Three.js, it delivers a modern visual style and an engaging, interactive experience.

## Features

- Responsive portfolio with Hero, About me, Projects, and Contact sections.
- English and Vietnamese translations, Dark and light themes.
- Dynamic Three.js hero scene paired with animated ambient 3D geometries
- Background music toggle, control and credits.
- Low-performance mode disables the live wallpaper, Three.js scenes, Lenis, the custom cursor, and focus scrolling, with an on-screen status pill.
- Loading screen, staged entrance animation, fade-and-rise reveals, with optional focus scrolling.
- Contact form sends messages through EmailJS; the email link remains available as a fallback.

## Built With

- HTML5, CSS3, and TypeScript
- [React](https://react.dev/)
- [Three.js](https://threejs.org/)
- [Vite](https://vite.dev/)

### Extra Tools, Services, and Credits

- [Lenis](https://lenis.darkroom.engineering/) for smooth scrolling.
- [simple-icons](https://simpleicons.org/) for brand icons.
- [EmailJS](https://www.emailjs.com/) for contact form delivery.
- [Node.js](https://nodejs.org/) 22.13.0 or later and npm.
- [Vercel](https://vercel.com/) for hosting.
- [CodePen](https://codepen.io/kumarsidharth/pen/VBBbJW) for loading screen inspiration.

## Project Structure

```text
.
├── .gitignore
├── mail.html                               # EmailJS message template body
├── index.html                              # HTML document shell
├── package.json                            # Dependencies and scripts
├── package-lock.json                       # Locked dependency versions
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
    │   ├── loading.css                     # Loading overlay and text animation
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

Requires Node.js 22.13.0 or later and npm. Set the EmailJS service ID, template ID, and public key in the ignored `.env.local` file before running the app.

```bash
# Install dependencies
npm ci

# Check TypeScript types
npm run typecheck

# Build the production app
npm run build

# Run the development server
npm run dev

# Preview the production build locally
npm run preview
```

### Configure Contact Form

Create an EmailJS email service and template. Use [mail.html](./mail.html) as the template body. Set the template's **To Email** to your inbox, **Reply-To** to `{{reply_to}}`, and **Subject** to `{{subject}}`. The body uses `{{from_name}}`, `{{from_email}}`, `{{subject}}`, and `{{message}}`. Keep the recipient fixed in the EmailJS template rather than accepting a recipient from the browser.

Set `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY` in `.env.local` for local testing and in the Vercel project's environment variables for deployment. Redeploy after changing Vercel variables. Restrict allowed origins in EmailJS to your website domains.

The EmailJS public key is intended for browser use. Do not add a private key or SMTP password to `VITE_` variables.
