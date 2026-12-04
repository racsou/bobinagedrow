// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { LandingPage } from '../src/landing/LandingPage.js';

describe('Landing Page', () => {
  it('renders study positioning, platforms, GitHub repo, and Rachid Ali WhatsApp contact', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(<LandingPage webAppHref="./studio.html" />);
    });

    const text = container.textContent ?? '';
    expect(text).toContain('Stator Designer');
    expect(text).toContain('Bobinage Wiring');
    expect(text).toContain('Rachid Ali');
    expect(text).toContain('0667068842');
    expect(text).toContain('water-pump');

    const links = Array.from(container.querySelectorAll('a')).map((a) =>
      a.getAttribute('href'),
    );
    expect(links).toContain('https://github.com/racsou/bobinagedrow');
    expect(links).toContain('https://github.com/racsou/bobinagedrow/releases/latest');
    expect(links.some((href) => href?.startsWith('https://wa.me/212667068842'))).toBe(
      true,
    );
    expect(links).toContain('./studio.html');

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
