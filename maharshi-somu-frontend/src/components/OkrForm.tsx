import { useState } from "react";
import type { KeyResultType } from "../types/okr_types";
import KeyResultForm from "./KeyResultForm";
import KeyResultList from "./KeyResultList";
import { useObjectiveKeyResults } from "../contexts/ObjectiveKeyResultContext";

interface OkrFormProps {
    type: 'Create' | 'Edit';
    editObjectiveId?: string;
    editObjective?: string;
    editKeyResults?: KeyResultType[];
}

export default function OkrForm({
    type,
    editObjectiveId,
    editObjective,
    editKeyResults,
}: Readonly<OkrFormProps>) {

    const [objective, setObjective] = useState(editObjective || '');
    const [keyResults, setKeyResults] = useState<KeyResultType[]>(editKeyResults || []);

    // AI prompt state (only used for Create)
    const [aiPrompt, setAiPrompt] = useState('');
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [aiError, setAiError] = useState('');

    const {
        createObjectiveKeyResult,
        updateObjective,
    } = useObjectiveKeyResults();

    const handleAiGenerate = async () => {
        if (!aiPrompt.trim()) return;

        setIsAiLoading(true);
        setAiError('');

        try {
            const response = await fetch('http://localhost:3000/objectives/with-key-results/ai', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ userPrompt: aiPrompt }),
            });

            if (!response.ok) {
                throw new Error('Failed to get AI response');
            }

            const data = await response.json();
            console.log("AI response", data);

            // Prefill form with AI response
            if (data.title) {
                setObjective(data.title);
            }
            if (data.keyResults && Array.isArray(data.keyResults)) {
                const mappedKeyResults: KeyResultType[] = data.keyResults.map(
                    (kr: { description: string; progress: number }, index: number) => ({
                        id: `ai-${Date.now()}-${index}`,
                        description: kr.description,
                        progress: kr.progress ?? 0,
                        objectiveId: '',
                    })
                );
                setKeyResults(mappedKeyResults);
            }
            setAiPrompt('');
        } catch (err) {
            setAiError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setIsAiLoading(false);
        }
    };

    const handleSubmit = async () => {
        // if form type is edit, then update the objective
        if (type === 'Edit') {
            await updateObjective(editObjectiveId!, {
                title: objective,
            });
            return;
        }
        if (objective.trim() === '') {
            alert("Please enter an objective");
            return;
        }
        if (keyResults.length === 0) {
            alert("Please add at least one key result");
            return;
        }
        await createObjectiveKeyResult({
            title: objective,
            keyResults: keyResults,
        });
        setObjective('');
        setKeyResults([]);
    };

    const handleClear = () => {
        if (type === 'Create') {
            if (confirm("Are you sure you want to clear all the fields?")) {
                setObjective('');
                setKeyResults([]);
                setAiPrompt('');
                setAiError('');
            }
        }
    };

    return (
        <div
            className={'flex w-full min-h-screen justify-center items-center border font-mono'}
        >
            <div
                className={'flex flex-col w-125 min-h-[90vh] max-h-[90vh] gap-4 p-10 rounded-md shadow-xl bg-gray-100'}
            >
                <p className={'font-bold text-5xl'}>
                    {type} OKR
                </p>

                {/* AI Generate section — only for Create mode */}
                {type === 'Create' && (
                    <div className="flex flex-col gap-2 p-3 rounded-lg border border-purple-200 bg-purple-50">
                        <label className="text-sm font-semibold text-purple-700">
                            ✨ AI Generate
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={aiPrompt}
                                onChange={(e) => setAiPrompt(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !isAiLoading) handleAiGenerate();
                                }}
                                placeholder="e.g. Improve customer retention by 20%"
                                className="flex-1 px-3 py-2 border border-purple-300 rounded-md
                                    focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent
                                    placeholder:text-gray-400 text-gray-800 text-sm"
                            />
                            <button
                                onClick={handleAiGenerate}
                                disabled={isAiLoading || !aiPrompt.trim()}
                                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600
                                    text-white rounded-md font-medium text-sm
                                    hover:from-purple-700 hover:to-indigo-700
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                    transition-all duration-200 whitespace-nowrap"
                            >
                                {isAiLoading ? (
                                    <span className="flex items-center gap-1.5">
                                        <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24">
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
                        {aiError && (
                            <p className="text-xs text-red-600 mt-1">{aiError}</p>
                        )}
                    </div>
                )}

                <div className="flex flex-col item-center justify-center gap-2">
                    <label id="objective-label">Add an Objective</label>
                    <input
                        type="text"
                        className={'rounded-md  border px-3 py-2'}
                        id={'objective-input'}
                        name="objective"
                        placeholder={'Enter an Objective'}
                        value={objective}
                        onChange={(e) => {
                            setObjective(e.target.value);
                        }}
                        required={true}
                    />
                </div>

                <KeyResultForm
                    setKeyResults={setKeyResults}
                    type={type}
                    editObjectiveId={editObjectiveId}
                />

                <div className="flex-1 overflow-y-auto border rounded-md px-3 py-2 bg-white">
                    <KeyResultList
                        keyResultList={keyResults}
                        setKeyResults={setKeyResults}
                        type={type}
                    />
                </div>

                <div className={'flex gap-4 justify-center'}>
                    <button
                        className={
                            'border rounded-md px-3 py-1.5 bg-gray-700 text-white'
                        }
                        onClick={handleSubmit}
                    >
                        Submit
                    </button>
                    {
                        type === 'Create' && (
                            <button
                                className={'border rounded-md px-3 py-1 bg-gray-300'}
                                onClick={handleClear}
                            >
                                Clear All
                            </button>
                        )
                    }
                </div>
            </div>
        </div>
    );
}