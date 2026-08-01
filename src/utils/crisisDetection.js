/**
 * Checks if the provided text contains language indicative of self-harm, suicide, or crisis.
 * @param {string} text - The input text to check.
 * @returns {boolean} - True if crisis language is detected, false otherwise.
 */
export function containsCrisisLanguage(text) {
  if (!text || typeof text !== 'string') return false;

  const keywords = [
    "suicide",
    "kill myself",
    "killmy self",
    "self-harm",
    "self harm",
    "end my life",
    "want to die",
    "wanna die",
    "hurt myself",
    "harm myself",
    "suicidal",
    "cutting myself",
    "ending my life"
  ];

  const normalizedText = text.toLowerCase();

  return keywords.some(keyword => {
    // Create a regular expression to match word boundaries where possible, 
    // or do a direct substring match in case word boundaries are ambiguous.
    const escapedKeyword = keyword.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'i');
    return regex.test(normalizedText) || normalizedText.includes(keyword);
  });
}
