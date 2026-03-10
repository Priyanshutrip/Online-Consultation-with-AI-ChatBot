import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../services/apiClient';

function classNames(...values) {
  return values.filter(Boolean).join(' ');
}

function formatTimestamp(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ChatbotUI() {
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const endOfMessagesRef = useRef(null);

  useEffect(() => {
    const storedId = localStorage.getItem('userId') || '';
    setPatientId(storedId);
  }, []);

  const canLoadHistory = useMemo(() => Boolean(patientId), [patientId]);

  useEffect(() => {
    async function loadHistory() {
      if (!canLoadHistory) return;

      setError('');
      try {
        const res = await apiClient.get(`/chat/history/${patientId}`);
        const history = Array.isArray(res.data) ? res.data : res.data?.content || [];

        const flattened = [];
        history.forEach((item) => {
          if (item.userMessage) {
            flattened.push({
              id: `${item.id}-user`,
              role: 'user',
              text: item.userMessage,
              createdAt: item.createdAt,
            });
          }
          if (item.botResponse) {
            flattened.push({
              id: `${item.id}-bot`,
              role: 'bot',
              text: item.botResponse,
              createdAt: item.createdAt,
            });
          }
        });

        setMessages(flattened);
      } catch (err) {
        const apiMessage =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          'Failed to load chat history.';
        setError(apiMessage);
      }
    }

    loadHistory();
  }, [canLoadHistory, patientId]);

  useEffect(() => {
    if (!endOfMessagesRef.current) return;
    endOfMessagesRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const botMessagesCount = useMemo(
    () => messages.filter((m) => m.role === 'bot').length,
    [messages],
  );

  async function handleSend(e) {
    e?.preventDefault();
    if (!input.trim() || loading || !patientId) return;

    const userText = input.trim();
    setInput('');
    setError('');

    const timestamp = new Date().toISOString();
    const tempUserMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      text: userText,
      createdAt: timestamp,
    };
    setMessages((prev) => [...prev, tempUserMessage]);
    setLoading(true);

    try {
      const res = await apiClient.post(
        `/chat/send-message`,
        { message: userText },
        { params: { patientId } },
      );

      const { id, userMessage, botResponse, createdAt } = res.data || {};

      const newMessages = [];
      if (userMessage) {
        newMessages.push({
          id: `${id}-user`,
          role: 'user',
          text: userMessage,
          createdAt: createdAt || timestamp,
        });
      }
      if (botResponse) {
        newMessages.push({
          id: `${id}-bot`,
          role: 'bot',
          text: botResponse,
          createdAt: createdAt || timestamp,
        });
      }

      setMessages((prev) => {
        const withoutTemp = prev.filter((m) => m !== tempUserMessage);
        return [...withoutTemp, ...newMessages];
      });
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m !== tempUserMessage));
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Failed to send message.';
      setError(apiMessage);
    } finally {
      setLoading(false);
    }
  }

  function handleBack() {
    navigate('/patient/dashboard');
  }

  function handleBookConsultation() {
    navigate('/doctors');
  }

  return (
    <div className="h-screen bg-slate-950 text-slate-50">
      {/* Fixed header + disclaimer */}
      <header className="fixed inset-x-0 top-0 z-20 border-b border-slate-800 bg-slate-900">
        <div className="mx-auto max-w-4xl px-4 py-3 sm:py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500 hover:text-white"
            >
              <span className="sr-only">Back</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path
                  d="M15 5L9 12L15 19"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-400">
                AI Doctor Assistant
              </p>
              <p className="text-sm font-semibold text-slate-50 sm:text-base">
                Describe your symptoms or ask a question
              </p>
            </div>
          </div>
          <div className="mt-2 border-t border-slate-800 pt-2 text-xs text-slate-300">
            <span className="mr-1">⚠️</span>
            This is an AI assistant, not a real doctor. For medical emergencies,
            call 911 or your local emergency number.
          </div>
        </div>
      </header>

      {/* Scrollable messages area with padding for fixed header/footer */}
      <main className="h-full pt-28 pb-28">
        <div className="mx-auto flex h-full max-w-4xl flex-col px-2 sm:px-4">
          <div className="mt-2 flex-1 space-y-3 overflow-y-auto rounded-2xl bg-slate-900/70 p-3 sm:p-4">
            {error ? (
              <div className="rounded-xl border border-rose-400/40 bg-rose-900/40 px-3 py-2 text-xs text-rose-100 sm:text-sm">
                {error}
              </div>
            ) : null}

            {!messages.length && !error ? (
              <div className="mt-6 text-center text-xs text-slate-400 sm:text-sm">
                Start the conversation by telling the AI doctor how you feel or
                what you&apos;re experiencing.
              </div>
            ) : null}

            {messages.map((m) => {
              const isUser = m.role === 'user';
              return (
                <div
                  key={m.id}
                  className={classNames(
                    'flex w-full',
                    isUser ? 'justify-end' : 'justify-start',
                  )}
                >
                  <div
                    className={classNames(
                      'max-w-xs rounded-2xl px-3 py-2 text-xs sm:max-w-md sm:px-4 sm:py-2.5 sm:text-sm',
                      isUser
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                        : 'bg-slate-800 text-slate-50 shadow-md shadow-black/30',
                    )}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    <p
                      className={classNames(
                        'mt-1 text-[10px] sm:text-[11px]',
                        isUser ? 'text-blue-100/80' : 'text-slate-300/80',
                      )}
                    >
                      {formatTimestamp(m.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}

            {loading ? (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl bg-slate-800 px-3 py-2 text-xs text-slate-300 sm:px-4 sm:py-2.5 sm:text-sm">
                  <svg
                    className="h-4 w-4 animate-spin text-blue-400"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z"
                    />
                  </svg>
                  <span>AI doctor is thinking…</span>
                </div>
              </div>
            ) : null}

            <div ref={endOfMessagesRef} />
          </div>

          {botMessagesCount >= 3 ? (
            <div className="mt-3 mb-2 flex justify-center">
              <button
                type="button"
                onClick={handleBookConsultation}
                className="inline-flex items-center rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400 sm:px-5 sm:text-sm"
              >
                Book a consultation with a real doctor
              </button>
            </div>
          ) : null}
        </div>
      </main>

      {/* Fixed input at bottom */}
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-800 bg-slate-900">
        <form
          onSubmit={handleSend}
          className="mx-auto flex max-w-4xl items-end gap-2 px-3 py-3 sm:px-4 sm:py-3"
        >
          <div className="flex-1">
            <label htmlFor="chat-input" className="sr-only">
              Message
            </label>
            <textarea
              id="chat-input"
              rows="1"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your symptom or question..."
              className="max-h-40 min-h-[44px] w-full resize-none rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 shadow-sm outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 sm:px-4 sm:text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !input.trim() || !patientId}
            className={classNames(
              'inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm transition hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 sm:h-11 sm:w-11',
              (loading || !input.trim() || !patientId) &&
                'cursor-not-allowed opacity-60',
            )}
          >
            <span className="sr-only">Send</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                d="M5 12h7M5 12l12-7-4 14-8-7Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </form>
      </footer>
    </div>
  );
}

