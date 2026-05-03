import React, { useState, useEffect } from 'react';
import adminApi from '../utils/api';
import { Search, Mail, CheckCircle, MessageSquare, Send } from 'lucide-react';

const Messages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await adminApi.get('/contact');
      setMessages(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async () => {
    if (!replyText.trim() || !selectedMessage) return;
    try {
      await adminApi.put(`/contact/${selectedMessage.id}/reply`, { reply: replyText });
      setReplyText('');
      setSelectedMessage(null);
      fetchMessages();
    } catch (error) {
      console.error(error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'unread': return 'bg-yellow-500/20 text-yellow-400';
      case 'read': return 'bg-blue-500/20 text-blue-400';
      case 'replied': return 'bg-green-500/20 text-green-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const filteredMessages = messages.filter(m =>
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.email?.toLowerCase().includes(search.toLowerCase()) ||
    m.subject?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Contact Messages</h1>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search messages..."
          className="admin-input pl-10 w-full max-w-md"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
        </div>
      ) : (
        <div className="admin-card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-400 text-sm border-b border-gray-700">
                <th className="pb-3 pr-4">From</th>
                <th className="pb-3 pr-4">Subject</th>
                <th className="pb-3 pr-4">Message</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredMessages.map((msg) => (
                <tr key={msg.id} className="border-b border-gray-700/50 hover:bg-gray-700/30">
                  <td className="py-3 pr-4">
                    <div>
                      <p className="font-medium">{msg.name}</p>
                      <p className="text-gray-500 text-xs">{msg.email}</p>
                      {msg.telegram && <p className="text-gray-500 text-xs">TG: {msg.telegram}</p>}
                      {msg.whatsapp && <p className="text-gray-500 text-xs">WA: {msg.whatsapp}</p>}
                    </div>
                  </td>
                  <td className="py-3 pr-4">{msg.subject}</td>
                  <td className="py-3 pr-4 max-w-xs">
                    <p className="truncate">{msg.message}</p>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(msg.status)}`}>
                      {msg.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-gray-400">
                    {new Date(msg.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() => setSelectedMessage(msg)}
                      className="text-blue-400 hover:text-blue-300 text-sm"
                    >
                      {msg.status === 'replied' ? 'View' : 'Reply'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Reply Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-gray-800 rounded-xl border border-gray-700 w-full max-w-lg">
            <div className="p-6 border-b border-gray-700">
              <h2 className="text-xl font-bold">Message from {selectedMessage.name}</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-gray-900 p-4 rounded-lg">
                <p className="text-gray-500 text-sm mb-1">Subject: {selectedMessage.subject}</p>
                <p className="text-sm">{selectedMessage.message}</p>
              </div>

              {selectedMessage.reply && (
                <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-lg">
                  <p className="text-green-400 text-sm mb-1">Your Reply:</p>
                  <p className="text-sm">{selectedMessage.reply}</p>
                </div>
              )}

              {selectedMessage.status !== 'replied' && (
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Your Reply</label>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="admin-input min-h-[120px]"
                    placeholder="Type your reply..."
                  />
                </div>
              )}
            </div>
            <div className="p-4 border-t border-gray-700 flex justify-end gap-2">
              <button
                onClick={() => setSelectedMessage(null)}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition"
              >
                Close
              </button>
              {selectedMessage.status !== 'replied' && (
                <button
                  onClick={handleReply}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Send Reply
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Messages;
