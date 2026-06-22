import React, {
  useState,
  useRef,
  useEffect,
  useContext,
  useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AppContext } from "../../context/AppContext";
import { assets } from "../assets/assets";

/* =========================
   Icons (Inline SVGs)
========================= */
const SendIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className="w-5 h-5"
  >
    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
  </svg>
);

const PlusIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className="w-5 h-5"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 4.5v15m7.5-7.5h-15"
    />
  </svg>
);

const MenuIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    className="w-6 h-6"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
    />
  </svg>
);

/* =========================
   Utility Functions
========================= */
const formatDate = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};

/* =========================
   ChatBot Component
========================= */
export default function ChatBot() {
  const { backendUrl, token } = useContext(AppContext);
  const navigate = useNavigate();
  const chatContainerRef = useRef(null);
  const textareaRef = useRef(null);

  /* -------- State -------- */
  const [conversations, setConversations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);

  /* -------- Auth Guard -------- */
  useEffect(() => {
    if (!token) {
      toast.warning("Please sign in to continue");
      navigate("/login");
    }
  }, [token, navigate]);

  /* -------- Fetch Conversations -------- */
  const fetchConversations = useCallback(async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/chat/conversations`, {
        headers: { token },
      });
      if (data.success) {
        setConversations(data.conversations);
      }
    } catch (error) {
      console.error("Failed to load conversations", error);
    }
  }, [backendUrl, token]);

  useEffect(() => {
    if (token) fetchConversations();
  }, [token, fetchConversations]);

  /* -------- Fetch Messages -------- */
  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      return;
    }
    const fetchMessages = async () => {
      try {
        const { data } = await axios.get(
          `${backendUrl}/api/chat/${activeChatId}`,
          { headers: { token } },
        );
        if (data.success) {
          setMessages(
            data.messages.map((msg) => ({
              id: msg._id,
              text: msg.content,
              sender: msg.role === "model" ? "bot" : "user",
            })),
          );
        }
      } catch {
        toast.error("Unable to load chat history");
      }
    };
    fetchMessages();
  }, [activeChatId, backendUrl, token]);

  /* -------- Auto Scroll -------- */
  useEffect(() => {
    chatContainerRef.current?.scrollTo({
      top: chatContainerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  /* -------- Resize Textarea -------- */
  const handleInputResize = (e) => {
    setInputValue(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
  };

  /* -------- Send Message -------- */
  const handleSend = useCallback(
    async (textOverride = null) => {
      const textToSend = textOverride || inputValue.trim();
      if (!textToSend || isLoading) return;

      const userMessage = {
        id: Date.now(),
        text: textToSend,
        sender: "user",
      };

      setMessages((prev) => [...prev, userMessage]);
      setInputValue("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";
      setIsLoading(true);

      try {
        const { data } = await axios.post(
          `${backendUrl}/api/chat`,
          { message: userMessage.text, conversationId: activeChatId },
          { headers: { token } },
        );

        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            text: data.reply,
            sender: "bot",
          },
        ]);

        if (data.isNew) {
          setActiveChatId(data.conversationId);
          fetchConversations();
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            text: "I’m having trouble connecting to the server. Please check your connection.",
            sender: "bot",
            isError: true,
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [
      inputValue,
      isLoading,
      backendUrl,
      token,
      activeChatId,
      fetchConversations,
    ],
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
    if (window.innerWidth < 768) setShowSidebar(false);
  };

  /* =========================
     Sub-Components
  ========================= */
  const TypingIndicator = () => (
    <div className="flex justify-start w-full animate-fade-in-up">
      <div className="flex items-start gap-3 max-w-[85%]">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-white border border-indigo-200 flex items-center justify-center shadow-sm overflow-hidden p-1">
          {/* ✅ Larger Logo in Typing Indicator */}
          <img
            src={assets.logo}
            alt="Thinking..."
            className="w-full h-full object-contain"
          />
        </div>
        <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none px-5 py-4 shadow-sm">
          <div className="flex gap-1.5 items-center h-full">
            <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
          </div>
        </div>
      </div>
    </div>
  );

  const SuggestionCard = ({ text, emoji }) => (
    <button
      onClick={() => handleSend(text)}
      className="text-left p-4 bg-white border border-gray-200 hover:border-indigo-300 hover:shadow-md rounded-xl transition-all duration-200 group"
    >
      <span className="text-xl mb-2 block group-hover:scale-110 transition-transform duration-200">
        {emoji}
      </span>
      <p className="text-sm font-medium text-gray-700 group-hover:text-indigo-600">
        {text}
      </p>
    </button>
  );

  /* =========================
     Render
  ========================= */
  return (
    <div className="flex h-screen bg-[#F0F4F8] font-sans overflow-hidden">
      {/* -------- Overlay for Mobile -------- */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black/40 z-20 md:hidden backdrop-blur-sm"
          onClick={() => setShowSidebar(false)}
        />
      )}

      {/* -------- Sidebar -------- */}
      <aside
        className={`fixed md:relative z-30 h-full bg-[#111827] text-gray-300 transition-all duration-300 ease-in-out flex flex-col border-r border-gray-800 shadow-2xl
        ${showSidebar ? "w-[280px] translate-x-0" : "w-0 -translate-x-full md:w-0 md:-translate-x-0 md:overflow-hidden"}
        `}
      >
        <div className="p-4 flex-shrink-0">
          {/* ✅ SIDEBAR LOGO - MUCH BIGGER (w-14 h-14) */}
          <div
            className="flex items-center gap-1 mb-8 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <img
              src={assets.logo}
              alt="MindAI Logo"
              className="w-28 h-12 object-contain w-full"
            />
          </div>

          <button
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-xl font-medium transition-all shadow-lg shadow-indigo-900/20 active:scale-95 border border-indigo-500"
          >
            <PlusIcon />
            <span>New Session</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 custom-scrollbar">
          <div className="mb-2 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Recent Conversations
          </div>
          <div className="space-y-1">
            {conversations.map((chat) => (
              <div
                key={chat._id}
                onClick={() => {
                  setActiveChatId(chat._id);
                  if (window.innerWidth < 768) setShowSidebar(false);
                }}
                className={`group p-3 rounded-lg cursor-pointer transition-all duration-200 border border-transparent
                  ${
                    activeChatId === chat._id
                      ? "bg-gray-800 text-white border-gray-700 shadow-sm"
                      : "hover:bg-gray-800/50 hover:text-white"
                  }`}
              >
                <div className="flex flex-col gap-1">
                  <span className="truncate text-sm font-medium">
                    {chat.title || "Untitled Conversation"}
                  </span>
                  <span className="text-[10px] text-gray-500 group-hover:text-gray-400">
                    {formatDate(chat.updatedAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-gray-800 bg-[#0f1523]">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3 text-sm text-gray-400 hover:text-white transition-colors w-full p-2 rounded-lg hover:bg-gray-800"
          >
            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs">
              U
            </div>
            <div className="flex flex-col items-start">
              <span className="text-xs font-medium">Back to Dashboard</span>
            </div>
          </button>
        </div>
      </aside>

      {/* -------- Main Chat Area -------- */}
      <main className="flex-1 flex flex-col h-full relative w-full bg-white/50">
        {/* Header */}
        <header className="h-16 px-6 bg-white/80 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors"
            >
              <MenuIcon />
            </button>
            <div className="flex items-center gap-3">
              {/* ✅ MOBILE HEADER LOGO (Bigger: h-10) */}
              <img src={assets.logo} alt="MindAI" className="h-10 md:hidden" />
              <div>
                <h2 className="font-semibold text-gray-800 text-lg leading-tight hidden md:block">
                  {activeChatId
                    ? conversations.find((c) => c._id === activeChatId)
                        ?.title || "Chat"
                    : "New Session"}
                </h2>
                <div className="flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  <span className="text-xs text-gray-500 font-medium">
                    Online & Secure
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Chat Scroll Area */}
        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth"
        >
          {messages.length === 0 && !isLoading ? (
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto animate-fade-in">
              <div className="w-32 h-32 bg-indigo-50 rounded-3xl flex items-center justify-center mb-6 shadow-sm p-6">
                {/* ✅ EMPTY STATE LOGO - HUGE (w-32 h-32) */}
                <img
                  src={assets.logo}
                  alt="MindAI"
                  className="w-full h-full object-contain"
                />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                Good Evening
              </h3>
              <p className="text-gray-500 text-center mb-10 max-w-md">
                I am MindAI. I'm here to listen, support, and help you find
                clarity. How are you feeling today?
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                <SuggestionCard
                  emoji="😰"
                  text="I'm feeling very anxious today"
                />
                <SuggestionCard emoji="💤" text="I'm having trouble sleeping" />
                <SuggestionCard emoji="🎯" text="Help me focus on my studies" />
                <SuggestionCard
                  emoji="🧘"
                  text="Guide me through a breathing exercise"
                />
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex w-full ${
                    msg.sender === "user" ? "justify-end" : "justify-start"
                  } animate-slide-up`}
                >
                  <div
                    className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${
                      msg.sender === "user" ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center border shadow-sm overflow-hidden
                        ${msg.sender === "user" ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-gray-200"}`}
                    >
                      {msg.sender === "user" ? (
                        "U"
                      ) : (
                        /* ✅ BOT CHAT AVATAR - BIGGER (w-full h-full) */
                        <img
                          src={assets.logo}
                          alt="Bot"
                          className="w-full h-full object-contain p-1"
                        />
                      )}
                    </div>

                    {/* Bubble with MARKDOWN RENDERING */}
                    <div
                      className={`px-5 py-3.5 shadow-sm text-[15px] leading-relaxed overflow-hidden
                        ${
                          msg.sender === "user"
                            ? "bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-2xl rounded-tr-none"
                            : "bg-white border border-gray-100 text-gray-800 rounded-2xl rounded-tl-none"
                        } ${msg.isError ? "bg-red-50 text-red-600 border-red-100" : ""}`}
                    >
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          p: ({ node, ...props }) => (
                            <p
                              className={`mb-2 last:mb-0 ${msg.sender === "user" ? "text-white" : "text-gray-800"}`}
                              {...props}
                            />
                          ),
                          ul: ({ node, ...props }) => (
                            <ul
                              className="list-disc list-outside ml-4 mb-2 space-y-1"
                              {...props}
                            />
                          ),
                          ol: ({ node, ...props }) => (
                            <ol
                              className="list-decimal list-outside ml-4 mb-2 space-y-1"
                              {...props}
                            />
                          ),
                          li: ({ node, ...props }) => (
                            <li className="pl-1" {...props} />
                          ),
                          strong: ({ node, ...props }) => (
                            <span className="font-bold" {...props} />
                          ),
                          a: ({ node, ...props }) => (
                            <a
                              className="underline hover:opacity-80"
                              target="_blank"
                              rel="noopener noreferrer"
                              {...props}
                            />
                          ),
                          h1: ({ node, ...props }) => (
                            <h1 className="text-lg font-bold mb-2" {...props} />
                          ),
                          h2: ({ node, ...props }) => (
                            <h2
                              className="text-base font-bold mb-2"
                              {...props}
                            />
                          ),
                          code: ({
                            node,
                            inline,
                            className,
                            children,
                            ...props
                          }) =>
                            inline ? (
                              <code
                                className="bg-black/10 px-1 py-0.5 rounded text-sm font-mono"
                                {...props}
                              >
                                {children}
                              </code>
                            ) : (
                              <div className="bg-black/80 text-white p-3 rounded-lg overflow-x-auto text-sm font-mono my-2">
                                {children}
                              </div>
                            ),
                        }}
                      >
                        {msg.text}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && <TypingIndicator />}
              <div className="h-4" />
            </>
          )}
        </div>

        {/* Input Footer */}
        <div className="p-4 bg-white/80 backdrop-blur-sm md:px-8 pb-6">
          <div className="max-w-4xl mx-auto relative">
            <div className="relative flex items-end gap-2 bg-white border border-gray-200 rounded-3xl shadow-lg shadow-gray-200/50 p-2 focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-400 transition-all duration-200">
              <textarea
                ref={textareaRef}
                rows="1"
                className="w-full py-3 px-4 bg-transparent border-none focus:ring-0 resize-none max-h-40 text-gray-700 placeholder-gray-400"
                placeholder="Type your message here..."
                value={inputValue}
                onChange={handleInputResize}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
              <button
                onClick={() => handleSend()}
                disabled={!inputValue.trim() || isLoading}
                className="p-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg flex-shrink-0 mb-0.5 mr-0.5"
              >
                <SendIcon />
              </button>
            </div>
            <p className="text-center text-[11px] text-gray-400 mt-3 font-medium">
              MindAI can make mistakes. Consider checking important information.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
