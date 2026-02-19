"use client";

import { useState, useRef, useEffect } from "react";
import { experimental_useObject as useObject } from '@ai-sdk/react';
import Link from "next/link";


export default function Home() {
    const { object, submit, error } = useObject({
    api: '/api/chat',
    // schema: notificationSchema,
  });

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [object]);

  const handleSendMessage = () => {
    if (input.trim() === "") return;
    submit( input );
    setInput("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 max-w-4xl mx-auto">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-800/50 px-6 py-4 shadow-lg">
        <h1 className="text-2xl font-bold text-white">Chat Assistant</h1>
        <p className="text-sm text-slate-400">Always here to help</p>
      </header>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          {error && <div className="text-red-500">{error.message}</div>}
          {object?.notifications?.map((notification, index) => (
        <div key={index}>
          <p>{notification?.message}</p>
          {notification?.button && <Link href={notification.button.url} className="text-blue-500 underline">{notification.button.text}</Link>}
        </div>
      ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-lg bg-slate-700 px-4 py-3">
                <div className="flex gap-2">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-slate-400"></div>
                  <div
                    className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-slate-700 bg-slate-800/50 px-6 py-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            disabled={loading}
            className="flex-1 rounded-lg border border-slate-600 bg-slate-700 px-4 py-3 text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50"
          />
          <button
            onClick={handleSendMessage}
            disabled={loading || input.trim() === ""}
            className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
