import { useEffect } from "react";
import type { AnalyticsSettings } from "../types";

/**
 * Renders nothing. Injects Google Analytics 4 (gtag.js) and/or Microsoft
 * Clarity script tags directly into <head> — but only once, and only when
 * the owner has both enabled analytics AND provided the relevant ID(s)
 * from Owner Panel -> Shop -> Analytics. Never runs with placeholder/empty
 * IDs, and never loads a script twice across re-renders.
 */
export default function AnalyticsInjector({ settings }: { settings: AnalyticsSettings }) {
  useEffect(() => {
    if (!settings.enabled) return;

    if (settings.gaMeasurementId && !document.getElementById("ain1-ga-script")) {
      const script1 = document.createElement("script");
      script1.id = "ain1-ga-script";
      script1.async = true;
      script1.src = `https://www.googletagmanager.com/gtag/js?id=${settings.gaMeasurementId}`;
      document.head.appendChild(script1);

      const script2 = document.createElement("script");
      script2.id = "ain1-ga-inline";
      script2.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${settings.gaMeasurementId}');
      `;
      document.head.appendChild(script2);
    }

    if (settings.clarityProjectId && !document.getElementById("ain1-clarity-script")) {
      const script = document.createElement("script");
      script.id = "ain1-clarity-script";
      script.innerHTML = `
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${settings.clarityProjectId}");
      `;
      document.head.appendChild(script);
    }
  }, [settings.enabled, settings.gaMeasurementId, settings.clarityProjectId]);

  return null;
}
