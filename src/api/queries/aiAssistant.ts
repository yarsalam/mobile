import {fetchWithAuth} from '../../lib/fetchWithAuth';

const BASE = '/ai-assistant';

export const fetchConversations = () => fetchWithAuth(`${BASE}/conversations`);
export const fetchConversation = (convId: number) =>
  fetchWithAuth(`${BASE}/conversations/${convId}`);
export const startConversation = (initialMessage?: string) =>
  fetchWithAuth(`${BASE}/conversations`, {
    method: 'POST',
    body: JSON.stringify({initialMessage}),
  });
export const sendMessage = (convId: number, message: string) =>
  fetchWithAuth(`${BASE}/conversations/${convId}/messages`, {
    method: 'POST',
    body: JSON.stringify({message}),
  });

export const retryAssistantMessage = (
  convId: number,
  messageId: number,
) =>
  fetchWithAuth(
    `${BASE}/conversations/${convId}/messages/${messageId}/retry`,
    {method: 'POST'},
  );

export const fetchAdvice = () => fetchWithAuth(`${BASE}/advice`);
export const fetchGuidance = () => fetchWithAuth(`${BASE}/guidance`);
export const fetchOptimizationPlan = () => fetchWithAuth(`${BASE}/optimization-plan`);
export const fetchProblems = () => fetchWithAuth(`${BASE}/problems`);

export const fetchIcebreakers = (targetUserId: number) =>
  fetchWithAuth(`${BASE}/icebreakers`, {
    method: 'POST',
    body: JSON.stringify({targetUserId}),
  });
export const fetchSuggestReply = (
  convId: number | undefined,
  message: string,
  targetUserId?: number,
) =>
  fetchWithAuth(`${BASE}/suggest-reply`, {
    method: 'POST',
    body: JSON.stringify({convId, targetUserId, message}),
  });

export const rewriteChatMessage = (targetUserId: number, message: string) =>
  fetchWithAuth(`${BASE}/rewrite-message`, {
    method: 'POST',
    body: JSON.stringify({targetUserId, message}),
  });


// AI-024: public profile explanation; backend derives viewer identity from JWT.
export const fetchProfileExplanation = (targetUserId: number) =>
  fetchWithAuth(`${BASE}/profile-explanation`, {
    method: 'POST',
    body: JSON.stringify({targetUserId}),
  });

// AI-026: evidence-limited comparison of visible profile attributes.
export const fetchCompatibilityExplanation = (targetUserId: number) =>
  fetchWithAuth(`${BASE}/compatibility-explanation`, {
    method: 'POST',
    body: JSON.stringify({targetUserId}),
  });

// AI-025: summarize approved messages visible to both chat participants.
export const fetchConversationSummary = (targetUserId: number) =>
  fetchWithAuth(`${BASE}/conversation-summary`, {
    method: 'POST',
    body: JSON.stringify({targetUserId}),
  });

// AI-023: explicit, one-request consent for analysis of the authenticated user's own profile.
export const fetchSelfProfileAnalysis = () =>
  fetchWithAuth(`${BASE}/self-profile-analysis`, {
    method: 'POST',
    body: JSON.stringify({consent: true}),
  });

// AI-027: optional guidance from non-sensitive own-profile sections only.
export const fetchProfileCompletenessGuidance = () =>
  fetchWithAuth(`${BASE}/profile-completeness-guidance`);
