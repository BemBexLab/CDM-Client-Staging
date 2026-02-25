'use client';

import { useEffect } from 'react';

export default function ScrollToSection({ children, id }: { children: React.ReactNode; id: string }) {
    useEffect(() => {
        // Check if the URL has a hash that matches this section
        if (typeof window !== 'undefined' && window.location.hash === `#${id}`) {
            // Small delay to ensure content is rendered
            const timer = setTimeout(() => {
                const element = document.getElementById(id);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [id]);

    return <div id={id}>{children}</div>;
}
