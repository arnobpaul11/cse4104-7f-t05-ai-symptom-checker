// WEEK 08 INTEGRATION POINT.
// The Week 06 backend has NO chat or assessment endpoints (API_LIST.md: chat APIs H1-H4 are planned for Weeks 08-09).
// Nothing here calls the network and nothing returns made-up AI output. When the endpoints exist, implement the
// functions below with `http` from ./client.js and flip CHAT_BACKEND_READY to true.
export const CHAT_BACKEND_READY = false;

const notReady = () => Object.assign(new Error('The AI assessment service is not connected yet (planned for Week 08).'), { isApiError: true, status: 501, code: 'NOT_IMPLEMENTED', fieldErrors: {}, details: [] });

export const startSession = async (/* { language } */) => { throw notReady(); };
export const sendMessage = async (/* sessionId, text */) => { throw notReady(); };
export const getAssessment = async (/* sessionId */) => { throw notReady(); };
