import type { Metadata } from "next";
import { LegalPage, contactLine } from "@/components/content/legal-page";
import { operator, siteName } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: `The cookies ${siteName} uses and why.`,
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <LegalPage title="Cookie Policy">
      {`
${siteName} uses only what it needs to work. We don't use advertising cookies or third-party tracking.

## Cookies we set

| Cookie | What it's for | How long |
|---|---|---|
| \`authjs.session-token\` | Keeps you signed in. Only set when you log in. | 30 days, or until you sign out |
| \`authjs.csrf-token\` | Protects sign-in forms from being submitted by other websites. | Until you close your browser |
| \`authjs.callback-url\` | Remembers which page to return to after signing in. | Until you close your browser |

On a secure (https) connection the names start with \`__Secure-\` or \`__Host-\`.

These cookies are strictly necessary for the parts of the site you choose to use, so they don't need your consent. Browsing without an account sets no cookies.

## Stored in your browser

We save your light or dark theme choice in your browser's local storage (\`theme\`). It never leaves your device.

## Payments

When you pay for a plan you are taken to Stripe's checkout, which sets its own cookies to process the payment and prevent fraud. See [Stripe's cookie policy](https://stripe.com/cookie-settings).

## Managing cookies

You can block or delete cookies in your browser settings. If you block the cookies above you can still browse, but you won't be able to sign in.

Questions? ${contactLine(operator.email)}.
`}
    </LegalPage>
  );
}
