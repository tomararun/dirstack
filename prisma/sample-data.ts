// Fictional sample content for local development only. Seeded by
// prisma/seed.ts unless SEED_SAMPLES=false. Never load this into production.

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  toolCount: number;
  color: string;
};

type PricingTier = { price?: number | string; period?: string; description: string; features: string[] };

type Tool = {
  id: string;
  name: string;
  slug: string;
  description: string;
  longDescription?: string;
  logo: string;
  screenshots?: string[];
  websiteUrl: string;
  category: Category;
  categories?: Category[];
  tags: string[];
  pricing: "free" | "freemium" | "paid";
  pricingDetails?: { free?: PricingTier; starter?: PricingTier; pro?: PricingTier; enterprise?: PricingTier };
  rating: number;
  reviewCount: number;
  features: string[];
  isFeatured: boolean;
  isTrending: boolean;
  isNew: boolean;
  bookmarks: number;
  createdAt: string;
  updatedAt: string;
  faq?: { question: string; answer: string }[];
};

type Collection = {
  id: string;
  name: string;
  slug: string;
  description: string;
  tools: Tool[];
  isFeatured: boolean;
  isPopular: boolean;
  createdAt: string;
};

type Review = {
  id: string;
  toolId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  content: string;
  createdAt: string;
  helpful: number;
};

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  publishedAt: string;
  readTime: number;
  tags: string[];
};

export const categories: Category[] = [
  {
    id: "1",
    name: "AI Writing",
    slug: "ai-writing",
    description: "AI-powered writing assistants and content generators",
    icon: "PenTool",
    toolCount: 42,
    color: "#8B5CF6",
  },
  {
    id: "2",
    name: "Image Generation",
    slug: "image-generation",
    description: "Create stunning visuals with AI image generators",
    icon: "Image",
    toolCount: 38,
    color: "#EC4899",
  },
  {
    id: "3",
    name: "Video Editing",
    slug: "video-editing",
    description: "Professional video editing and creation tools",
    icon: "Video",
    toolCount: 27,
    color: "#F59E0B",
  },
  {
    id: "4",
    name: "SEO Tools",
    slug: "seo-tools",
    description: "Optimize your search engine rankings",
    icon: "Search",
    toolCount: 31,
    color: "#10B981",
  },
  {
    id: "5",
    name: "Productivity",
    slug: "productivity",
    description: "Boost your workflow efficiency",
    icon: "Zap",
    toolCount: 56,
    color: "#3B82F6",
  },
  {
    id: "6",
    name: "Code Assistants",
    slug: "code-assistants",
    description: "AI-powered coding and development tools",
    icon: "Code",
    toolCount: 24,
    color: "#6366F1",
  },
  {
    id: "7",
    name: "Design Tools",
    slug: "design-tools",
    description: "Create beautiful designs effortlessly",
    icon: "Palette",
    toolCount: 33,
    color: "#EF4444",
  },
  {
    id: "8",
    name: "Analytics",
    slug: "analytics",
    description: "Data analytics and business intelligence",
    icon: "BarChart3",
    toolCount: 19,
    color: "#14B8A6",
  },
  {
    id: "9",
    name: "Customer Support",
    slug: "customer-support",
    description: "AI chatbots and support automation",
    icon: "MessageSquare",
    toolCount: 22,
    color: "#F97316",
  },
  {
    id: "10",
    name: "Marketing",
    slug: "marketing",
    description: "Marketing automation and campaign tools",
    icon: "Megaphone",
    toolCount: 29,
    color: "#8B5CF6",
  },
  {
    id: "11",
    name: "Finance",
    slug: "finance",
    description: "Financial planning and management tools",
    icon: "DollarSign",
    toolCount: 15,
    color: "#22C55E",
  },
  {
    id: "12",
    name: "Security",
    slug: "security",
    description: "Cybersecurity and privacy protection",
    icon: "Shield",
    toolCount: 18,
    color: "#DC2626",
  },
];

export const tools: Tool[] = [
  {
    id: "1",
    name: "NovaWrite",
    slug: "novawrite",
    description: "AI writing assistant that crafts compelling content in seconds with advanced natural language processing.",
    longDescription: "NovaWrite is an advanced AI writing assistant powered by cutting-edge language models. It helps content creators, marketers, and businesses produce high-quality written content at scale. With features like tone adjustment, plagiarism detection, and SEO optimization, NovaWrite streamlines your entire content workflow.",
    logo: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=128&h=128&fit=crop",
    screenshots: [
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=500&fit=crop",
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=500&fit=crop",
    ],
    websiteUrl: "https://example.com/novawrite",
    category: categories[0],
    categories: [categories[0], categories[4]],
    tags: ["writing", "content", "AI", "marketing"],
    pricing: "freemium",
    pricingDetails: {
      free: {
        description: "Basic writing assistance",
        features: ["5,000 words/month", "Basic templates", "Email support"],
      },
      starter: {
        price: 19,
        period: "month",
        description: "For individual creators",
        features: ["50,000 words/month", "Advanced templates", "Priority support", "SEO optimization"],
      },
      pro: {
        price: 49,
        period: "month",
        description: "For professional teams",
        features: ["Unlimited words", "Custom templates", "API access", "Team collaboration", "Analytics"],
      },
    },
    rating: 4.8,
    reviewCount: 342,
    features: [
      "AI-powered content generation",
      "Tone and style customization",
      "SEO optimization suggestions",
      "Plagiarism checker",
      "Multi-language support",
      "Team collaboration",
      "API integration",
      "Real-time editing",
    ],
    isFeatured: true,
    isTrending: true,
    isNew: false,
    bookmarks: 1240,
    createdAt: "2024-01-15T00:00:00Z",
    updatedAt: "2024-06-20T00:00:00Z",
    faq: [
      { question: "How does NovaWrite generate content?", answer: "NovaWrite uses advanced transformer models trained on billions of text samples to generate human-like content based on your prompts." },
      { question: "Is the content unique?", answer: "Yes, all content generated is original. We also include a built-in plagiarism checker to ensure uniqueness." },
      { question: "Can I use it for commercial purposes?", answer: "Absolutely. All paid plans include commercial usage rights for generated content." },
    ],
  },
  {
    id: "2",
    name: "PixelForge",
    slug: "pixelforge",
    description: "Generate stunning AI art and images with simple text prompts. Perfect for designers and marketers.",
    longDescription: "PixelForge transforms your text descriptions into breathtaking visuals. From photorealistic images to abstract art, our AI model understands context and delivers professional-quality results in seconds.",
    logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=128&h=128&fit=crop",
    screenshots: [
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&h=500&fit=crop",
    ],
    websiteUrl: "https://example.com/pixelforge",
    category: categories[1],
    categories: [categories[1], categories[6]],
    tags: ["image", "art", "AI", "design"],
    pricing: "freemium",
    pricingDetails: {
      free: {
        description: "Basic image generation",
        features: ["10 images/month", "Standard resolution", "Community support"],
      },
      starter: {
        price: 15,
        period: "month",
        description: "For casual creators",
        features: ["100 images/month", "HD resolution", "Priority support"],
      },
      pro: {
        price: 39,
        period: "month",
        description: "For professionals",
        features: ["Unlimited images", "4K resolution", "API access", "Commercial license"],
      },
    },
    rating: 4.7,
    reviewCount: 289,
    features: [
      "Text-to-image generation",
      "Style transfer",
      "Image upscaling",
      "Batch processing",
      "Custom model training",
      "API access",
      "Commercial license",
    ],
    isFeatured: true,
    isTrending: true,
    isNew: false,
    bookmarks: 980,
    createdAt: "2024-02-01T00:00:00Z",
    updatedAt: "2024-06-18T00:00:00Z",
  },
  {
    id: "3",
    name: "ClipStudio AI",
    slug: "clipstudio-ai",
    description: "AI-powered video editing platform that automates cuts, transitions, and color grading.",
    longDescription: "ClipStudio AI revolutionizes video editing with intelligent automation. From auto-cutting silences to AI-generated transitions, it handles the tedious work so you can focus on storytelling.",
    logo: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=128&h=128&fit=crop",
    websiteUrl: "https://example.com/clipstudio",
    category: categories[2],
    categories: [categories[2], categories[6]],
    tags: ["video", "editing", "AI", "content"],
    pricing: "paid",
    pricingDetails: {
      starter: {
        price: 29,
        period: "month",
        description: "For creators",
        features: ["1080p export", "Basic AI features", "5 projects"],
      },
      pro: {
        price: 79,
        period: "month",
        description: "For professionals",
        features: ["4K export", "All AI features", "Unlimited projects", "Team collaboration"],
      },
    },
    rating: 4.6,
    reviewCount: 156,
    features: [
      "Auto-cut silence removal",
      "AI color grading",
      "Smart transitions",
      "Voice enhancement",
      "Multi-track editing",
      "Cloud rendering",
    ],
    isFeatured: false,
    isTrending: true,
    isNew: true,
    bookmarks: 420,
    createdAt: "2024-06-01T00:00:00Z",
    updatedAt: "2024-06-20T00:00:00Z",
  },
  {
    id: "4",
    name: "RankMaster",
    slug: "rankmaster",
    description: "Comprehensive SEO suite with AI-driven keyword research, backlink analysis, and rank tracking.",
    longDescription: "RankMaster is the all-in-one SEO platform trusted by 50,000+ marketers. Get actionable insights with AI-powered keyword suggestions, competitor analysis, and automated reporting.",
    logo: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=128&h=128&fit=crop",
    websiteUrl: "https://example.com/rankmaster",
    category: categories[3],
    categories: [categories[3], categories[9]],
    tags: ["SEO", "marketing", "analytics", "keywords"],
    pricing: "freemium",
    pricingDetails: {
      free: {
        description: "Basic SEO tools",
        features: ["5 keywords tracked", "Basic audits", "Weekly reports"],
      },
      starter: {
        price: 49,
        period: "month",
        description: "For small businesses",
        features: ["500 keywords", "Full audits", "Daily reports", "Competitor tracking"],
      },
      pro: {
        price: 129,
        period: "month",
        description: "For agencies",
        features: ["Unlimited keywords", "White-label reports", "API access", "Team seats"],
      },
    },
    rating: 4.9,
    reviewCount: 512,
    features: [
      "AI keyword research",
      "Backlink analysis",
      "Rank tracking",
      "Site audits",
      "Competitor analysis",
      "Content optimization",
      "White-label reports",
    ],
    isFeatured: true,
    isTrending: false,
    isNew: false,
    bookmarks: 2100,
    createdAt: "2023-08-10T00:00:00Z",
    updatedAt: "2024-06-15T00:00:00Z",
  },
  {
    id: "5",
    name: "TaskFlow",
    slug: "taskflow",
    description: "AI-powered project management that predicts deadlines and optimizes team workflows automatically.",
    longDescription: "TaskFlow uses machine learning to predict project timelines, identify bottlenecks, and suggest optimal resource allocation. It's project management reimagined with AI at its core.",
    logo: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=128&h=128&fit=crop",
    websiteUrl: "https://example.com/taskflow",
    category: categories[4],
    categories: [categories[4], categories[9]],
    tags: ["productivity", "project", "management", "AI"],
    pricing: "free",
    pricingDetails: {
      free: {
        description: "Everything you need",
        features: ["Unlimited projects", "Unlimited users", "Basic AI features", "Community support"],
      },
    },
    rating: 4.5,
    reviewCount: 198,
    features: [
      "AI deadline prediction",
      "Smart task assignment",
      "Workflow automation",
      "Time tracking",
      "Team analytics",
      "Integrations",
    ],
    isFeatured: false,
    isTrending: false,
    isNew: true,
    bookmarks: 350,
    createdAt: "2024-05-15T00:00:00Z",
    updatedAt: "2024-06-20T00:00:00Z",
  },
  {
    id: "6",
    name: "CodePilot",
    slug: "codepilot",
    description: "AI pair programmer that writes, reviews, and optimizes code across 40+ languages.",
    longDescription: "CodePilot is your AI pair programmer that understands context, suggests completions, generates tests, and reviews code quality. It supports 40+ programming languages and integrates with all major IDEs.",
    logo: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=128&h=128&fit=crop",
    websiteUrl: "https://example.com/codepilot",
    category: categories[5],
    categories: [categories[5], categories[4]],
    tags: ["coding", "development", "AI", "IDE"],
    pricing: "freemium",
    pricingDetails: {
      free: {
        description: "Basic coding assistance",
        features: ["Basic completions", "2 languages", "Community support"],
      },
      pro: {
        price: 19,
        period: "month",
        description: "For developers",
        features: ["All languages", "Advanced completions", "Code review", "Test generation"],
      },
    },
    rating: 4.8,
    reviewCount: 423,
    features: [
      "Intelligent code completion",
      "Code review suggestions",
      "Test generation",
      "Bug detection",
      "Documentation generation",
      "40+ language support",
    ],
    isFeatured: true,
    isTrending: true,
    isNew: false,
    bookmarks: 1850,
    createdAt: "2024-01-20T00:00:00Z",
    updatedAt: "2024-06-19T00:00:00Z",
  },
  {
    id: "7",
    name: "DesignCraft",
    slug: "designcraft",
    description: "AI design tool that generates UI components, icons, and full layouts from text descriptions.",
    longDescription: "DesignCraft empowers designers and non-designers alike to create professional UI components, icons, and complete layouts using simple text prompts. Export to Figma, Sketch, and code.",
    logo: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=128&h=128&fit=crop",
    websiteUrl: "https://example.com/designcraft",
    category: categories[6],
    categories: [categories[6], categories[1]],
    tags: ["design", "UI", "AI", "components"],
    pricing: "freemium",
    pricingDetails: {
      free: {
        description: "Basic design tools",
        features: ["10 components/month", "Standard export", "Community support"],
      },
      pro: {
        price: 25,
        period: "month",
        description: "For designers",
        features: ["Unlimited components", "All exports", "API access", "Custom styles"],
      },
    },
    rating: 4.4,
    reviewCount: 167,
    features: [
      "Text-to-UI generation",
      "Icon generation",
      "Layout suggestions",
      "Figma export",
      "Code export",
      "Design system sync",
    ],
    isFeatured: false,
    isTrending: false,
    isNew: true,
    bookmarks: 280,
    createdAt: "2024-04-20T00:00:00Z",
    updatedAt: "2024-06-20T00:00:00Z",
  },
  {
    id: "8",
    name: "DataSense",
    slug: "datasense",
    description: "AI analytics platform that turns complex data into actionable insights with natural language queries.",
    longDescription: "DataSense makes data analysis accessible to everyone. Ask questions in plain English and get beautiful visualizations, trend analysis, and predictive insights instantly.",
    logo: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=128&h=128&fit=crop",
    websiteUrl: "https://example.com/datasense",
    category: categories[7],
    categories: [categories[7], categories[4]],
    tags: ["analytics", "data", "AI", "business"],
    pricing: "paid",
    pricingDetails: {
      starter: {
        price: 99,
        period: "month",
        description: "For small teams",
        features: ["5 data sources", "Basic AI", "Standard dashboards"],
      },
      pro: {
        price: 299,
        period: "month",
        description: "For enterprises",
        features: ["Unlimited sources", "Advanced AI", "Custom dashboards", "API access"],
      },
    },
    rating: 4.6,
    reviewCount: 134,
    features: [
      "Natural language queries",
      "Auto-visualization",
      "Predictive analytics",
      "Data connectors",
      "Collaborative dashboards",
      "Scheduled reports",
    ],
    isFeatured: false,
    isTrending: true,
    isNew: false,
    bookmarks: 560,
    createdAt: "2024-03-01T00:00:00Z",
    updatedAt: "2024-06-18T00:00:00Z",
  },
];

export const collections: Collection[] = [
  {
    id: "1",
    name: "Best Free AI Tools",
    slug: "best-free-ai-tools",
    description: "Top-rated AI tools that won't cost you a dime",
    tools: tools.filter((t) => t.pricing === "free"),
    isFeatured: true,
    isPopular: true,
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "2",
    name: "Content Creation Suite",
    slug: "content-creation-suite",
    description: "Everything you need to create amazing content",
    tools: tools.filter((t) => t.tags.includes("content") || t.tags.includes("writing") || t.tags.includes("image")),
    isFeatured: true,
    isPopular: true,
    createdAt: "2024-02-01T00:00:00Z",
  },
  {
    id: "3",
    name: "Developer Essentials",
    slug: "developer-essentials",
    description: "Must-have tools for modern developers",
    tools: tools.filter((t) => t.tags.includes("coding") || t.tags.includes("development")),
    isFeatured: false,
    isPopular: true,
    createdAt: "2024-03-01T00:00:00Z",
  },
  {
    id: "4",
    name: "Marketing Powerhouse",
    slug: "marketing-powerhouse",
    description: "Tools to supercharge your marketing efforts",
    tools: tools.filter((t) => t.tags.includes("marketing") || t.tags.includes("SEO")),
    isFeatured: true,
    isPopular: false,
    createdAt: "2024-04-01T00:00:00Z",
  },
];

export const reviews: Review[] = [
  {
    id: "1",
    toolId: "1",
    userId: "u1",
    userName: "Sarah Chen",
    rating: 5,
    title: "Game changer for content creation",
    content: "NovaWrite has completely transformed how I create content. The AI understands context incredibly well and the SEO suggestions are spot-on. Highly recommend for any content marketer.",
    createdAt: "2024-06-15T00:00:00Z",
    helpful: 24,
  },
  {
    id: "2",
    toolId: "1",
    userId: "u2",
    userName: "Marcus Johnson",
    rating: 4,
    title: "Great tool with minor limitations",
    content: "Overall excellent writing assistant. The free tier is generous, but I'd love to see more advanced templates in the starter plan. The quality of generated content is impressive.",
    createdAt: "2024-06-10T00:00:00Z",
    helpful: 18,
  },
  {
    id: "3",
    toolId: "2",
    userId: "u3",
    userName: "Emily Rodriguez",
    rating: 5,
    title: "Best image generator I've used",
    content: "PixelForge produces consistently stunning results. The style transfer feature is particularly impressive. Worth every penny of the pro plan.",
    createdAt: "2024-06-12T00:00:00Z",
    helpful: 31,
  },
];

export const blogPosts: BlogPost[] = [
  {
    id: "1",
    title: "The Ultimate Guide to AI Writing Tools in 2024",
    slug: "ultimate-guide-ai-writing-tools-2024",
    excerpt: "Discover the best AI writing assistants and learn how to leverage them for maximum productivity.",
    content: "...",
    coverImage: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=400&fit=crop",
    author: "Alex Morgan",
    publishedAt: "2024-06-18T00:00:00Z",
    readTime: 12,
    tags: ["AI", "writing", "productivity"],
  },
  {
    id: "2",
    title: "How to Choose the Right SEO Tool for Your Business",
    slug: "choose-right-seo-tool-business",
    excerpt: "A comprehensive comparison of top SEO platforms to help you make an informed decision.",
    content: "...",
    coverImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=400&fit=crop",
    author: "Jordan Lee",
    publishedAt: "2024-06-15T00:00:00Z",
    readTime: 8,
    tags: ["SEO", "marketing", "tools"],
  },
  {
    id: "3",
    title: "10 Free AI Tools Every Developer Should Know",
    slug: "10-free-ai-tools-developers",
    excerpt: "Boost your development workflow with these powerful free AI-powered coding tools.",
    content: "...",
    coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=400&fit=crop",
    author: "Taylor Kim",
    publishedAt: "2024-06-12T00:00:00Z",
    readTime: 6,
    tags: ["development", "AI", "free tools"],
  },
];

