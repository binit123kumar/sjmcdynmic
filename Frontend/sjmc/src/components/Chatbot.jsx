
import { useState, useEffect, useRef } from 'react';
import { API_BASE } from '../utils/api';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    const hour = new Date().getHours();

    const greeting =
      hour < 12
        ? 'Good morning'
        : hour < 17
          ? 'Good afternoon'
          : 'Good evening';

    setMessages([
      {
        role: 'bot',
        text: `${greeting}! Welcome to SJMC (School of Journalism and Mass Communication, AKU Patna).

📚 I can help you find information about:

• About SJMC
• News & Updates
• Events & Calendar
• Courses & Admissions
• Notices
• Faculty Information
• Gallery & Activities
• General Website Information

आप हिंदी, English या Hinglish में सवाल पूछ सकते हैं।

How can I assist you today?`,
        results: [],
      },
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    });
  }, [messages, loading]);

  async function send() {
    const message = input.trim();

    if (!message || loading) return;

    if (message.length > 1000) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Please keep your question within 1000 characters.',
          results: [],
        },
      ]);
      return;
    }

    const userMsg = {
      role: 'user',
      text: message,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/chatbot/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMsg.text,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data?.message || 'Chatbot request failed.'
        );
      }

      const responseData = data?.data;

      const answer = responseData?.answer || '';

      const results = Array.isArray(responseData?.results)
        ? responseData.results
        : [];

      const fallbackText =
        results.length > 0
          ? 'Here is the information I found on the SJMC website:'
          : "I couldn't find a direct answer. Please try another question or contact SJMC.";

      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: answer || fallbackText,
          results,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: error.message === 'Failed to fetch'
            ? 'Unable to connect to the SJMC server. Please try again later.'
            : 'Sorry, the chatbot is temporarily unavailable. Please try again.',
          results: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  function isSafeInternalLink(link) {
    return (
      typeof link === 'string' &&
      link.startsWith('/') &&
      !link.startsWith('//') &&
      !link.includes('\\')
    );
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={styles.toggleBtn}
        title={isOpen ? 'Close Chat' : 'Open Chat'}
        aria-label={isOpen ? 'Close Chat' : 'Open Chat'}
      >
        {isOpen ? '✕' : '💬'}
      </button>

      {isOpen && (
        <div style={styles.container}>
          <div style={styles.header}>
            <div>
              <div style={styles.title}>
                💬 SJMC Assistant
              </div>
              <div style={styles.subtitle}>
                AI Powered Website Help
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              style={styles.closeBtn}
              aria-label="Close chatbot"
            >
              ✕
            </button>
          </div>

          <div style={styles.messages}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  ...styles.message,
                  ...(m.role === 'user'
                    ? styles.userMsg
                    : styles.botMsg),
                }}
              >
                <div>{m.text}</div>

                {m.results?.length > 0 && (
                  <div style={styles.results}>
                    {m.results.map((result, index) => (
                      <div
                        key={`${result.source}-${index}`}
                        style={styles.resultCard}
                      >
                        <div style={styles.resultSource}>
                          {result.source}
                        </div>

                        <div style={styles.resultTitle}>
                          {result.title}
                        </div>

                        {result.snippet && (
                          <div style={styles.resultSnippet}>
                            {result.snippet}
                          </div>
                        )}

                        {isSafeInternalLink(result.link) && (
                          <a
                            href={result.link}
                            style={styles.resultLink}
                          >
                            View Details →
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div style={styles.botMsg}>
                Thinking... Please wait.
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div style={styles.inputRow}>
            <input
              style={styles.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about news, events, courses..."
              maxLength={1000}
              disabled={loading}
            />

            <button
              style={{
                ...styles.btn,
                opacity: loading || !input.trim() ? 0.6 : 1,
              }}
              onClick={send}
              disabled={loading || !input.trim()}
            >
              {loading ? '...' : 'Send'}
            </button>
          </div>

          <div style={styles.footer}>
            SJMC • Aryabhatta Knowledge University, Patna
          </div>
        </div>
      )}
    </>
  );
}

const styles = {
  container: {
    position: 'fixed',
    bottom: 90,
    right: 20,
    width: 'min(380px, calc(100vw - 30px))',
    maxHeight: 'min(550px, calc(100vh - 120px))',
    background: '#ffffff',
    borderRadius: 16,
    boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 9999,
    fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
    overflow: 'hidden',
    border: '1px solid #e5e7eb',
  },

  header: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff',
    padding: '14px 18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  title: {
    fontSize: 16,
    fontWeight: 700,
  },

  subtitle: {
    fontSize: 11,
    marginTop: 3,
    opacity: 0.85,
  },

  messages: {
    flex: 1,
    padding: '14px 16px',
    overflowY: 'auto',
    maxHeight: 360,
    minHeight: 220,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    background: '#f8fafc',
  },

  message: {
    padding: '12px 14px',
    borderRadius: 12,
    fontSize: 14,
    lineHeight: 1.6,
    whiteSpace: 'pre-wrap',
    maxWidth: '90%',
    wordBreak: 'break-word',
  },

  botMsg: {
    background: '#e9eef8',
    color: '#263449',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },

  userMsg: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff',
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },

  results: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    marginTop: 12,
  },

  resultCard: {
    background: '#fff',
    border: '1px solid #dbe3ef',
    borderRadius: 8,
    padding: 10,
  },

  resultSource: {
    fontSize: 11,
    color: '#667eea',
    fontWeight: 700,
    marginBottom: 4,
  },

  resultTitle: {
    fontSize: 13,
    fontWeight: 700,
    color: '#263449',
  },

  resultSnippet: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 5,
  },

  resultLink: {
    display: 'inline-block',
    marginTop: 8,
    fontSize: 12,
    fontWeight: 700,
    color: '#4f46e5',
    textDecoration: 'none',
  },

  inputRow: {
    display: 'flex',
    borderTop: '1px solid #e5e7eb',
    padding: '12px',
    gap: 8,
    background: '#fff',
  },

  input: {
    flex: 1,
    minWidth: 0,
    border: '1px solid #d1d5db',
    borderRadius: 10,
    padding: '10px 12px',
    fontSize: 14,
    outline: 'none',
  },

  btn: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    padding: '10px 15px',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 600,
  },

  toggleBtn: {
    position: 'fixed',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff',
    border: 'none',
    fontSize: 24,
    cursor: 'pointer',
    boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
    zIndex: 10000,
  },

  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: '#fff',
    fontSize: 20,
    cursor: 'pointer',
  },

  footer: {
    textAlign: 'center',
    padding: '7px',
    fontSize: 10,
    color: '#94a3b8',
    background: '#fff',
    borderTop: '1px solid #f1f5f9',
  },
};
