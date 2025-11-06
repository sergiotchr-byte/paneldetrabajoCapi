import { useState, useEffect, useCallback } from 'react';
import { Student, MissingTask, AppData } from '../types';
import { importJson } from '../services/fileHandler';

const STORAGE_KEY = 'homework_tracker_v1';

export const useAppData = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [missingTasks, setMissingTasks] = useState<MissingTask[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load data from localStorage on initial mount
  useEffect(() => {
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (storedData) {
      try {
        const data: AppData = JSON.parse(storedData);
        setStudents(data.students || []);
        setMissingTasks(data.missingTasks || []);
      } catch (e) {
        console.error("Error loading/parsing data from localStorage:", e);
        // If loading fails, we still want to initialize so saving can begin for new data
      }
    }
    setIsInitialized(true);
  }, []); // Runs only once on mount

  // Save data to localStorage whenever it changes, but only after initialization
  useEffect(() => {
    if (isInitialized) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ students, missingTasks }));
      } catch (e) {
        console.error("Error saving to localStorage:", e);
        alert("Error al guardar los datos. El almacenamiento puede estar lleno.");
      }
    }
  }, [students, missingTasks, isInitialized]);

  const loadStudents = useCallback((newStudents: Student[]) => {
    setStudents(newStudents);
  }, []);
  
  const addMissingTask = useCallback((task: Omit<MissingTask, 'id' | 'timestamp'>) => {
    const newTask: MissingTask = {
      ...task,
      id: `t-${Date.now()}`,
      timestamp: Date.now(),
    };
    setMissingTasks(prevTasks => [...prevTasks, newTask]);
  }, []);

  const updateMissingTask = useCallback((taskId: string, updates: Partial<Omit<MissingTask, 'id' | 'studentId' | 'timestamp'>>) => {
    setMissingTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === taskId ? { ...task, ...updates, timestamp: Date.now() } : task
      )
    );
  }, []);

  const deleteMissingTask = useCallback((taskId: string) => {
    setMissingTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
  }, []);

  const clearAllData = useCallback(() => {
    setStudents([]);
    setMissingTasks([]);
  }, []);
  
  const exportData = useCallback(() => {
    const dataToExport = { students, missingTasks, timestamp: new Date().toISOString() };
    const jsonString = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tareas_pendientes_export_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [students, missingTasks]);

  const importData = useCallback(async (file: File): Promise<boolean> => {
    try {
      const imported = await importJson(file);
      if (imported.students && imported.missingTasks) {
        setStudents(imported.students);
        setMissingTasks(imported.missingTasks);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Import error:", error);
      return false;
    }
  }, []);

  return { students, missingTasks, loadStudents, addMissingTask, updateMissingTask, deleteMissingTask, clearAllData, exportData, importData };
};
