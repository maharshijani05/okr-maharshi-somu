import { useState } from 'react';

interface AiPromptModalProps {
  isOpen: boolean;
  handleOnClose: () => void;
}

const AiPromptModal = ({ isOpen, handleOnClose }: AiPromptModalProps) => {
  const [prompt, setPrompt] = useState('');
  const [responseText, setResponseText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError('');
    setResponseText('');

    try {
      const response = await fetch('http://localhost:3000/objectives/with-key-results/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userPrompt: prompt }),
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();
      console.log("response", data);
      setResponseText(typeof data === 'string' ? data : JSON.stringify(data, null, 2));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setPrompt('');
    setResponseText('');
    setError('');
    handleOnClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-linear-to-r from-purple-600 to-indigo-600">
          <h2 className="text-lg font-semibold text-white">✨ AI OKR Generator</h2>
          <button
            onClick={handleClose}
            className="text-white/80 hover:text-white transition-colors text-xl font-bold leading-none"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isLoading) handleGenerate();
              }}
              placeholder="e.g. Improve customer retention by 20%"
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg
                focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent
                placeholder:text-gray-400 text-gray-800"
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="px-5 py-2.5 bg-linear-to-r from-purple-600 to-indigo-600
                text-white rounded-lg font-medium shadow
                hover:from-purple-700 hover:to-indigo-700
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all duration-200 whitespace-nowrap"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating...
                </span>
              ) : (
                'Generate'
              )}
            </button>
          </div>

          {error && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          {(responseText || isLoading) && (
            <div className="border border-gray-200 rounded-lg bg-gray-50 min-h-45 max-h-87.5 overflow-y-auto">
              <div className="px-4 py-2 border-b border-gray-200 bg-gray-100 rounded-t-lg">
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">AI Response</span>
              </div>
              <div className="p-4">
                {isLoading ? (
                  <div className="flex items-center gap-2 text-gray-400">
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                ) : (
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono leading-relaxed">
                    {responseText}
                  </pre>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AiPromptModal;
