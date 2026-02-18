import { useContext } from "react";
import type { ObjectiveKeyResultType, KeyResultType } from "../types/okr_types";
import { ObjectiveKeyResultContext } from "../contexts/ObjectiveKeyResultContext";

interface OkrListProps {
  objectiveKeyResults: ObjectiveKeyResultType[];
  onEdit: (objectiveId: string, objective: string, keyResults: KeyResultType[]) => void;
}

export default function OkrList({ objectiveKeyResults, onEdit }: OkrListProps) {

  const { deleteObjectiveKeyResult } = useContext(ObjectiveKeyResultContext);

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this OKR?")) {
      deleteObjectiveKeyResult(id);
    }
  };

  return (
    <div className={'my-5 flex flex-col items-center gap-3 w-full'}>
      {objectiveKeyResults.map((objectiveKeyResult) => {
        return (
          <div
            key={objectiveKeyResult.id}
            className="w-full max-w-120 rounded-lg bg-gray-50 p-5 shadow-md">
            <div className="flex flex-row justify-between ">
              <h2 className="text-2xl font-bold text-gray-900">
                {objectiveKeyResult.title}
              </h2>
              <div className="flex gap-3 text-m text-gray-600 ">
                <button
                  onClick={() => {
                    onEdit(
                      objectiveKeyResult.id,
                      objectiveKeyResult.title,
                      objectiveKeyResult.keyResults
                    );
                  }}
                  className="text-blue-600 hover:text-blue-800 cursor-pointer"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    handleDelete(objectiveKeyResult.id);
                  }}
                  className="text-red-600 hover:text-red-800 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>

            <div>
              <KeyResults keyResults={objectiveKeyResult.keyResults} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// on cehckbox strike the text and update the progress by calling function
function KeyResults({ keyResults }: { keyResults: KeyResultType[] }) {

  const { updateKeyResult } = useContext(ObjectiveKeyResultContext);

  const handleCheckboxChange = (id: string, progress: number) => {
    updateKeyResult({
      id,
      progress,
    });
  };

  return (
    <div className="mt-3 space-y-2 pr-1">
      {keyResults.map((keyResult) => (
        <div
          key={keyResult.id}
          className="flex items-center gap-3 rounded-md bg-white px-3 py-2 shadow-sm border">
          <input
            type="checkbox"
            className="h-4 w-4 accent-blue-600"
            checked={keyResult.progress === 100}
            onChange={() => {
              handleCheckboxChange(keyResult.id, keyResult.progress === 100 ? 0 : 100);
            }}
          />

          <span className={`flex-1 text-m text-gray-800 ${keyResult.progress === 100 ? 'line-through' : ''}`}>
            {keyResult.description}
          </span>

          <span className="text-m font-medium text-gray-600">
            {keyResult.progress}%
          </span>
        </div>
      ))}
    </div>
  );
}
