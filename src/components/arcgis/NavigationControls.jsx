import React, { useEffect, useRef } from 'react';
import Home from '@arcgis/core/widgets/Home';
import Compass from '@arcgis/core/widgets/Compass';
import NavigationToggle from '@arcgis/core/widgets/NavigationToggle';

export function NavigationControls({ view }) {
  const homeRef = useRef(null);
  const compassRef = useRef(null);
  const navToggleRef = useRef(null);

  useEffect(() => {
    if (!view) return;

    const home = new Home({ view });
    const compass = new Compass({ view });
    const navToggle = new NavigationToggle({ view });

    view.ui.add(home, 'top-left');
    view.ui.add(compass, 'top-left');
    view.ui.add(navToggle, 'top-left');

    homeRef.current = home;
    compassRef.current = compass;
    navToggleRef.current = navToggle;

    return () => {
      if (homeRef.current) {
        homeRef.current.destroy();
        homeRef.current = null;
      }
      if (compassRef.current) {
        compassRef.current.destroy();
        compassRef.current = null;
      }
      if (navToggleRef.current) {
        navToggleRef.current.destroy();
        navToggleRef.current = null;
      }
    };
  }, [view]);

  return null;
}