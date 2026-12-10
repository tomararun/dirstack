"use client";

import { useState } from "react";
import Link from "next/link";
import { Listing } from "@/types";
import { ToolCard } from "@/components/cards/tool-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Bookmark,
  Upload,
  User,
  Settings,
  LogOut,
  LayoutDashboard,
  Star,
  FolderOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "saved" | "submissions" | "profile" | "settings";

const sidebarItems = [
  { id: "saved" as Tab, label: "Saved Tools", icon: Bookmark },
  { id: "submissions" as Tab, label: "My Submissions", icon: Upload },
  { id: "profile" as Tab, label: "Profile", icon: User },
  { id: "settings" as Tab, label: "Settings", icon: Settings },
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<Tab>("saved");

  // Empty until accounts exist: saved listings and submissions are per user.
  const savedTools: Listing[] = [];
  const submissions: Listing[] = [];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-64 shrink-0">
          <div className="p-4 rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary">
                JD
              </div>
              <div>
                <p className="font-semibold">John Doe</p>
                <p className="text-xs text-muted-foreground">john@example.com</p>
              </div>
            </div>
            <nav className="space-y-1">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    "flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    activeTab === item.id
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </button>
              ))}
            </nav>
            <div className="mt-6 pt-4 border-t border-border">
              <button className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-colors">
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        </aside>

        {/* Content */}
        <div className="flex-1">
          {activeTab === "saved" && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Saved Tools</h2>
              <p className="text-muted-foreground mb-6">Tools you have bookmarked for later</p>
              {savedTools.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {savedTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 border border-dashed border-border rounded-2xl">
                  <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">No saved tools yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">Browse tools and save your favorites</p>
                  <Link href="/#directories">
                    <Button>Browse Directories</Button>
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === "submissions" && (
            <div>
              <h2 className="text-2xl font-bold mb-2">My Submissions</h2>
              <p className="text-muted-foreground mb-6">Tools you have submitted to the directory</p>
              {submissions.length > 0 ? (
                <div className="space-y-4">
                  {submissions.map((tool) => (
                    <div key={tool.id} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card">
                      <div className="h-12 w-12 rounded-lg bg-muted" />
                      <div className="flex-1">
                        <h3 className="font-semibold">{tool.name}</h3>
                        <p className="text-sm text-muted-foreground">Submitted on {new Date(tool.createdAt).toLocaleDateString()}</p>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 font-medium">
                        Approved
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 border border-dashed border-border rounded-2xl">
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">No submissions yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">Submit your tool to get listed</p>
                  <Link href="/submit">
                    <Button>Submit a Tool</Button>
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === "profile" && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Profile</h2>
              <p className="text-muted-foreground mb-6">Manage your profile information</p>
              <div className="p-6 rounded-2xl border border-border bg-card space-y-6 max-w-lg">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Display Name</label>
                  <Input defaultValue="John Doe" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input defaultValue="john@example.com" type="email" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Bio</label>
                  <Textarea defaultValue="AI enthusiast and tool explorer." rows={3} />
                </div>
                <Button>Save Changes</Button>
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div>
              <h2 className="text-2xl font-bold mb-2">Settings</h2>
              <p className="text-muted-foreground mb-6">Manage your account preferences</p>
              <div className="p-6 rounded-2xl border border-border bg-card space-y-6 max-w-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-muted-foreground">Receive updates about new tools</p>
                  </div>
                  <input type="checkbox" defaultChecked className="h-5 w-5 rounded border-border" />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Weekly Newsletter</p>
                    <p className="text-sm text-muted-foreground">Get our weekly tool roundup</p>
                  </div>
                  <input type="checkbox" defaultChecked className="h-5 w-5 rounded border-border" />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Public Profile</p>
                    <p className="text-sm text-muted-foreground">Make your profile visible to others</p>
                  </div>
                  <input type="checkbox" className="h-5 w-5 rounded border-border" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
