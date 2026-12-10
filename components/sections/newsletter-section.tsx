"use client";

import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Check, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { subscribe } from "@/lib/newsletter/actions";

function SubscribeButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size="lg"
      isLoading={pending}
      className="h-12 bg-white text-primary hover:bg-white/90 gap-2 shrink-0"
    >
      {pending ? "Subscribing..." : "Subscribe"}
      {!pending && <ArrowRight className="h-4 w-4" />}
    </Button>
  );
}

export function NewsletterSection() {
  const [state, action] = useFormState(subscribe, {});

  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20"
        >
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-72 h-72 bg-white rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl" />
          </div>

          <div className="relative max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-white/10 mb-6">
              <Mail className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">
              Stay in the loop
            </h2>
            <p className="text-white/70 text-lg mb-8 max-w-lg mx-auto">
              The best new listings from every directory, in one email.
            </p>

            {state.success ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center justify-center gap-2 text-white"
                role="status"
              >
                <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                  <Check className="h-5 w-5" />
                </div>
                <span className="font-medium">{state.success}</span>
              </motion.div>
            ) : (
              <form action={action} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" noValidate>
                {/* Left empty by people; filled in by bots. */}
                <div aria-hidden className="absolute -left-[10000px] h-px w-px overflow-hidden">
                  <label htmlFor="newsletter-company">Company</label>
                  <input id="newsletter-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
                </div>
                <Input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  aria-label="Email address"
                  autoComplete="email"
                  required
                  aria-invalid={state.error ? true : undefined}
                  aria-describedby={state.error ? "newsletter-error" : undefined}
                  className="h-12 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus-visible:ring-white/30"
                />
                <SubscribeButton />
              </form>
            )}
            {state.error && (
              <p id="newsletter-error" role="alert" className="mt-3 text-sm font-medium text-white">
                {state.error}
              </p>
            )}

            <p className="text-white/60 text-xs mt-4">
              We&apos;ll email you a link to confirm. Unsubscribe anytime. See our{" "}
              <Link href="/privacy" className="underline hover:text-white">
                privacy policy
              </Link>
              .
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
