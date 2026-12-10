"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Free",
    description: "For casual explorers",
    price: { monthly: 0, yearly: 0 },
    features: [
      "Browse all tools",
      "Basic search",
      "Save up to 10 tools",
      "Email support",
    ],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Pro",
    description: "For power users",
    price: { monthly: 9, yearly: 90 },
    features: [
      "Everything in Free",
      "Advanced filters",
      "Unlimited bookmarks",
      "Priority support",
      "Early access to new tools",
      "Custom collections",
    ],
    cta: "Start Free Trial",
    popular: true,
  },
  {
    name: "Business",
    description: "For teams",
    price: { monthly: 29, yearly: 290 },
    features: [
      "Everything in Pro",
      "Team collaboration",
      "Shared collections",
      "Analytics dashboard",
      "API access",
      "Dedicated support",
      "SSO integration",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

export default function PricingPage() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">Simple, transparent pricing</h1>
        <p className="text-muted-foreground text-lg mb-8">
          Choose the plan that works best for you. All plans include access to our directory.
        </p>
        <div className="inline-flex items-center gap-3 p-1 rounded-full bg-muted">
          <button
            onClick={() => setIsYearly(false)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
              !isYearly ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
          >
            Monthly
          </button>
          <button
            onClick={() => setIsYearly(true)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-colors",
              isYearly ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            )}
          >
            Yearly
            <Badge className="ml-2 bg-emerald-500/10 text-emerald-600 text-[10px]">Save 20%</Badge>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={cn(
              "relative flex flex-col rounded-2xl border p-6 lg:p-8",
              plan.popular
                ? "border-primary bg-primary/5"
                : "border-border bg-card"
            )}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-primary text-primary-foreground">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Most Popular
                </Badge>
              </div>
            )}
            <div className="mb-6">
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className="text-sm text-muted-foreground">{plan.description}</p>
            </div>
            <div className="mb-6">
              <span className="text-4xl font-bold">${isYearly ? plan.price.yearly : plan.price.monthly}</span>
              <span className="text-muted-foreground">/{isYearly ? "year" : "month"}</span>
            </div>
            <ul className="space-y-3 mb-8 flex-1">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              variant={plan.popular ? "default" : "outline"}
              className="w-full"
            >
              {plan.cta}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
