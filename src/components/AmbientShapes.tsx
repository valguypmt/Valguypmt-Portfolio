import { useEffect, useRef } from 'react';

export default function AmbientShapes() {
    const hostRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const host = hostRef.current;
        if (!host) return undefined;

        const focusViewport = window.matchMedia('(min-width: 851px) and (min-height: 700px)');
        let active = true;
        let initialized = false;
        let destroyScene: (() => void) | undefined;

        const loadScene = () => {
            if (initialized || !focusViewport.matches || window.scrollY < window.innerHeight * 0.4) return;
            initialized = true;
            void import('../three/AmbientShapes').then(({ initAmbientShapes }) => {
                if (!active) return;
                destroyScene = initAmbientShapes(host);
            }).catch(error => {
                if (!active) return;
                initialized = false;
                console.error('Could not load the ambient Three.js shapes:', error);
            });
        };

        loadScene();
        window.addEventListener('scroll', loadScene, { passive: true });
        window.addEventListener('resize', loadScene);
        focusViewport.addEventListener('change', loadScene);

        return () => {
            active = false;
            window.removeEventListener('scroll', loadScene);
            window.removeEventListener('resize', loadScene);
            focusViewport.removeEventListener('change', loadScene);
            destroyScene?.();
        };
    }, []);

    return <div ref={hostRef} className="scroll-shapes" aria-hidden="true" />;
}
