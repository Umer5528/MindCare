import axios from "axios";
import chatModel from "../models/chatModel.js";
import conversationModel from "../models/conversationModel.js";

// 1. CHAT WITH BOT
export const chatWithBot = async (req, res) => {
  try {
    const { message, conversationId } = req.body; // conversationId might be null (New Chat)
    const userId = req.userId;

    if (!message?.trim())
      return res.status(400).json({ reply: "Message cannot be empty." });

    let currentConversationId = conversationId;
    let isNewConversation = false;
    let newConversationTitle = "New Chat";

    // A. If no conversationId provided, create a NEW Conversation
    if (!currentConversationId) {
      // Create a title from the first 30 chars of the message
      newConversationTitle =
        message.substring(0, 30) + (message.length > 30 ? "..." : "");

      const newConv = await conversationModel.create({
        userId,
        title: newConversationTitle,
        updatedAt: Date.now(),
      });
      currentConversationId = newConv._id;
      isNewConversation = true;
    } else {
      // Update the existing conversation's timestamp
      await conversationModel.findByIdAndUpdate(currentConversationId, {
        updatedAt: Date.now(),
      });
    }

    // B. Save USER message linked to this Conversation
    await chatModel.create({
      userId,
      conversationId: currentConversationId,
      role: "user",
      content: message,
    });

    // C. Fetch Context (Immediate + Long-Term Memory)

    // 1. Get the immediate context of the CURRENT conversation
    const currentChats = await chatModel
      .find({ conversationId: currentConversationId })
      .sort({ timestamp: -1 })
      .limit(10);

    // 2. Get long-term memory from PAST conversations (e.g., remembering conditions across chats)
    const pastChats = await chatModel
      .find({
        userId: userId,
        conversationId: { $ne: currentConversationId }, // Everything EXCEPT the current chat
      })
      .sort({ timestamp: -1 })
      .limit(20); // Grabs the last 20 messages from previous days/chats

    // 3. Combine them chronologically (Oldest past chats -> Newest current chats)
    const combinedChats = [...pastChats.reverse(), ...currentChats.reverse()];

    const historyForAi = combinedChats.map((chat) => ({
      role: chat.role === "user" ? "user" : "assistant",
      content: chat.content,
    }));

    // D. Send to Python
    const pythonUrl = "http://127.0.0.1:5000/chat";
    const response = await axios.post(pythonUrl, {
      message,
      history: historyForAi,
    });

    const botReply = response.data.reply || "No response from MindAI.";

    // E. Save BOT response
    await chatModel.create({
      userId,
      conversationId: currentConversationId,
      role: "model",
      content: botReply,
    });

    // F. Return the reply AND the conversationId (so frontend knows which chat we are in)
    res.json({
      reply: botReply,
      conversationId: currentConversationId,
      isNew: isNewConversation,
      title: newConversationTitle,
    });
  } catch (error) {
    console.error("Chat Error:", error.message);
    res.status(500).json({ reply: "Error processing chat." });
  }
};

// 2. GET SIDEBAR (All Conversations)
export const getConversations = async (req, res) => {
  try {
    const userId = req.userId;
    const conversations = await conversationModel
      .find({ userId })
      .sort({ updatedAt: -1 });
    res.json({ success: true, conversations });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// 3. GET MESSAGES (For a specific chat)
export const getMessagesByConversation = async (req, res) => {
  try {
    const userId = req.userId;
    const { conversationId } = req.params;

    const messages = await chatModel
      .find({ userId, conversationId })
      .sort({ timestamp: 1 });
    res.json({ success: true, messages });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
