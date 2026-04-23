"use client";
import { useState, useEffect, useRef } from "react";

interface Section {
    id: string;
    title: string;
}

export const useSidebarSectionNavigation = (sections: Section[]) => {
    const [activeTab, setActiveTab] = useState(sections[0]?.id || "");
    const activeIndex = sections.findIndex((section) => section.id === activeTab);
    const userClickedRef = useRef(false);
    const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        let frameId = 0;

        const updateActiveTab = () => {
            // Don't auto-update if user recently clicked
            if (userClickedRef.current) return;

            const activationLine = window.innerHeight * 0.35;
            const currentSection = sections.reduce((activeSection, section) => {
                const heading = document.querySelector(`#${section.id} h2`);
                if (!heading) return activeSection;

                const { top } = heading.getBoundingClientRect();
                if (top <= activationLine) return section.id;

                return activeSection;
            }, sections[0]?.id || "");

            setActiveTab(currentSection);
        };

        const handleScroll = () => {
            cancelAnimationFrame(frameId);
            frameId = requestAnimationFrame(updateActiveTab);
        };

        updateActiveTab();
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleScroll);

        return () => {
            cancelAnimationFrame(frameId);
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
        };
    }, [sections]);

    const handleSectionClick = (sectionId: string) => {
        // Prevent scroll updates temporarily
        userClickedRef.current = true;

        // Set the active tab immediately
        setActiveTab(sectionId);

        // Scroll to section
        const el = document.getElementById(sectionId);
        if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        // Clear the timeout if it exists
        if (scrollTimeoutRef.current) {
            clearTimeout(scrollTimeoutRef.current);
        }

        // Re-enable scroll updates after scroll completes
        scrollTimeoutRef.current = setTimeout(() => {
            userClickedRef.current = false;
        }, 1500); // Wait for smooth scroll to complete
    };

    return {
        activeTab,
        activeIndex,
        handleSectionClick,
    };
};
