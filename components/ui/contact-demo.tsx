"use client";

import React from 'react';
import { ContactSection } from '@/components/ui/contact';

/**
 * Demo component to showcase the ContactSection.
 */
export default function DemoContactSection() {
  const customSocialLinks = [
    { id: '1', name: 'GitHub', iconSrc: 'https://cdn.jsdelivr.net/npm/simple-icons@v5/icons/github.svg', href: 'https://github.com' },
    { id: '2', name: 'LinkedIn', iconSrc: 'https://cdn.jsdelivr.net/npm/simple-icons@v5/icons/linkedin.svg', href: 'https://linkedin.com' },
  ];

  const handleFormSubmit = (data: { name: string; email: string; message: string; projectType: string[] }) => {
    alert("Demo form submitted! Check console for data.");
    console.log("Demo form data:", data);
  };

  return (
    <div className="min-h-screen">
      <ContactSection
        title="Let's build something amazing together!"
        mainMessage="Reach out to us today! ✨"
        contactEmail="anirudhgalagali@gmail.com"
        socialLinks={customSocialLinks}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}

