import { useEffect, useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'card';
}

export function PWAInstallButton({ variant = 'sidebar' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return variant === 'card' ? (
      <p className="text-xs font-medium text-emerald-700">
        Installed in standalone app mode.
      </p>
    ) : null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'card'
            ? 'inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap'
            : 'flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-3 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600'
        }
      >
        <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{isInstallable ? 'Install App' : isIOS ? 'Install on iOS' : 'Install Mobile App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setShowGuide(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h2 id="install-guide-title" className="font-display text-base font-semibold text-slate-900">
                Install PulseGrid on Mobile
              </h2>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm text-slate-700">
              {isIOS ? (
                <div className="space-y-2">
                  <h3 className="font-display text-xs font-semibold text-slate-900">
                    iPhone &amp; iPad (Safari)
                  </h3>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-600">
                    <li>Open the published PulseGrid URL in Safari.</li>
                    <li>Tap the <strong>Share</strong> button in the browser toolbar.</li>
                    <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-2">
                  <h3 className="font-display text-xs font-semibold text-slate-900">
                    Android Direct Install (Recommended)
                  </h3>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-600">
                    <li>Open the published PulseGrid URL in Chrome on Android.</li>
                    <li>Tap the menu icon (three dots) in the top-right corner.</li>
                    <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                  </ol>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 space-y-1.5">
                <h3 className="font-display text-xs font-semibold text-slate-900">
                  Packaging as an Android APK File
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  PulseGrid includes a standalone Web App Manifest, offline service worker, maskable
                  Android launcher icons, and quick shortcuts. After publishing the app to a public
                  HTTPS URL, paste that URL into <strong>PWABuilder</strong> (pwabuilder.com) and
                  select <strong>Android Package (APK / AAB)</strong> to generate a signed APK for
                  sideloading or Google Play.
                </p>
              </div>
            </div>

            <div className="flex justify-end px-5 py-3 bg-slate-50 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
