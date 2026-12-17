import { resources } from "@closet/shared/copy";
import { Links, Meta, Scripts, ScrollRestoration } from "react-router";

import type { LayoutProps } from "~/app/layout.types.js";

export function Layout({ children }: LayoutProps) {
  return (
    <html lang="en-GB">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content"
        />
        <meta name="color-scheme" content="light" />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fafbf7" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#fafbf7" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content={resources["en-GB"].translation.brand} />
        <Meta />
        <Links />
      </head>
      <body className="bg-surface text-on-surface antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
