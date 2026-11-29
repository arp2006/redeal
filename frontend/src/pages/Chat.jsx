import React, { useState, useEffect } from "react";
import ConversationList from "../components/chat/ConversationList";
import ChatDetails from "../components/chat/ChatDetails";
// import { AuthContext } from "../AuthContext";

export default function ChatLayout() {
  const [showChat, setShowChat] = useState(false);
  const [activeChatId, setActiveChatId] = useState(null);
  const [otherUser, setOtherUser] = useState("");
  const [productId, setProductId] = useState(null);
  const [activeChatType, setActiveChatType] = useState("buying");
  const [conversations, setConversations] = useState([]);

  function handleKeyDown(e) {
    if (e.key === "Escape") {
      setShowChat(false);
      setActiveChatId(null);
    }
  }

  function updateConversationPreview(newMessage) {
    setConversations(prev => {
      const updated = prev.map(conv => {
        if (conv.id === newMessage.conv_id) {
          return {
            ...conv,
            last_message: newMessage.msg,
            last_sender_id: newMessage.sender_id,
            updated_at: newMessage.created_at,
          };
        }
        return conv;
      });

      updated.sort((a, b) =>
        new Date(b.updated_at) - new Date(a.updated_at)
      );

      return updated;
    });
  }

  useEffect(() => {
    if (!showChat) return;
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showChat]);

  return (
    <div className="mx-auto h-[calc(100vh-10rem)] min-h-[520px] w-full max-w-6xl overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm">
      <div className="flex h-full">
        <aside className={`${showChat ? "hidden md:flex" : "flex"} w-full md:w-[350px] lg:w-[400px] flex-col border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900`}>
          <ConversationList
            activeId={activeChatId}
            setConversations={setConversations}
            conversations={conversations}
            onSelect={(chatId, type, name, product) => {
              setActiveChatId(chatId);
              setShowChat(true);
              setActiveChatType(type);
              setOtherUser(name);
              setProductId(product);
            }}
          />
        </aside>

        <section className={`${showChat ? "flex" : "hidden"} flex-1 flex-col bg-white dark:bg-slate-900`}>
          {activeChatId && (
            <ChatDetails
              onMessageUpdate={updateConversationPreview}
              chatId={activeChatId}
              type={activeChatType}
              name={otherUser}
              item={productId}
              onBack={() => setShowChat(false)}
            />
          )}
        </section>
      </div>
    </div>
  );
}
