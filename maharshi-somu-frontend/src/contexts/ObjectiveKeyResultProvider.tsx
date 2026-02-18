import { useState, useCallback, useMemo } from "react"
import type { KeyResultType, ObjectiveKeyResultType } from "../types/okr_types"
import { ObjectiveKeyResultContext } from "./ObjectiveKeyResultContext";

const ObjectiveKeyResultProvider = ({ children }: { children: React.ReactNode }) => {

  const [objectiveKeyResults, setObjectiveKeyResults] = useState<ObjectiveKeyResultType[]>([]);

  const getObjectiveKeyResults = useCallback(async () => {
    try {
      console.log("getObjectiveKeyResults called")
      const response = await fetch('http://localhost:3000/objectives');
      const data = await response.json();
      console.log("data", data)
      setObjectiveKeyResults(data);
    } catch (error) {
      console.error('Error getting objective-key-result:', error);
    }
  }, []);

  const createObjectiveKeyResult = async (objectiveKeyResult: Pick<ObjectiveKeyResultType, 'title' | 'keyResults'>) => {
    try {
      await fetch('http://localhost:3000/objectives/with-key-results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: objectiveKeyResult.title,
          keyResults: objectiveKeyResult.keyResults.map((keyResult: KeyResultType) => ({
            description: keyResult.description,
            progress: keyResult.progress,
          })),
        }),
      });
      getObjectiveKeyResults();
    } catch (error) {
      alert('Error creating objective-key-result');
      console.error('Error creating objective-key-result:', error);
    }
  };

  const createKeyResult = async (keyResult: Omit<KeyResultType, 'id'>) => {
    try {
      const response = await fetch(`http://localhost:3000/objectives/${keyResult.objectiveId}/key-results`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description: keyResult.description,
          progress: keyResult.progress,
        }),
      });
      const data = await response.json() as KeyResultType;
      console.log("data", data)
      getObjectiveKeyResults();
      return data;
    } catch (error) {
      alert('Error creating key-result');
      console.error('Error creating key-result:', error);
    }
  };

  const deleteObjectiveKeyResult = async (id: string) => {
    try {
      await fetch(`http://localhost:3000/objectives/${id}`, {
        method: 'DELETE',
      });
      getObjectiveKeyResults();
    } catch (error) {
      console.error('Error deleting objective-key-result:', error);
    }
  };

  const deleteKeyResult = async (id: string, objectiveId: string) => {
    try {
      await fetch(`http://localhost:3000/objectives/${objectiveId}/key-results/${id}`, {
        method: 'DELETE',
      });
      getObjectiveKeyResults();
    } catch (error) {
      alert('Error deleting key-result');
      console.error('Error deleting key-result:', error);
    }
  };

  const updateObjective = async (id: string, objectiveKeyResult: Partial<ObjectiveKeyResultType>) => {
    try {
      await fetch(`http://localhost:3000/objectives/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: objectiveKeyResult.title,
        }),
      });
      getObjectiveKeyResults();
    } catch (error) {
      console.error('Error updating objective:', error);
    }
  };

  const updateKeyResult = async (keyResult: Partial<KeyResultType>) => {
    try {
      await fetch(`http://localhost:3000/objectives/${keyResult.objectiveId}/key-results/${keyResult.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description: keyResult.description,
          progress: keyResult.progress,
        }),
      });
      getObjectiveKeyResults();
    } catch (error) {
      console.error('Error updating key-result:', error);
    }
  };

  const contextValue = useMemo(() => ({
    objectiveKeyResults,
    getObjectiveKeyResults,
    createObjectiveKeyResult,
    createKeyResult,
    deleteObjectiveKeyResult,
    deleteKeyResult,
    updateObjective,
    updateKeyResult,
  }), [objectiveKeyResults, getObjectiveKeyResults, createObjectiveKeyResult, createKeyResult, deleteObjectiveKeyResult, deleteKeyResult, updateObjective, updateKeyResult]);

  return (
    <ObjectiveKeyResultContext.Provider value={contextValue}>
      {children}
    </ObjectiveKeyResultContext.Provider>
  )
}

export default ObjectiveKeyResultProvider;