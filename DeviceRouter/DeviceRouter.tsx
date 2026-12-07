import React, { Suspense, useEffect } from 'react';
import { useDevice } from './useDevice';
import { MobileTabletView } from './MobileTabletView';

const DesktopView = React.lazy(() =>
  import('./DesktopView').then((m) => ({ default: m.DesktopView }))
);

export function DeviceRouter() {
  const { isDesktop } = useDevice();

  useEffect(() => {
    if (isDesktop) {
      const earlyMobileContainer = document.getElementById('early-mobile-container');
      if (earlyMobileContainer) {
        earlyMobileContainer.remove();
      }
    }
  }, [isDesktop]);

  if (!isDesktop) {
    return <MobileTabletView />;
  }

  return (
    <Suspense fallback={<div className="fixed inset-0 bg-black z-[999999]" />}>
      <DesktopView />
    </Suspense>
  );
}

export default DeviceRouter;

