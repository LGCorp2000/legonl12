function levenshteinDistance(str1: string, str2: string): number {
  const len1 = str1.length;
  const len2 = str2.length;
  const matrix: number[][] = [];

  for (let i = 0; i <= len1; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= len2; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[len1][len2];
}

function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();

  if (s1 === s2) return 1.0;
  if (s1.includes(s2) || s2.includes(s1)) return 0.9;

  const maxLen = Math.max(s1.length, s2.length);
  if (maxLen === 0) return 1.0;

  const distance = levenshteinDistance(s1, s2);
  return 1 - (distance / maxLen);
}

const THEME_SYNONYMS: Record<string, string[]> = {
  'star wars': ['starwars', 'sw', 'wars', 'jedi', 'sith'],
  'harry potter': ['harrypotter', 'hp', 'potter', 'hogwarts', 'wizard'],
  'architecture': ['arch', 'buildings', 'landmark'],
  'technic': ['tech', 'mechanical', 'engineering'],
  'city': ['town', 'urban'],
  'ninjago': ['ninja', 'ninjas'],
  'minecraft': ['mc', 'mine craft'],
  'friends': ['friendship'],
  'creator': ['create'],
};

export function expandSearchQuery(query: string): string[] {
  const normalizedQuery = query.toLowerCase().trim();
  const queries = [normalizedQuery];

  for (const [theme, synonyms] of Object.entries(THEME_SYNONYMS)) {
    if (synonyms.some(syn => normalizedQuery.includes(syn)) || normalizedQuery.includes(theme)) {
      queries.push(theme);
      queries.push(...synonyms);
    }
  }

  return [...new Set(queries)];
}

function correctTypo(word: string, vocabulary: string[]): string {
  const normalizedWord = word.toLowerCase();

  let bestMatch = word;
  let bestSimilarity = 0.7;

  for (const vocabWord of vocabulary) {
    const similarity = calculateSimilarity(normalizedWord, vocabWord.toLowerCase());
    if (similarity > bestSimilarity) {
      bestSimilarity = similarity;
      bestMatch = vocabWord;
    }
  }

  return bestMatch;
}

function createFuzzySearchPattern(query: string): string {
  const chars = query.split('');
  return chars.map(char => {
    if (/[a-zA-Z]/.test(char)) {
      return `[${char.toLowerCase()}${char.toUpperCase()}]`;
    }
    return char;
  }).join('');
}
