import { FactError } from '../types';

export const highlightErrors = (htmlContent: string, errors: FactError[]): string => {
  if (errors.length === 0) return htmlContent;

  // Create a temporary DOM element to handle text content safely
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlContent;

  // We need to work on plain text to find matches, but preserve HTML structure if possible.
  // For this MVP, we will assume a simpler model where we walk text nodes.
  // A robust rich-text highlighter is complex; we'll use a string replacement strategy 
  // on the text content for the demo, aware that it might reset intricate HTML formatting 
  // within the error phrase itself.
  
  // Actually, to preserve user's cursor and existing HTML, checking against
  // innerText and then trying to map back to HTML is hard.
  // A common approach for these overlays is to wrap the specific text in the HTML.
  
  let newHtml = htmlContent;

  errors.forEach(error => {
    // Escape regex characters in the original text to safely create a RegExp
    const safePattern = error.originalText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    // Create a RegExp to find the text, ensuring we don't double-wrap
    // We try to match text that isn't already inside a class="fact-error"
    // This is a simplified regex approach.
    const regex = new RegExp(`(${safePattern})(?![^<]*>|[^<>]*<\/span>)`, 'gi');

    // We embed the error data into data attributes for the tooltip to pick up
    const replacement = `<span class="fact-error" data-correction="${encodeURIComponent(error.correction)}" data-explanation="${encodeURIComponent(error.explanation)}">$1</span>`;
    
    newHtml = newHtml.replace(regex, replacement);
  });

  return newHtml;
};

// Simple debounce implementation
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}