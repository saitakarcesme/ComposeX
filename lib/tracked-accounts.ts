import type { ContentTopicId } from "@/types/onboarding";

export interface TrackedAccount {
  accountName: string;
  handle: string;
  topics: ContentTopicId[];
}

export const trackedAccounts: TrackedAccount[] = [
  {
    accountName: "OpenAI",
    handle: "@OpenAI",
    topics: ["ai", "tech", "business"],
  },
  {
    accountName: "OpenAI Developers",
    handle: "@OpenAIDevs",
    topics: ["ai", "tech", "education"],
  },
  {
    accountName: "Anthropic",
    handle: "@AnthropicAI",
    topics: ["ai", "tech", "business"],
  },
  {
    accountName: "Google DeepMind",
    handle: "@GoogleDeepMind",
    topics: ["ai", "science", "tech"],
  },
  {
    accountName: "Hugging Face",
    handle: "@huggingface",
    topics: ["ai", "tech", "education"],
  },
  {
    accountName: "Mistral AI",
    handle: "@MistralAI",
    topics: ["ai", "tech", "startups"],
  },
  {
    accountName: "Sam Altman",
    handle: "@sama",
    topics: ["ai", "startups", "business"],
  },
  {
    accountName: "Demis Hassabis",
    handle: "@demishassabis",
    topics: ["ai", "science", "business"],
  },
  {
    accountName: "Vercel",
    handle: "@vercel",
    topics: ["tech", "startups", "design"],
  },
  {
    accountName: "GitHub",
    handle: "@github",
    topics: ["tech", "education", "design"],
  },
  {
    accountName: "Microsoft",
    handle: "@Microsoft",
    topics: ["tech", "business", "ai"],
  },
  {
    accountName: "Google",
    handle: "@Google",
    topics: ["tech", "business", "education"],
  },
  {
    accountName: "TechCrunch",
    handle: "@TechCrunch",
    topics: ["tech", "startups", "business"],
  },
  {
    accountName: "The Verge",
    handle: "@verge",
    topics: ["tech", "gaming", "entertainment"],
  },
  {
    accountName: "WIRED",
    handle: "@WIRED",
    topics: ["tech", "science", "business"],
  },
  {
    accountName: "Guillermo Rauch",
    handle: "@rauchg",
    topics: ["tech", "startups", "design"],
  },
  {
    accountName: "Lee Robinson",
    handle: "@leerob",
    topics: ["tech", "education", "design"],
  },
  {
    accountName: "Y Combinator",
    handle: "@ycombinator",
    topics: ["startups", "business", "tech"],
  },
  {
    accountName: "Andreessen Horowitz",
    handle: "@a16z",
    topics: ["startups", "business", "crypto"],
  },
  {
    accountName: "Paul Graham",
    handle: "@paulg",
    topics: ["startups", "business", "tech"],
  },
  {
    accountName: "Garry Tan",
    handle: "@garrytan",
    topics: ["startups", "business", "tech"],
  },
  {
    accountName: "Product Hunt",
    handle: "@ProductHunt",
    topics: ["startups", "tech", "design"],
  },
  {
    accountName: "Techstars",
    handle: "@Techstars",
    topics: ["startups", "business"],
  },
  {
    accountName: "SaaStr",
    handle: "@saastr",
    topics: ["startups", "business", "marketing"],
  },
  {
    accountName: "Sequoia Capital",
    handle: "@sequoia",
    topics: ["startups", "business"],
  },
  {
    accountName: "Accel",
    handle: "@Accel",
    topics: ["startups", "business"],
  },
  {
    accountName: "Bloomberg",
    handle: "@Bloomberg",
    topics: ["business", "finance", "politics"],
  },
  {
    accountName: "CNBC",
    handle: "@CNBC",
    topics: ["business", "finance", "politics"],
  },
  {
    accountName: "Financial Times",
    handle: "@FT",
    topics: ["business", "finance", "politics"],
  },
  {
    accountName: "Forbes",
    handle: "@Forbes",
    topics: ["business", "finance", "marketing"],
  },
  {
    accountName: "Fortune",
    handle: "@FortuneMagazine",
    topics: ["business", "startups", "marketing"],
  },
  {
    accountName: "The Economist",
    handle: "@TheEconomist",
    topics: ["business", "finance", "politics", "science"],
  },
  {
    accountName: "Morning Brew",
    handle: "@MorningBrew",
    topics: ["business", "marketing", "finance"],
  },
  {
    accountName: "Ray Dalio",
    handle: "@RayDalio",
    topics: ["finance", "business"],
  },
  {
    accountName: "The Kobeissi Letter",
    handle: "@KobeissiLetter",
    topics: ["finance", "crypto", "business"],
  },
  {
    accountName: "Reuters Politics",
    handle: "@ReutersPolitics",
    topics: ["politics", "business"],
  },
  {
    accountName: "POLITICO",
    handle: "@politico",
    topics: ["politics", "business"],
  },
  {
    accountName: "Axios",
    handle: "@axios",
    topics: ["politics", "business", "tech"],
  },
  {
    accountName: "The Hill",
    handle: "@thehill",
    topics: ["politics"],
  },
  {
    accountName: "AP Politics",
    handle: "@AP_Politics",
    topics: ["politics"],
  },
  {
    accountName: "BBC Politics",
    handle: "@BBCPolitics",
    topics: ["politics"],
  },
  {
    accountName: "Nate Silver",
    handle: "@NateSilver538",
    topics: ["politics", "science"],
  },
  {
    accountName: "POTUS",
    handle: "@POTUS",
    topics: ["politics"],
  },
  {
    accountName: "ESPN",
    handle: "@espn",
    topics: ["sports", "entertainment"],
  },
  {
    accountName: "Bleacher Report",
    handle: "@BleacherReport",
    topics: ["sports", "entertainment"],
  },
  {
    accountName: "NBA",
    handle: "@NBA",
    topics: ["sports", "entertainment"],
  },
  {
    accountName: "NFL",
    handle: "@NFL",
    topics: ["sports", "entertainment"],
  },
  {
    accountName: "MLB",
    handle: "@MLB",
    topics: ["sports"],
  },
  {
    accountName: "Fabrizio Romano",
    handle: "@FabrizioRomano",
    topics: ["sports"],
  },
  {
    accountName: "theScore",
    handle: "@theScore",
    topics: ["sports"],
  },
  {
    accountName: "Sky Sports News",
    handle: "@SkySportsNews",
    topics: ["sports"],
  },
  {
    accountName: "IGN",
    handle: "@IGN",
    topics: ["gaming", "entertainment", "tech"],
  },
  {
    accountName: "Nintendo of America",
    handle: "@NintendoAmerica",
    topics: ["gaming", "entertainment"],
  },
  {
    accountName: "PlayStation",
    handle: "@PlayStation",
    topics: ["gaming", "tech"],
  },
  {
    accountName: "Xbox",
    handle: "@Xbox",
    topics: ["gaming", "tech"],
  },
  {
    accountName: "Steam",
    handle: "@Steam",
    topics: ["gaming", "tech"],
  },
  {
    accountName: "Rockstar Games",
    handle: "@RockstarGames",
    topics: ["gaming", "entertainment"],
  },
  {
    accountName: "Geoff Keighley",
    handle: "@geoffkeighley",
    topics: ["gaming", "entertainment"],
  },
  {
    accountName: "Ubisoft",
    handle: "@Ubisoft",
    topics: ["gaming", "entertainment"],
  },
  {
    accountName: "Coinbase",
    handle: "@coinbase",
    topics: ["crypto", "finance", "tech"],
  },
  {
    accountName: "CoinDesk",
    handle: "@CoinDesk",
    topics: ["crypto", "finance", "business"],
  },
  {
    accountName: "Binance",
    handle: "@binance",
    topics: ["crypto", "finance"],
  },
  {
    accountName: "Vitalik Buterin",
    handle: "@VitalikButerin",
    topics: ["crypto", "tech"],
  },
  {
    accountName: "Michael Saylor",
    handle: "@saylor",
    topics: ["crypto", "finance", "business"],
  },
  {
    accountName: "a16z crypto",
    handle: "@a16zcrypto",
    topics: ["crypto", "finance", "startups"],
  },
  {
    accountName: "Anthony Pompliano",
    handle: "@APompliano",
    topics: ["crypto", "finance", "business"],
  },
  {
    accountName: "Figma",
    handle: "@figma",
    topics: ["design", "tech", "startups"],
  },
  {
    accountName: "Adobe",
    handle: "@Adobe",
    topics: ["design", "tech", "marketing"],
  },
  {
    accountName: "Canva",
    handle: "@canva",
    topics: ["design", "marketing", "tech"],
  },
  {
    accountName: "Dribbble",
    handle: "@dribbble",
    topics: ["design", "marketing"],
  },
  {
    accountName: "Behance",
    handle: "@Behance",
    topics: ["design"],
  },
  {
    accountName: "Framer",
    handle: "@framer",
    topics: ["design", "tech", "marketing"],
  },
  {
    accountName: "Design Better",
    handle: "@designbetterco",
    topics: ["design", "education"],
  },
  {
    accountName: "shadcn",
    handle: "@shadcn",
    topics: ["design", "tech", "education"],
  },
  {
    accountName: "HubSpot",
    handle: "@HubSpot",
    topics: ["marketing", "business", "startups"],
  },
  {
    accountName: "Neil Patel",
    handle: "@neilpatel",
    topics: ["marketing", "business"],
  },
  {
    accountName: "Rand Fishkin",
    handle: "@randfish",
    topics: ["marketing", "startups", "business"],
  },
  {
    accountName: "Semrush",
    handle: "@semrush",
    topics: ["marketing", "business", "tech"],
  },
  {
    accountName: "Adweek",
    handle: "@Adweek",
    topics: ["marketing", "business", "entertainment"],
  },
  {
    accountName: "Buffer",
    handle: "@buffer",
    topics: ["marketing", "startups"],
  },
  {
    accountName: "Mailchimp",
    handle: "@Mailchimp",
    topics: ["marketing", "business", "design"],
  },
  {
    accountName: "Duolingo",
    handle: "@duolingo",
    topics: ["marketing", "education", "entertainment"],
  },
  {
    accountName: "Netflix",
    handle: "@netflix",
    topics: ["entertainment", "marketing"],
  },
  {
    accountName: "Spotify",
    handle: "@Spotify",
    topics: ["entertainment", "marketing"],
  },
  {
    accountName: "Variety",
    handle: "@Variety",
    topics: ["entertainment", "business"],
  },
  {
    accountName: "DiscussingFilm",
    handle: "@DiscussingFilm",
    topics: ["entertainment"],
  },
  {
    accountName: "A24",
    handle: "@A24",
    topics: ["entertainment", "design"],
  },
  {
    accountName: "The Academy",
    handle: "@TheAcademy",
    topics: ["entertainment"],
  },
  {
    accountName: "IMDb",
    handle: "@IMDb",
    topics: ["entertainment"],
  },
  {
    accountName: "Rotten Tomatoes",
    handle: "@RottenTomatoes",
    topics: ["entertainment"],
  },
  {
    accountName: "NASA",
    handle: "@NASA",
    topics: ["science", "education", "tech"],
  },
  {
    accountName: "NASA Webb Telescope",
    handle: "@NASAWebb",
    topics: ["science", "education"],
  },
  {
    accountName: "Nature",
    handle: "@Nature",
    topics: ["science", "health"],
  },
  {
    accountName: "Scientific American",
    handle: "@sciam",
    topics: ["science", "health", "politics"],
  },
  {
    accountName: "New Scientist",
    handle: "@newscientist",
    topics: ["science", "tech"],
  },
  {
    accountName: "Neil deGrasse Tyson",
    handle: "@neiltyson",
    topics: ["science", "education"],
  },
  {
    accountName: "Science Magazine",
    handle: "@ScienceMagazine",
    topics: ["science", "health"],
  },
  {
    accountName: "World Health Organization",
    handle: "@WHO",
    topics: ["health", "science", "politics"],
  },
  {
    accountName: "CDC",
    handle: "@CDCgov",
    topics: ["health", "science"],
  },
  {
    accountName: "NIH",
    handle: "@NIH",
    topics: ["health", "science", "education"],
  },
  {
    accountName: "Mayo Clinic",
    handle: "@MayoClinic",
    topics: ["health"],
  },
  {
    accountName: "Cleveland Clinic",
    handle: "@ClevelandClinic",
    topics: ["health"],
  },
  {
    accountName: "Johns Hopkins",
    handle: "@JohnsHopkins",
    topics: ["health", "education", "science"],
  },
  {
    accountName: "The Lancet",
    handle: "@TheLancet",
    topics: ["health", "science"],
  },
  {
    accountName: "WebMD",
    handle: "@WebMD",
    topics: ["health", "education"],
  },
  {
    accountName: "Khan Academy",
    handle: "@khanacademy",
    topics: ["education", "tech"],
  },
  {
    accountName: "Coursera",
    handle: "@coursera",
    topics: ["education", "tech", "business"],
  },
  {
    accountName: "edX",
    handle: "@edXOnline",
    topics: ["education", "tech"],
  },
  {
    accountName: "MIT",
    handle: "@MIT",
    topics: ["education", "science", "tech"],
  },
  {
    accountName: "Harvard University",
    handle: "@Harvard",
    topics: ["education", "science", "business"],
  },
  {
    accountName: "Stanford University",
    handle: "@Stanford",
    topics: ["education", "science", "startups"],
  },
  {
    accountName: "TED",
    handle: "@TEDTalks",
    topics: ["education", "science", "business"],
  },
];
