// data get whole
// create whole okr
// create individual keyresult
// delete keyresult
// delte objective
// update objective
// update progress of key result

import { createContext, useContext } from "react";
import type { KeyResultType, ObjectiveKeyResultType } from "../types/okr_types";

type ObjectiveKeyResultContextType = {
  objectiveKeyResults: ObjectiveKeyResultType[],
  getObjectiveKeyResults: () => Promise<void>,
  createObjectiveKeyResult: (objectiveKeyResult: Pick<ObjectiveKeyResultType, 'title' | 'keyResults'>) => Promise<void>,
  createKeyResult: (keyResult: Omit<KeyResultType, 'id'>) => Promise<KeyResultType | undefined>,
  deleteObjectiveKeyResult: (id: string) => Promise<void>,
  deleteKeyResult: (id: string, objectiveId: string) => Promise<void>,
  updateObjective: (id: string, objectiveKeyResult: Partial<ObjectiveKeyResultType>) => Promise<void>,
  updateKeyResult: (keyResult: Partial<KeyResultType>) => void,
}

export const ObjectiveKeyResultContext = createContext<ObjectiveKeyResultContextType | undefined>(undefined);

export const useObjectiveKeyResults = () => {
  const context = useContext(ObjectiveKeyResultContext);

  if (!context) {
    throw new Error("useObjectiveKeyResults must be used within a ObjectiveKeyResultProvider");
  }

  return context;
};