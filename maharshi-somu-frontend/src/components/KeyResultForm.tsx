import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { KeyResultType } from "../types/okr_types";
import { useObjectiveKeyResults } from "../contexts/ObjectiveKeyResultContext";


const KeyResultForm = ({ setKeyResults, type, editObjectiveId }: { setKeyResults: Dispatch<SetStateAction<KeyResultType[]>>, type: 'Create' | 'Edit', editObjectiveId?: string }) => {

    const [keyResult, setKeyResult] = useState<Pick<KeyResultType, 'description' | 'progress'>>({
        description: '',
        progress: 0,
    });

    const { createKeyResult } = useObjectiveKeyResults();

    const handleAddKeyResult = async () => {
        // check description should not be empty and progress should be between 0 and 100
        if (keyResult.description === '' || keyResult.progress < 0 || keyResult.progress > 100) {
            alert('Please enter a valid key result');
            return;
        }
        if (type === 'Edit') {
            const response = await createKeyResult({
                description: keyResult.description,
                progress: 0,
                objectiveId: editObjectiveId || '',
            })
            if (response === undefined) {
                alert('Error adding key result');
                return;
            }
            setKeyResults(prevKeyResults => [...prevKeyResults, response]);
            return;
        }
        setKeyResults(prevKeyResults => [...prevKeyResults, {
            ...keyResult,
            id: crypto.randomUUID(),
            objectiveId: '',
        }]);
    };

    return (
        <>
            <div className="flex flex-col item-center gap-2">
                <label id="keyResult-label">Add Key Results</label>
                <input
                    type="text"
                    className={'rounded-md border px-3 py-2'}
                    id={'keyResult-description'}
                    name="description"
                    placeholder="Description"
                    value={keyResult.description}
                    onChange={(e) => {
                        setKeyResult({
                            ...keyResult,
                            description: e.target.value,
                        });
                    }}
                />
                <input
                    type="number"
                    className={'rounded-md border px-3 py-2'}
                    id={'keyResult-Progress'}
                    name="progress"
                    min={0}
                    max={100}
                    placeholder="Progress"
                    value={keyResult.progress}
                    onChange={(e) => {
                        setKeyResult({
                            ...keyResult,
                            progress: parseInt(e.target.value, 10),
                        });
                    }}
                />
            </div>

            <div className={'flex flex-col justify-center'}>
                <button
                    className={'ml-auto text-blue-500 hover:text-blue-700'}
                    type="button"
                    onClick={handleAddKeyResult}
                >
                    Add new Key Result
                </button>
            </div>
        </>
    );
};

export default KeyResultForm;
