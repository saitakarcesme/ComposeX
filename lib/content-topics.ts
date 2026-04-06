import type { TrackedAccount } from "@/lib/tracked-accounts";
import type { ContentTopicId, OnboardingProfile } from "@/types/onboarding";

export const onboardingStorageKey = "composex-onboarding-v3";
export const MIN_ACCOUNT_SELECTION = 10;
export const MAX_ACCOUNT_SELECTION = 50;

export const contentTopicDefinitions: Array<{
  id: ContentTopicId;
  label: string;
  description: string;
}> = [
  {
    id: "ai",
    label: "AI",
    description: "Model launches, AI products, labs, and applied intelligence.",
  },
  {
    id: "tech",
    label: "Tech",
    description: "Product launches, software shifts, platforms, and engineering culture.",
  },
  {
    id: "startups",
    label: "Startups",
    description: "Founders, fundraising, distribution, shipping fast, and company building.",
  },
  {
    id: "business",
    label: "Business",
    description: "Markets, operators, company strategy, and commercial storytelling.",
  },
  {
    id: "finance",
    label: "Finance",
    description: "Macro, markets, investing, and money-centered commentary.",
  },
  {
    id: "politics",
    label: "Politics",
    description: "Government, elections, policy moves, and public affairs.",
  },
  {
    id: "sports",
    label: "Sports",
    description: "Leagues, live reactions, reporting, analysis, and sports culture.",
  },
  {
    id: "gaming",
    label: "Gaming",
    description: "Games, studios, hardware, launches, and the wider game industry.",
  },
  {
    id: "crypto",
    label: "Crypto",
    description: "On-chain products, Bitcoin, Ethereum, tokens, and crypto market narratives.",
  },
  {
    id: "design",
    label: "Design",
    description: "Visual systems, product design, creative tools, and interface craft.",
  },
  {
    id: "marketing",
    label: "Marketing",
    description: "Brand moves, growth loops, campaigns, and audience building.",
  },
  {
    id: "entertainment",
    label: "Entertainment",
    description: "Film, music, streaming, celebrity, fandom, and media culture.",
  },
  {
    id: "science",
    label: "Science",
    description: "Research breakthroughs, space, climate, physics, and discovery-driven content.",
  },
  {
    id: "health",
    label: "Health",
    description: "Medicine, public health, wellness, and healthcare trends.",
  },
  {
    id: "education",
    label: "Education",
    description: "Learning, teaching, online education, and knowledge-driven communities.",
  },
];

const topicLabelMap = new Map(
  contentTopicDefinitions.map((topic) => [topic.id, topic.label]),
);

export function getTopicLabel(topicId: ContentTopicId) {
  return topicLabelMap.get(topicId) ?? topicId;
}

export function getSuggestedAccounts(
  accounts: TrackedAccount[],
  selectedTopics: ContentTopicId[],
) {
  const topicSet = new Set(selectedTopics);

  return accounts
    .map((account, index) => {
      const accountTopics = Array.isArray(account.topics) ? account.topics : [];
      const matchTopics = accountTopics.filter((topic) => topicSet.has(topic));

      return {
        account,
        matchTopics,
        score: matchTopics.length,
        index,
      };
    })
    .sort(
      (left, right) =>
        right.score - left.score ||
        left.index - right.index ||
        left.account.accountName.localeCompare(right.account.accountName),
    );
}

export function buildStarterSelection(
  accounts: TrackedAccount[],
  selectedTopics: ContentTopicId[],
  currentHandles: string[] = [],
) {
  const validHandles = new Set(accounts.map((account) => account.handle));
  const nextHandles = currentHandles.filter(
    (handle, index) =>
      validHandles.has(handle) && currentHandles.indexOf(handle) === index,
  );
  const orderedSuggestions = getSuggestedAccounts(accounts, selectedTopics).map(
    (item) => item.account,
  );
  const targetCount = Math.max(MIN_ACCOUNT_SELECTION, Math.min(14, accounts.length));

  if (selectedTopics.length) {
    const roundRobinQueues = selectedTopics.map((topicId) =>
      orderedSuggestions
        .filter((account) => account.topics.includes(topicId))
        .map((account) => account.handle),
    );

    while (nextHandles.length < targetCount) {
      let addedInRound = false;

      for (const queue of roundRobinQueues) {
        const nextHandle = queue.find((handle) => !nextHandles.includes(handle));

        if (!nextHandle) {
          continue;
        }

        nextHandles.push(nextHandle);
        addedInRound = true;

        if (nextHandles.length >= targetCount) {
          break;
        }
      }

      if (!addedInRound) {
        break;
      }
    }
  }

  for (const account of orderedSuggestions) {
    const handle = account.handle;

    if (nextHandles.length >= Math.max(targetCount, currentHandles.length)) {
      break;
    }

    if (!nextHandles.includes(handle)) {
      nextHandles.push(handle);
    }
  }

  for (const account of accounts) {
    if (nextHandles.length >= MIN_ACCOUNT_SELECTION) {
      break;
    }

    if (!nextHandles.includes(account.handle)) {
      nextHandles.push(account.handle);
    }
  }

  return nextHandles.slice(0, MAX_ACCOUNT_SELECTION);
}

export function resolveAccountsFromHandles(
  accounts: TrackedAccount[],
  handles: string[],
) {
  const accountMap = new Map(accounts.map((account) => [account.handle, account]));

  return handles
    .map((handle) => accountMap.get(handle))
    .filter((account): account is TrackedAccount => Boolean(account));
}

export function isValidOnboardingProfile(
  profile: Partial<OnboardingProfile> | null | undefined,
  accounts: TrackedAccount[],
) {
  if (
    !profile ||
    !Array.isArray(profile.selectedTopics) ||
    !Array.isArray(profile.selectedHandles)
  ) {
    return false;
  }

  if (
    profile.selectedTopics.length < 1 ||
    profile.selectedHandles.length < MIN_ACCOUNT_SELECTION ||
    profile.selectedHandles.length > MAX_ACCOUNT_SELECTION
  ) {
    return false;
  }

  const validTopicIds = new Set(contentTopicDefinitions.map((topic) => topic.id));
  const validHandles = new Set(accounts.map((account) => account.handle));

  return (
    profile.selectedTopics.every((topic) => validTopicIds.has(topic)) &&
    profile.selectedHandles.every((handle) => validHandles.has(handle))
  );
}
