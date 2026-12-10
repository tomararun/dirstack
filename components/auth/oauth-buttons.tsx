import { Github, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { loginWithProvider } from "@/lib/auth/actions";

const ICONS: Record<string, typeof Github> = { github: Github, google: Mail };

/** Sign-in buttons for the configured OAuth providers; nothing if none are. */
export function OAuthButtons({
  providers,
  callbackUrl,
}: {
  providers: { id: string; name: string }[];
  callbackUrl: string;
}) {
  if (providers.length === 0) return null;
  return (
    <>
      <div className={providers.length > 1 ? "grid grid-cols-2 gap-3" : "grid gap-3"}>
        {providers.map((provider) => {
          const Icon = ICONS[provider.id] ?? Mail;
          return (
            <form key={provider.id} action={loginWithProvider}>
              <input type="hidden" name="provider" value={provider.id} />
              <input type="hidden" name="callbackUrl" value={callbackUrl} />
              <Button variant="outline" className="w-full gap-2" type="submit">
                <Icon className="h-4 w-4" />
                {provider.name}
              </Button>
            </form>
          );
        })}
      </div>
      <div className="my-6 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-muted-foreground">OR</span>
        <Separator className="flex-1" />
      </div>
    </>
  );
}
