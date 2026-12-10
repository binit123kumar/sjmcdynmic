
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
• Mission & Vision
• News & Updates
• Events & Calendar
• Courses & Admissions
• Notices & Downloads
• Faculty & Staff
• Gallery & Activities
• Publications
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

  async function sendText(rawMessage) {
    const message = rawMessage.trim();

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
          : "I couldn't find a direct answer. Please try another question.";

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
          text:
            error.message === 'Failed to fetch'
              ? 'Unable to connect to the SJMC server. Please try again later.'
              : 'Sorry, the chatbot is temporarily unavailable. Please try again.',
          results: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function send() {
    sendText(input);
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

  function getAssetUrl(path) {
    if (!path || typeof path !== 'string') return '';

    if (/^https?:\/\//i.test(path)) {
      return path;
    }

    return `${API_BASE.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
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
                Complete Website Information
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
                        key={`${result.category}-${result.title}-${index}`}
                        style={styles.resultCard}
                      >
                        <div style={styles.resultSource}>
                          {result.category}
                        </div>

                        <div style={styles.resultTitle}>
                          {result.title}
                        </div>

                        {result.description && (
                          <div style={styles.resultSnippet}>
                            {result.description}
                          </div>
                        )}

                        {Array.isArray(result.images) &&
                          result.images.length > 0 && (
                            <div style={styles.imageGrid}>
                              {result.images.slice(0, 6).map((image, imageIndex) => (
                                <img
                                  key={`${image}-${imageIndex}`}
                                  src={getAssetUrl(image)}
                                  alt={`${result.title} ${imageIndex + 1}`}
                                  style={styles.resultImage}
                                  loading="lazy"
                                />
                              ))}
                            </div>
                          )}

                        {isSafeInternalLink(result.url) && (
                          <a
                            href={result.url}
                            style={styles.resultLink}
                          >
                            View Website Page →
                          </a>
                        )}

                        <button
                          type="button"
                          style={styles.askButton}
                          disabled={loading}
                          onClick={() =>
                            sendText(
                              `Please give me complete details about ${result.title}`
                            )
                          }
                        >
                          पूरी जानकारी पूछें →
                        </button>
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
              placeholder="Ask anything about SJMC..."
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
    width: 'min(400px, calc(100vw - 30px))',
    maxHeight: 'min(620px, calc(100vh - 120px))',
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
    maxHeight: 450,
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
    maxWidth: '95%',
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
    fontSize: 14,
    fontWeight: 700,
    color: '#263449',
  },

  resultSnippet: {
    fontSize: 12,
    color: '#475569',
    marginTop: 6,
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
  },

  imageGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 5,
    marginTop: 10,
  },

  resultImage: {
    width: '100%',
    height: 85,
    objectFit: 'cover',
    borderRadius: 6,
    background: '#e2e8f0',
  },

  resultLink: {
    display: 'inline-block',
    marginTop: 9,
    fontSize: 12,
    fontWeight: 700,
    color: '#4f46e5',
    textDecoration: 'none',
  },

  askButton: {
    display: 'block',
    width: '100%',
    marginTop: 9,
    padding: '9px 10px',
    border: 'none',
    borderRadius: 7,
    background: '#eef2ff',
    color: '#4338ca',
    cursor: 'pointer',
    fontSize: 12,
    fontWeight: 700,
    textAlign: 'left',
  },

  inputRow: {
    display: 'flex',
    borderTop: '1px solid #e5e7eb',
    padding: 12,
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
    padding: 7,
    fontSize: 10,
    color: '#94a3b8',
    background: '#fff',
    borderTop: '1px solid #f1f5f9',
  },
};
