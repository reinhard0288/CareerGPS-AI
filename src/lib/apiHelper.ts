/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export async function safeFetchJson(url: string, options?: RequestInit): Promise<any> {
  const response = await fetch(url, options);
  
  const rawText = await response.text();
  const cleanText = rawText.trim();
  
  if (
    cleanText.startsWith("<!doctype") || 
    cleanText.startsWith("<html") || 
    cleanText.startsWith("<!DOCTYPE") || 
    cleanText.startsWith("<HTML") ||
    cleanText.includes("<title>Cookie check</title>")
  ) {
    if (cleanText.includes("Cookie check") || cleanText.includes("aistudio") || cleanText.includes("cookie-check")) {
      throw new Error(
        "Iframe session blocked: Your browser's block on third-party cookies inside the preview iframe prevents communication with the server. " +
        "Please click the 'Open in new tab' / 'Open external' icon at the top-right of your preview panel to use file parsing."
      );
    }
    throw new Error(
      `Server returned HTML instead of JSON (Status ${response.status}). This usually indicates a gateway timeout, ` +
      `a deployment transition delay, or a network request timeout on the model side.`
    );
  }

  if (!cleanText) {
    if (!response.ok) {
      throw new Error(`Server returned status code ${response.status} with empty response body.`);
    }
    return { success: true };
  }

  try {
    const data = JSON.parse(cleanText);
    if (!response.ok) {
      throw new Error(data.error || `Server status ${response.status}`);
    }
    return data;
  } catch (err: any) {
    if (!response.ok) {
      throw new Error(`Server status ${response.status}`);
    }
    throw new Error(`Malformed JSON response: ${err.message || String(err)}. Response starts with: "${cleanText.substring(0, 100)}..."`);
  }
}
