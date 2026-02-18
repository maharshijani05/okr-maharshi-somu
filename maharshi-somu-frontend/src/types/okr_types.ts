export type KeyResultType = {
   id: string;
   description: string;
   progress: number;
   objectiveId: string,
};

export type ObjectiveKeyResultType = {
   id: string;
   title: string;
   created_at: string;
   keyResults: KeyResultType[];
};
