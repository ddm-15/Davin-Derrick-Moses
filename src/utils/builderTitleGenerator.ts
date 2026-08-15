interface TitlePool {
  keywords: string[];
  titles: string[];
}

const POOLS: TitlePool[] = [
  {
    keywords: ["frontend", "front-end", "front end", "react", "ui", "ux", "css", "design"],
    titles: [
      "Pixel Architect",
      "Interface Alchemist",
      "CSS Whisperer",
      "Component Conjurer",
      "Layout Sorcerer",
      "Vibe Engineer",
    ],
  },
  {
    keywords: ["backend", "back-end", "back end", "api", "server", "database", "sql"],
    titles: [
      "API Alchemist",
      "Endpoint Enforcer",
      "Query Whisperer",
      "Systems Tinkerer",
      "Server Shepherd",
      "Schema Sculptor",
    ],
  },
  {
    keywords: ["full stack", "fullstack", "full-stack", "generalist"],
    titles: [
      "Full-Stack Nomad",
      "Code Cartographer",
      "Stack Slinger",
      "Ship-It Generalist",
      "End-to-End Enthusiast",
    ],
  },
  {
    keywords: ["ai", "ml", "machine learning", "llm", "data scien", "deep learning", "nlp", "gpt"],
    titles: [
      "Neural Net Whisperer",
      "Prompt Alchemist",
      "Model Tamer",
      "Gradient Descender",
      "Inference Engineer",
      "Token Wrangler",
    ],
  },
  {
    keywords: ["devops", "infra", "cloud", "kubernetes", "docker", "sre", "platform"],
    titles: [
      "Cloud Commander",
      "Uptime Guardian",
      "Container Captain",
      "Pipeline Plumber",
      "Infra Whisperer",
    ],
  },
  {
    keywords: ["mobile", "ios", "android", "flutter", "swift", "kotlin"],
    titles: ["Pocket Engineer", "Gesture Guru", "App Store Astronaut", "Native Ninja"],
  },
  {
    keywords: ["security", "hacker", "pentest", "cyber", "red team", "blockchain", "web3", "crypto"],
    titles: ["Bug Hunter", "Exploit Explorer", "Chain Whisperer", "Vuln Vigilante", "Zero-Day Zealot"],
  },
  {
    keywords: ["product", "founder", "pm", "growth"],
    titles: ["Product Hacker", "Roadmap Rebel", "Growth Tinkerer", "Feature Forecaster"],
  },
  {
    keywords: ["wifi", "network", "iot", "hardware", "embedded"],
    titles: ["VP of WiFi Diplomacy", "Signal Whisperer", "Packet Wrangler", "Board Bender"],
  },
  {
    keywords: ["terminal", "cli", "linux", "systems"],
    titles: ["Terminal Wizard", "Shell Sorcerer", "Kernel Whisperer"],
  },
];

const FALLBACK_TITLES = [
  "VP of WiFi Diplomacy",
  "API Alchemist",
  "Pixel Architect",
  "Terminal Wizard",
  "Full-Stack Nomad",
  "Bug Hunter",
  "Cloud Commander",
  "Code Cartographer",
  "Product Hacker",
  "Systems Tinkerer",
  "Chaos Coordinator",
  "Idea Shipper",
];

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

export function generateBuilderTitle(role: string, salt = 0): string {
  const normalized = role.trim().toLowerCase();
  const seed = hashString(normalized + "::" + salt);

  if (normalized) {
    const matches = POOLS.filter((pool) => pool.keywords.some((kw) => normalized.includes(kw)));
    if (matches.length > 0) {
      const combined = matches.flatMap((m) => m.titles);
      return pick(combined, seed);
    }
  }

  return pick(FALLBACK_TITLES, seed || Date.now());
}
