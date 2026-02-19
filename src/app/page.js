"use client";

import { useState, useRef, useEffect } from "react";
import { useChat, experimental_useObject as useObject } from '@ai-sdk/react';
import Link from "next/link";


export default function Home() {
    const {messages,sendMessage, error} = useChat()

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (input.trim() === "") return;
    sendMessage({ text: input });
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
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-xs rounded-lg px-4 py-3 shadow-md ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-700 text-slate-100"
                }`}
              >
                <p className="text-xs font-semibold mb-1">
                  {msg.role === "user" ? "You" : "AI"}
                </p>
                <div className="whitespace-pre-wrap text-sm">
                  {msg.parts?.map((part, i) => {
                    switch (part.type) {
                      case "text":
                        return <div key={`${msg.id}-${i}`}>{part.text}</div>;
                      
                      case "tool-getDummyResponse": {
                        const callId = part.toolCallId;
                        switch (part.state) {
                          case "input-streaming":
                          case "input-available":
                            return (
                              <div key={callId} className="mt-2 rounded bg-blue-900/30 p-3 border-l-2 border-blue-500">
                                <p className="text-xs font-semibold text-blue-400 mb-2">🔍 Fetching users data...</p>
                                {part.input && (
                                  <pre className="text-xs text-slate-300 overflow-auto">
                                    {JSON.stringify(part.input, null, 2)}
                                  </pre>
                                )}
                              </div>
                            );
                          case "output-available":
                            return (
                              <div key={callId} className="mt-2 rounded bg-green-900/30 p-3 border-l-2 border-green-500">
                                <p className="text-xs font-semibold text-green-400 mb-2">✅ Users Data Retrieved</p>
                                {part.output && (
                                  <div className="text-xs text-slate-300">
                                    {typeof part.output === 'object' ? (
                                      <>
                                        <p className="mb-2"><strong>Total Users:</strong> {part.output.userCount}</p>
                                        <div className="space-y-2">
                                          {part.output.users?.slice(0, 5).map((user) => (
                                            <div key={user.id} className="bg-slate-700/50 p-2 rounded">
                                              <p><strong>{user.name}</strong></p>
                                              <p className="text-slate-400">{user.email}</p>
                                            </div>
                                          ))}
                                        </div>
                                        {part.output.users?.length > 5 && (
                                          <p className="text-slate-400 mt-2">... and {part.output.users.length - 5} more</p>
                                        )}
                                      </>
                                    ) : (
                                      <pre className="overflow-auto">
                                        {JSON.stringify(part.output, null, 2)}
                                      </pre>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          case "output-error":
                            return (
                              <div key={callId} className="mt-2 rounded bg-red-900/30 p-3 border-l-2 border-red-500">
                                <p className="text-xs font-semibold text-red-400 mb-2">❌ Error</p>
                                <p className="text-xs text-slate-300">{part.errorText}</p>
                              </div>
                            );
                          default:
                            return null;
                        }
                      }

                      case "dynamic-tool": {
                        const callId = part.toolCallId;
                        return (
                          <div key={callId} className="mt-2 rounded bg-purple-900/30 p-3 border-l-2 border-purple-500">
                            <p className="text-xs font-semibold text-purple-400 mb-2">🛠️ Tool: {part.toolName}</p>
                            {part.state === "input-streaming" || part.state === "input-available" ? (
                              <div>
                                <p className="text-xs text-slate-300 mb-2">Input:</p>
                                <pre className="text-xs text-slate-300 overflow-auto bg-slate-800 p-2 rounded">
                                  {JSON.stringify(part.input, null, 2)}
                                </pre>
                              </div>
                            ) : part.state === "output-available" ? (
                              <div>
                                <p className="text-xs text-green-400 mb-2">Result:</p>
                                <pre className="text-xs text-slate-300 overflow-auto bg-slate-800 p-2 rounded">
                                  {JSON.stringify(part.output, null, 2)}
                                </pre>
                              </div>
                            ) : part.state === "output-error" ? (
                              <div>
                                <p className="text-xs text-red-400">Error: {part.errorText}</p>
                              </div>
                            ) : null}
                          </div>
                        );
                      }

                      default:
                        return null;
                    }
                  }) || msg.text}
                </div>
              </div>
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
