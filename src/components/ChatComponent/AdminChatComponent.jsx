import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import "./ChatComponent.css";
import { jwtDecode } from "jwt-decode";
import config from "../../config";
import { FaArrowLeft, FaPaperPlane, FaEllipsisV, FaEdit, FaTrash, FaImage, FaComments, FaPaperclip } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const socket = io(`${config.BACKEND_URL}`);

export default function AdminChatComponent() {
  const [usersMessages, setUsersMessages] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [adminMessage, setAdminMessage] = useState("");
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedUserName, setSelectedUserName] = useState("");
  const [isMobileView, setIsMobileView] = useState(window.innerWidth <= 768);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editText, setEditText] = useState("");
  const [activeMenu, setActiveMenu] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const fetchAllUsers = async () => {
    try {
      const response = await axios.get(`${config.BACKEND_URL}/api/admin/all-users`);
      setUsersMessages(response.data);
    } catch (error) {
      // Error handling without console.log
    }
  };

  useEffect(() => {
    socket.emit("joinAdminRoom");

    fetchAllUsers();

    socket.on("receiveMessage", (messageData) => {
      if (messageData.sender === "user") {
        if (selectedUser && messageData.userId === selectedUser) {
          setConversation((prev) => {
            const exists = prev.some(
              (msg) =>
                msg._id === messageData._id ||
                (msg.timestamp === messageData.timestamp &&
                  msg.sender === messageData.sender &&
                  msg.message === messageData.message)
            );
            return exists ? prev : [...prev, messageData];
          });
        }

        setUsersMessages((prev) => {
          return prev.map((user) => {
            if (user.userId === messageData.userId) {
              return {
                ...user,
                lastMessage: messageData.message || "Sent an image",
                unreadCount: (user.unreadCount || 0) + 1,
              };
            }
            return user;
          });
        });
      }
    });

    return () => {
      socket.off("receiveMessage");
    };
  }, [selectedUser]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleClickOutside = (event) => {
    if (activeMenu && !event.target.closest('.message-menu-container')) {
      setActiveMenu(null);
    }
  };

  useEffect(() => {
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [activeMenu]);

  const handleUserSelect = async (userId, firstName, lastName) => {
    setSelectedUser(userId);
    setSelectedUserName(`${firstName} ${lastName}`);
    setChatOpen(true);
    setLoading(true);

    try {
      await axios.put(`${config.BACKEND_URL}/api/admin/mark-read/${userId}`);
      const response = await axios.get(
        `${config.BACKEND_URL}/api/admin/conversation/${userId}`
      );
      setConversation(response.data || []);
    } catch (error) {
      // Error handling without console.log
      setConversation([]);
    } finally {
      setLoading(false);
    }
  };

  const sendAdminMessage = async () => {
    if ((!adminMessage.trim() && !imageFile) || !selectedUser) return;

    try {
      let imageData = null;
      
      // If there's an image file, convert it to base64
      if (imageFile) {
        imageData = await convertToBase64(imageFile);
      }

      const messageData = {
        userId: selectedUser,
        message: adminMessage.trim(),
        image: imageData,
        sender: "admin",
        timestamp: new Date(),
      };

      const response = await axios.post(
        `${config.BACKEND_URL}/api/admin/respond/${selectedUser}`,
        messageData
      );

      if (response.data.success) {
        setConversation((prev) => [...prev, response.data.data]);
        setAdminMessage("");
        setImageFile(null);
        setImagePreview(null);
      }
    } catch (error) {
      // Error handling without console.log
    }
  };

  // Convert image file to base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const deleteMessage = async (messageId) => {
    try {
      // Set loading state
      setIsDeleting(true);
      
      // Get token from sessionStorage
      const token = sessionStorage.getItem("token");
      
      // Make DELETE request with authorization header
      await axios.delete(`${config.BACKEND_URL}/api/admin/delete-message/${messageId}`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      
      // Update UI state
      setConversation(prev => prev.filter(msg => msg._id !== messageId));
      setActiveMenu(null);
      
      // Show success toast
      toast.success("Message deleted successfully!", {
        position: "top-right",
        autoClose: 2000,
      });
    } catch (error) {
      // Show error toast
      toast.error("Failed to delete message. Please try again.", {
        position: "top-right",
        autoClose: 2000,
      });
    } finally {
      // Reset loading state
      setIsDeleting(false);
    }
  };

  const startEditing = (message) => {
    setEditingMessageId(message._id);
    setEditText(message.message);
    setActiveMenu(null);
  };

  const saveEdit = async () => {
    if (!editText.trim()) return;

    try {
      // Set loading state
      setIsEditing(true);
      
      // Get token from sessionStorage
      const token = sessionStorage.getItem("token");
      
      const response = await axios.put(`${config.BACKEND_URL}/api/admin/edit-message/${editingMessageId}`, {
        message: editText.trim()
      }, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (response.data.success) {
        setConversation(prev => 
          prev.map(msg => 
            msg._id === editingMessageId 
              ? { ...msg, message: editText.trim() } 
              : msg
          )
        );
        
        setEditingMessageId(null);
        setEditText("");
        
        // Show success toast
        toast.success("Message updated successfully!", {
          position: "top-right",
          autoClose: 2000,
        });
      }
    } catch (error) {
      // Show error toast
      toast.error("Failed to update message. Please try again.", {
        position: "top-right",
        autoClose: 2000,
      });
    } finally {
      // Reset loading state
      setIsEditing(false);
    }
  };

  const cancelEdit = () => {
    setEditingMessageId(null);
    setEditText("");
  };

  const toggleMenu = (messageId, event) => {
    event.stopPropagation();
    setActiveMenu(activeMenu === messageId ? null : messageId);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendAdminMessage();
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check if file is an image
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }
      
      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="admin-chat-container">
      <div
        className={`users-list ${isMobileView && chatOpen && selectedUser ? "users-list-hidden" : ""}`}
      >
        <div className="users-list-header">
          <h3>Users</h3>
        </div>
        <div className="users-list-content">
          {usersMessages.map((user) => (
            <button
              key={user.userId}
              onClick={() =>
                handleUserSelect(user.userId, user.firstName, user.lastName)
              }
              className={`user-button ${selectedUser === user.userId ? "active" : ""}`}
            >
              <div className="user-info-container">
                <div className="user-header">
                  <div className="username-avatar">
                    <div className="user-avatar">
                      {user.firstName
                        ? user.firstName.charAt(0).toUpperCase()
                        : "U"}
                    </div>
                    <div className="user-details">
                      <p className="user-name">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="last-message">
                        {user.lastMessage ? (
                          user.lastMessage.includes("image") ? (
                            <>
                              <FaImage style={{ marginRight: "5px" }} />
                              Image
                            </>
                          ) : (
                            user.lastMessage
                          )
                        ) : (
                          <em>No messages yet</em>
                        )}
                      </p>
                    </div>
                  </div>
                  {user.unreadCount > 0 && (
                    <span className="unread-badge">{user.unreadCount}</span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {chatOpen && selectedUser ? (
        <div className="chat-popup admin-chat">
          <div className="chat-header">
            {isMobileView && (
              <button
                className="back-button"
                onClick={() => {
                  setChatOpen(false);
                  setSelectedUser(null);
                }}
              >
                <FaArrowLeft />
              </button>
            )}
            <div className="chat-user-info">
              <div className="user-avatar">
                {selectedUserName.charAt(0).toUpperCase()}
              </div>
              <span>{selectedUserName}</span>
            </div>
          </div>

          <div className="messages-container">
            {loading ? (
              <div className="empty-chat-message">
                <p>Loading conversation...</p>
              </div>
            ) : conversation.length === 0 ? (
              <div className="empty-chat-message">
                <FaComments style={{ fontSize: "48px", color: "#ccc", marginBottom: "16px" }} />
                <p>No messages yet. Start a conversation!</p>
              </div>
            ) : (
              conversation.map((msg) => (
                <div
                  key={msg._id || `${msg.timestamp}-${msg.sender}`}
                  className={`message ${msg.sender === "user" ? "user" : "admin"}`}
                >
                  {editingMessageId === msg._id ? (
                    <div className="edit-message-container">
                      <textarea
                        className="edit-textarea"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        placeholder="Edit your message..."
                      />
                      <div className="edit-buttons">
                        <button className="save-edit-btn" onClick={saveEdit} disabled={isEditing}>
                          {isEditing ? "Saving..." : "Save"}
                        </button>
                        <button className="cancel-edit-btn" onClick={cancelEdit} disabled={isEditing}>
                          {isEditing ? "Saving..." : "Cancel"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="message-content-wrapper">
                        <div className="message-header">
                          <strong>{msg.sender === "user" ? "User" : "Admin"}</strong>
                          <span className="message-time">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        {msg.message && (
                          <div className="message-text">{msg.message}</div>
                        )}

                        {msg.image && (
                          <div className="message-image">
                            <div className="image-container">
                              <img
                                src={msg.image}
                                alt="Message attachment"
                                onClick={() => window.open(msg.image, "_blank")}
                              />
                              {msg.sender === "admin" && (
                                <button 
                                  className="delete-image-btn"
                                  onClick={() => deleteMessage(msg._id)}
                                  disabled={isDeleting}
                                >
                                  {isDeleting ? (
                                    <span className="spinner" style={{ fontSize: '12px' }}>⏳</span>
                                  ) : (
                                    <span>&times;</span>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        )}

                      </div>
                      
                      {msg.sender === "admin" && msg.message && (
                        <div className="message-menu-wrapper">
                          <div className="message-menu-container">
                            <button 
                              className="menu-toggle-btn"
                              onClick={(e) => toggleMenu(msg._id, e)}
                            >
                              <FaEllipsisV />
                            </button>
                            {activeMenu === msg._id && (
                              <div className="message-menu">
                                <button 
                                  className="menu-item"
                                  onClick={() => startEditing(msg)}
                                >
                                  <FaEdit /> Edit
                                </button>
                                <button 
                                  className="menu-item"
                                  onClick={() => deleteMessage(msg._id)}
                                  disabled={isDeleting}
                                >
                                  <FaTrash /> 
                                  {isDeleting ? "Deleting..." : "Delete"}
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Image preview */}
          {imagePreview && (
            <div className="image-preview-container">
              <div className="image-preview">
                <img src={imagePreview} alt="Preview" />
                <button className="remove-image-btn" onClick={removeImage}>
                  &times;
                </button>
              </div>
            </div>
          )}

          <div className="input-container">
            <div className="input-wrapper">
              <textarea
                className="input-field"
                value={adminMessage}
                onChange={(e) => setAdminMessage(e.target.value)}
                placeholder="Type a message..."
                onKeyPress={handleKeyPress}
              />
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageSelect}
                style={{ display: 'none' }}
              />
              <button 
                className="attach-button"
                onClick={() => fileInputRef.current.click()}
              >
                <FaPaperclip />
              </button>
            </div>
            <button 
              className="send-button" 
              onClick={sendAdminMessage}
              disabled={!adminMessage.trim() && !imageFile}
            >
              <FaPaperPlane />
            </button>
          </div>
        </div>
      ) : (
        !isMobileView && (
          <div className="chat-popup admin-chat empty-chat">
            <div className="empty-chat-message">
              <FaComments style={{ fontSize: "48px", color: "#ccc", marginBottom: "16px" }} />
              <p>Select a user to start chatting</p>
            </div>
          </div>
        )
      )}
      <ToastContainer />
    </div>
  );
}
