import { useObjectiveKeyResults } from '../contexts/ObjectiveKeyResultContext.tsx';
import type { KeyResultType } from '../types/okr_types.ts';
import type { Dispatch, SetStateAction } from 'react';

const KeyResultList = ({ keyResultList, setKeyResults, type }: { keyResultList: KeyResultType[], setKeyResults: Dispatch<SetStateAction<KeyResultType[]>>, type: 'Create' | 'Edit' }) => {

    const { deleteKeyResult } = useObjectiveKeyResults();

    const handleDelete = (id: string, objectiveId: string) => {
        if (type === 'Edit') {
            deleteKeyResult(id, objectiveId);
        }
        setKeyResults(prevKeyResults => prevKeyResults.filter(kr => kr.id !== id));
    }

    return (
        <ul className={'divide-y divide-gray-500'}>
            {keyResultList.map((keyResult: KeyResultType) => (
                <li key={keyResult.id}>
                    <div className={'flex gap-4'}>
                        <div>
                            <p>
                                Key Result Description is :{' '}
                                {keyResult.description}
                            </p>
                            <p>
                                Key Result Progress is :{' '}
                                {keyResult.progress + '%'}
                            </p>
                        </div>
                        <button
                            type="button"
                            className={
                                'ml-auto text-red-500 hover:text-red-700 px-2 py-2'
                            }
                            onClick={() => {
                                handleDelete(keyResult.id, keyResult.objectiveId || '');
                            }}
                        >
                            Remove
                        </button>
                    </div>
                </li>
            ))}
        </ul>
    );
};

export default KeyResultList;
