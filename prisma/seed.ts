import { PrismaClient, Prisma, Pricing } from "@prisma/client";
import { categories as sampleCategories, tools, collections, blogPosts } from "./sample-data";

// Seeds the starting directories and their categories. Unless
// SEED_SAMPLES=false, also loads fictional sample listings into AI Tools so
// the pages have something to render during development.
//
// Safe to run repeatedly: existing rows are left as they are.

const prisma = new PrismaClient();
const withSamples = process.env.SEED_SAMPLES !== "false";

type FieldDef = { key: string; label: string; type: "text" | "number" | "url" | "select"; options?: string[] };

type DirectorySeed = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  icon: string;
  color: string;
  itemSingular: string;
  itemPlural: string;
  showPricing: boolean;
  schemaType: string;
  fields: FieldDef[];
  categories: { name: string; slug: string; description: string; icon: string; color: string }[];
};

const level: FieldDef = {
  key: "level",
  label: "Level",
  type: "select",
  options: ["Beginner", "Intermediate", "Advanced"],
};

const directories: DirectorySeed[] = [
  {
    name: "AI Tools",
    slug: "ai-tools",
    tagline: "Software that puts AI to work",
    description: "AI-powered tools and SaaS products for writing, design, code, marketing and more.",
    icon: "Sparkles",
    color: "#8B5CF6",
    itemSingular: "Tool",
    itemPlural: "Tools",
    showPricing: true,
    schemaType: "SoftwareApplication",
    fields: [],
    categories: sampleCategories.map(({ name, slug, description, icon, color }) => ({
      name,
      slug,
      description,
      icon,
      color,
    })),
  },
  {
    name: "AI Newsletters",
    slug: "ai-newsletters",
    tagline: "Stay current without the noise",
    description: "Newsletters covering AI news, research, tools and strategy.",
    icon: "Newspaper",
    color: "#EC4899",
    itemSingular: "Newsletter",
    itemPlural: "Newsletters",
    showPricing: true,
    schemaType: "Thing",
    fields: [
      { key: "frequency", label: "Frequency", type: "select", options: ["Daily", "Weekly", "Biweekly", "Monthly"] },
      { key: "author", label: "Written by", type: "text" },
    ],
    categories: [
      { name: "News & Trends", slug: "news-trends", description: "What happened in AI this week", icon: "Megaphone", color: "#EC4899" },
      { name: "Research", slug: "research", description: "Papers and breakthroughs explained", icon: "Search", color: "#6366F1" },
      { name: "Business & Strategy", slug: "business-strategy", description: "AI for founders and operators", icon: "BarChart3", color: "#10B981" },
      { name: "Developers", slug: "developers", description: "Engineering-focused AI updates", icon: "Code", color: "#3B82F6" },
    ],
  },
  {
    name: "AI Guides",
    slug: "ai-guides",
    tagline: "Learn it properly, once",
    description: "Tutorials, playbooks and long-form guides for getting real work done with AI.",
    icon: "BookOpen",
    color: "#F59E0B",
    itemSingular: "Guide",
    itemPlural: "Guides",
    showPricing: false,
    schemaType: "Article",
    fields: [
      { key: "format", label: "Format", type: "select", options: ["Article", "Video", "Ebook", "Interactive"] },
      level,
      { key: "author", label: "Author", type: "text" },
    ],
    categories: [
      { name: "Getting Started", slug: "getting-started", description: "First steps with AI", icon: "Zap", color: "#F59E0B" },
      { name: "Prompting", slug: "prompting", description: "Writing prompts that work", icon: "PenTool", color: "#8B5CF6" },
      { name: "Building Agents", slug: "building-agents", description: "Designing and shipping AI agents", icon: "Bot", color: "#3B82F6" },
      { name: "Business Use Cases", slug: "business-use-cases", description: "Applying AI inside a company", icon: "BarChart3", color: "#10B981" },
    ],
  },
  {
    name: "AI Automations",
    slug: "ai-automations",
    tagline: "Workflows you can copy",
    description: "Ready-made AI automations and workflow templates for everyday business tasks.",
    icon: "Workflow",
    color: "#10B981",
    itemSingular: "Automation",
    itemPlural: "Automations",
    showPricing: true,
    schemaType: "Thing",
    fields: [
      { key: "platform", label: "Platform", type: "select", options: ["n8n", "Zapier", "Make", "Custom code", "Other"] },
      { key: "complexity", label: "Complexity", type: "select", options: ["Simple", "Moderate", "Advanced"] },
    ],
    categories: [
      { name: "Marketing", slug: "marketing", description: "Campaigns, content and outreach", icon: "Megaphone", color: "#8B5CF6" },
      { name: "Sales", slug: "sales", description: "Lead capture, enrichment and follow-up", icon: "DollarSign", color: "#22C55E" },
      { name: "Operations", slug: "operations", description: "Back-office and internal workflows", icon: "Zap", color: "#3B82F6" },
      { name: "Customer Support", slug: "customer-support", description: "Triage, replies and escalation", icon: "MessageSquare", color: "#F97316" },
      { name: "Content", slug: "content", description: "Research, drafting and repurposing", icon: "PenTool", color: "#EC4899" },
    ],
  },
  {
    name: "AI Agents Courses",
    slug: "ai-agents-courses",
    tagline: "From first agent to production",
    description: "Courses that teach you to design, build and deploy AI agents.",
    icon: "GraduationCap",
    color: "#3B82F6",
    itemSingular: "Course",
    itemPlural: "Courses",
    showPricing: true,
    schemaType: "Course",
    fields: [
      { key: "instructor", label: "Instructor", type: "text" },
      { key: "duration", label: "Duration", type: "text" },
      level,
    ],
    categories: [
      { name: "Foundations", slug: "foundations", description: "Core concepts for newcomers", icon: "Zap", color: "#F59E0B" },
      { name: "Frameworks", slug: "frameworks", description: "Agent frameworks and SDKs", icon: "Code", color: "#6366F1" },
      { name: "Multi-Agent Systems", slug: "multi-agent-systems", description: "Coordinating several agents", icon: "Bot", color: "#8B5CF6" },
      { name: "Production & Deployment", slug: "production-deployment", description: "Evaluation, safety and scaling", icon: "Shield", color: "#DC2626" },
    ],
  },
  {
    name: "Startups",
    slug: "startups",
    tagline: "New companies worth knowing",
    description: "A directory of startups, from first launch to growth stage.",
    icon: "Rocket",
    color: "#EF4444",
    itemSingular: "Startup",
    itemPlural: "Startups",
    showPricing: false,
    schemaType: "Organization",
    fields: [
      { key: "stage", label: "Stage", type: "select", options: ["Pre-seed", "Seed", "Series A", "Series B+", "Bootstrapped"] },
      { key: "founded", label: "Founded", type: "number" },
      { key: "location", label: "Location", type: "text" },
    ],
    categories: [
      { name: "AI", slug: "ai", description: "AI-native companies", icon: "Sparkles", color: "#8B5CF6" },
      { name: "SaaS", slug: "saas", description: "Software as a service", icon: "Layers", color: "#3B82F6" },
      { name: "Developer Tools", slug: "developer-tools", description: "Built for engineers", icon: "Code", color: "#6366F1" },
      { name: "Fintech", slug: "fintech", description: "Money, payments and banking", icon: "DollarSign", color: "#22C55E" },
      { name: "Health", slug: "health", description: "Healthcare and wellbeing", icon: "Shield", color: "#EF4444" },
    ],
  },
];

async function seedDirectories() {
  for (const dir of directories) {
    const index = directories.indexOf(dir);
    const { categories, fields, ...data } = dir;
    const directory = await prisma.directory.upsert({
      where: { slug: dir.slug },
      update: {},
      create: {
        ...data,
        fields: fields as unknown as Prisma.InputJsonValue,
        sortOrder: index,
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });
    for (const category of categories) {
      const order = categories.indexOf(category);
      await prisma.category.upsert({
        where: { directoryId_slug: { directoryId: directory.id, slug: category.slug } },
        update: {},
        create: { ...category, directoryId: directory.id, sortOrder: order },
      });
    }
  }
}

async function seedSamples() {
  const directory = await prisma.directory.findUniqueOrThrow({
    where: { slug: "ai-tools" },
    include: { categories: true },
  });
  const categoryId = new Map(directory.categories.map((c) => [c.slug, c.id]));
  const day = 24 * 60 * 60 * 1000;

  for (const tool of tools) {
    const index = tools.indexOf(tool);
    const categoryIds = [tool.category, ...(tool.categories ?? [])]
      .map((c) => categoryId.get(c.slug))
      .filter((id): id is string => Boolean(id));

    await prisma.listing.upsert({
      where: { directoryId_slug: { directoryId: directory.id, slug: tool.slug } },
      update: {},
      create: {
        directoryId: directory.id,
        name: tool.name,
        slug: tool.slug,
        description: tool.description,
        longDescription: tool.longDescription,
        logo: tool.logo,
        screenshots: tool.screenshots ?? [],
        websiteUrl: tool.websiteUrl,
        primaryCategoryId: categoryId.get(tool.category.slug),
        categories: { connect: Array.from(new Set(categoryIds)).map((id) => ({ id })) },
        tags: tool.tags.map((tag) => tag.toLowerCase()),
        pricing: tool.pricing.toUpperCase() as Pricing,
        pricingDetails: tool.pricingDetails as Prisma.InputJsonValue | undefined,
        features: tool.features,
        faq: tool.faq as Prisma.InputJsonValue | undefined,
        isFeatured: tool.isFeatured,
        isTrending: tool.isTrending,
        status: "PUBLISHED",
        // Spread publish dates over the last couple of months so "new" and
        // "newest" have something to distinguish. Ratings and bookmark counts
        // start at zero: they are only ever produced by real users.
        publishedAt: new Date(Date.now() - index * 9 * day),
      },
    });
  }

  for (const collection of collections) {
    const listings = await prisma.listing.findMany({
      where: { directoryId: directory.id, slug: { in: collection.tools.map((t) => t.slug) } },
      select: { id: true },
    });
    await prisma.collection.upsert({
      where: { slug: collection.slug },
      update: {},
      create: {
        name: collection.name,
        slug: collection.slug,
        description: collection.description,
        isFeatured: collection.isFeatured,
        isPopular: collection.isPopular,
        listings: { connect: listings },
      },
    });
  }

  for (const post of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: {
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        coverImage: post.coverImage,
        authorName: post.author,
        readTime: post.readTime,
        tags: post.tags,
        status: "PUBLISHED",
        publishedAt: new Date(post.publishedAt),
      },
    });
  }
}

async function main() {
  await seedDirectories();
  if (withSamples) await seedSamples();

  const [directoryCount, categoryCount, listingCount] = await Promise.all([
    prisma.directory.count(),
    prisma.category.count(),
    prisma.listing.count(),
  ]);
  console.log(
    `Seeded: ${directoryCount} directories, ${categoryCount} categories, ${listingCount} listings` +
      (withSamples ? " (including fictional samples)" : "")
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
