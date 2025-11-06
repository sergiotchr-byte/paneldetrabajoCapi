
export interface Student {
  id: string;
  name: string;
  email: string;
  rawData: Record<string, any>;
}

export interface MissingTask {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  taskName: string;
  timestamp: number;
}

export interface AppData {
  students: Student[];
  missingTasks: MissingTask[];
}

export enum MessageType {
  Info = 'info',
  Success = 'success',
  Error = 'error',
  Warning = 'warning',
}
