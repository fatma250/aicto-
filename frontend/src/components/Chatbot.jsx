import { useState, useRef, useEffect } from 'react'
import { FaRobot, FaTimes, FaPaperPlane, FaSpinner } from 'react-icons/fa'

const API_BASE = 'http://localhost:8000'

function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hi! Ask me about AI projects, stakeholders, or stats in the Arab world.' },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const chatEnd = useRef(null)

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    const q = input.trim()
    if (!q || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: q }])
    setLoading(true)

    try {
      const res = await fetch(`${API_BASE}/chatbot/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      })
      if (!res.ok) throw new Error('Request failed')
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'bot', text: data.answer }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: 'Sorry, something went wrong. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <>
      <button className={`chatbot-toggle ${open ? 'open' : ''}`} onClick={() => setOpen(!open)}>
        {open ? <FaTimes size={22} /> : <FaRobot size={22} />}
      </button>

      {open && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <FaRobot size={20} />
            <span>AI Assistant</span>
          </div>

          <div className="chatbot-body">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-msg ${msg.role}`}>
                <div className="chat-bubble">{msg.text}</div>
              </div>
            ))}
            {loading && (
              <div className="chat-msg bot">
                <div className="chat-bubble loading-bubble">
                  <FaSpinner className="spinner" />
                </div>
              </div>
            )}
            <div ref={chatEnd} />
          </div>

          <div className="chatbot-footer">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about projects, stakeholders..."
              disabled={loading}
            />
            <button onClick={sendMessage} disabled={!input.trim() || loading}>
              <FaPaperPlane size={16} />
            </button>
          </div>
        </div>
      )}

      <style>{`
        .chatbot-toggle {
          position: fixed;
          bottom: 24px;
          right: 24px;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background: linear-gradient(135deg, #2563eb, #059669);
          color: white;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 24px rgba(37, 99, 235, 0.4);
          z-index: 2000;
          transition: all 0.3s;
        }
        .chatbot-toggle:hover {
          transform: scale(1.1);
          box-shadow: 0 12px 32px rgba(37, 99, 235, 0.5);
        }
        .chatbot-toggle.open {
          background: #ef4444;
          box-shadow: 0 8px 24px rgba(239, 68, 68, 0.4);
        }

        .chatbot-window {
          position: fixed;
          bottom: 92px;
          right: 24px;
          width: 380px;
          height: 520px;
          background: white;
          border-radius: 20px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          display: flex;
          flex-direction: column;
          z-index: 2000;
          overflow: hidden;
          animation: chatSlideUp 0.3s ease;
        }
        @keyframes chatSlideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .chatbot-header {
          background: linear-gradient(135deg, #2563eb, #059669);
          color: white;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 700;
          font-size: 1rem;
        }

        .chatbot-body {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #f8fafc;
        }
        .chatbot-body::-webkit-scrollbar {
          width: 6px;
        }
        .chatbot-body::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 3px;
        }

        .chat-msg {
          display: flex;
        }
        .chat-msg.user {
          justify-content: flex-end;
        }
        .chat-msg.bot {
          justify-content: flex-start;
        }

        .chat-bubble {
          max-width: 85%;
          padding: 12px 16px;
          border-radius: 16px;
          font-size: 0.9rem;
          line-height: 1.5;
          white-space: pre-wrap;
        }
        .chat-msg.user .chat-bubble {
          background: #2563eb;
          color: white;
          border-bottom-right-radius: 4px;
        }
        .chat-msg.bot .chat-bubble {
          background: white;
          color: #1f2937;
          border: 1px solid #e5e7eb;
          border-bottom-left-radius: 4px;
        }
        .loading-bubble .spinner {
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .chatbot-footer {
          display: flex;
          gap: 8px;
          padding: 12px 16px;
          border-top: 1px solid #f1f5f9;
          background: white;
        }
        .chatbot-footer input {
          flex: 1;
          padding: 10px 16px;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          font-size: 0.9rem;
          font-family: inherit;
          outline: none;
          transition: 0.2s;
        }
        .chatbot-footer input:focus {
          border-color: #2563eb;
        }
        .chatbot-footer button {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: #2563eb;
          color: white;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: 0.2s;
        }
        .chatbot-footer button:hover:not(:disabled) {
          background: #1d4ed8;
        }
        .chatbot-footer button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 480px) {
          .chatbot-window {
            right: 12px;
            left: 12px;
            width: auto;
            height: 60vh;
            bottom: 84px;
          }
          .chatbot-toggle {
            right: 16px;
            bottom: 16px;
          }
        }
      `}</style>
    </>
  )
}

export default Chatbot
