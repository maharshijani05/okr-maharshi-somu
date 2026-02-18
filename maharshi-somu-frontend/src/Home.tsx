import { useState, useEffect, useRef } from 'react';
import { useObjectiveKeyResults } from './contexts/ObjectiveKeyResultContext.tsx';
import OkrList from './components/OkrList.tsx';
import Modal from './components/Modal.tsx';
import OkrForm from './components/OkrForm.tsx';
import type { KeyResultType } from './types/okr_types.ts';

const Home = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [editObjectiveInfo, setEditObjectiveInfo] = useState<{
    objectiveId: string;
    objective: string;
    keyResults: KeyResultType[];
  }>({
    objectiveId: '',
    objective: '',
    keyResults: [],
  });

  // 🔥 AI Chat States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<
      { role: 'user' | 'ai'; content: string }[]
  >([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const {
    objectiveKeyResults,
    getObjectiveKeyResults,
  } = useObjectiveKeyResults();

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsModalOpen(false);
        setIsEditModalOpen(false);
        setIsChatOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      await getObjectiveKeyResults();
    };
    fetchData();
  }, [getObjectiveKeyResults]);

  // 🔥 Auto scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleEditObjective = (
      objectiveId: string,
      objective: string,
      keyResults: KeyResultType[],
  ) => {
    setEditObjectiveInfo({
      objectiveId,
      objective,
      keyResults,
    });
    setIsEditModalOpen(true);
  };

  // 🔥 Send Message to AI (TEXT VERSION)
  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user' as const, content: input };
    setMessages((prev) => [...prev, userMessage]);

    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:3000/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: currentInput }),
      });

      // 🔥 IMPORTANT CHANGE
      const text = await res.text();

      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          content: text,
        },
      ]);
    } catch (error) {
      console.log(error);
      setMessages((prev) => [
        ...prev,
        { role: 'ai', content: 'Something went wrong while contacting AI.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };


  return (
      <div className="min-h-screen bg-gray-50 flex flex-col relative font-mono">
        {/* Header */}
        <header className="flex justify-between items-center px-6 md:px-10 py-5 bg-white border-b border-gray-200 shadow-sm">
          <h1 className="text-2xl font-semibold text-gray-800">My OKRs</h1>
          <div className="flex gap-3">
            <button
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition-colors font-medium"
                onClick={() => setIsModalOpen(true)}
            >
              + Add OKR
            </button>
          </div>
        </header>

        <OkrList
            objectiveKeyResults={objectiveKeyResults}
            onEdit={handleEditObjective}
        />

        {/* Create Modal */}
        <Modal
            isOpen={isModalOpen}
            handleOnClose={() => setIsModalOpen(false)}
        >
          <OkrForm type="Create" />
        </Modal>

        {/* Edit Modal */}
        <Modal
            isOpen={isEditModalOpen}
            handleOnClose={() => setIsEditModalOpen(false)}
        >
          <OkrForm
              type="Edit"
              editObjectiveId={editObjectiveInfo.objectiveId}
              editObjective={editObjectiveInfo.objective}
              editKeyResults={editObjectiveInfo.keyResults}
          />
        </Modal>

        {/* 🔥 AI Sticky Button */}
        <button
            onClick={() => setIsChatOpen(true)}
            className="fixed bottom-6 right-6 bg-black text-white w-14 h-14 rounded-full shadow-lg hover:scale-105 transition-transform flex items-center justify-center text-xl"
        >
          🤖
        </button>

        {/* 🔥 AI Chat Panel */}
        <div
            className={`fixed top-0 right-0 h-full w-96 bg-white shadow-2xl border-l border-gray-200 flex flex-col transform transition-transform duration-300 z-50 ${
                isChatOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
        >
          {/* Chat Header */}
          <div className="flex justify-between items-center px-4 py-3 border-b bg-gray-50">
            <h2 className="font-semibold text-gray-800">OKR Assistant</h2>
            <button
                onClick={() => setIsChatOpen(false)}
                className="text-gray-500 hover:text-black"
            >
              ✕
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 flex flex-col">
            {messages.map((msg, index) => (
                <div
                    key={index}
                    className={`p-3 rounded-lg text-sm max-w-[80%] ${
                        msg.role === 'user'
                            ? 'bg-blue-600 text-white self-end ml-auto'
                            : 'bg-gray-100 text-gray-800'
                    }`}
                >
                  {msg.content}
                </div>
            ))}

            {isLoading && (
                <div className="bg-gray-100 p-3 rounded-lg text-sm w-fit">
                  Thinking...
                </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div className="p-3 border-t flex gap-2">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask about your OKRs..."
                className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
                onClick={handleSendMessage}
                className="bg-blue-600 text-white px-4 rounded-lg text-sm hover:bg-blue-700"
            >
              Send
            </button>
          </div>
        </div>
      </div>
  );
};

export default Home;
