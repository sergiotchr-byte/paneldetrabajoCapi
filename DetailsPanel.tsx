import React, { useState, useEffect } from 'react';
import { Student, MissingTask, MessageType } from '../types';
import TaskHistoryItem from './TaskHistoryItem';

interface DetailsPanelProps {
  student: Student | null;
  tasks: MissingTask[];
  onAddTask: (task: Omit<MissingTask, 'id' | 'timestamp'>) => void;
  onUpdateTask: (id: string, updates: { date: string, taskName: string }) => void;
  onDeleteTask: (id: string) => void;
  setMessage: (text: string, type: MessageType) => void;
}

const DetailsPanel: React.FC<DetailsPanelProps> = ({ student, tasks, onAddTask, onUpdateTask, onDeleteTask, setMessage }) => {
  const [taskDate, setTaskDate] = useState(new Date().toISOString().split('T')[0]);
  const [taskName, setTaskName] = useState('');

  const [delayAlert, setDelayAlert] = useState<{ show: boolean, message: string }>({ show: false, message: '' });

  useEffect(() => {
    if (!student) {
      setDelayAlert({ show: false, message: '' });
      return;
    }

    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    twoDaysAgo.setHours(0, 0, 0, 0);

    const delayedTasks = tasks.filter(t => new Date(t.date) < twoDaysAgo);

    if (delayedTasks.length >= 2) {
      setDelayAlert({
        show: true,
        message: `ALERTA CRÍTICA: El alumno tiene ${delayedTasks.length} tareas pendientes con fecha de entrega de hace dos o más días. Se recomienda contacto urgente.`,
      });
    } else {
      setDelayAlert({ show: false, message: '' });
    }
  }, [student, tasks]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!student || !taskDate || !taskName.trim()) {
      alert("Por favor, completa todos los campos.");
      return;
    }
    onAddTask({
      studentId: student.id,
      date: taskDate,
      taskName: taskName.trim(),
    });
    setTaskName('');
    setMessage(`Tarea pendiente registrada para ${student.name}.`, MessageType.Success);
  };
  
  const handleUpdateTask = (id: string, updates: { date: string; taskName: string }) => {
    onUpdateTask(id, updates);
    setMessage('Tarea actualizada correctamente.', MessageType.Success);
  };

  const handleDeleteTask = (id: string) => {
    onDeleteTask(id);
    setMessage('Tarea eliminada correctamente.', MessageType.Success);
  };

  if (!student) {
    return (
      <div className="bg-[#252526] p-5 rounded-md shadow-lg h-full">
        <h2 className="text-xl border-b-2 border-[#333333] pb-2 mb-4 flex items-center gap-3"><i className="fas fa-user-tag"></i> Alumno Seleccionado</h2>
        <p className="text-center text-[#cccccc] mt-10">Selecciona un alumno de la lista para ver sus detalles.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#252526] p-5 rounded-md shadow-lg h-full flex flex-col">
      <h2 className="text-xl border-b-2 border-[#333333] pb-2 mb-4 flex items-center gap-3"><i className="fas fa-user-tag"></i> Alumno Seleccionado</h2>
      
      <div>
        <h3 className="text-lg font-bold text-amber-400">{student.name}</h3>
        <p className="text-sm text-gray-400 break-all"><i className="fas fa-at mr-2"></i>{student.email}</p>
        <div className="mt-3 p-3 bg-[#333333] rounded-md max-h-24 overflow-y-auto">
          <h4 className="text-sm font-semibold mb-1">Otros Datos:</h4>
          {Object.entries(student.rawData).map(([key, value]) => (
            <small key={key} className="block text-[#cccccc] text-xs truncate">
              <span className="font-semibold">{key}:</span> {String(value)}
            </small>
          ))}
        </div>
      </div>

      {delayAlert.show && (
         <div className="mt-4 p-4 bg-red-900/50 border-2 border-[#cc3300] text-[#cc3300] rounded-md flex items-start gap-3">
            <i className="fas fa-exclamation-triangle mt-1 text-lg"></i>
            <p className="font-bold text-sm">{delayAlert.message}</p>
        </div>
      )}

      <hr className="border-[#333333] my-5" />

      <div>
        <h3 className="text-lg font-semibold flex items-center gap-2 mb-3"><i className="fas fa-calendar-times"></i> Registrar Tarea NO Realizada</h3>
        <form onSubmit={handleSubmit}>
          <label htmlFor="task-date" className="block text-sm mb-1">Fecha de la Tarea:</label>
          <input type="date" id="task-date" value={taskDate} onChange={e => setTaskDate(e.target.value)} required className="w-full p-2 mb-3 border border-[#333333] bg-[#1e1e1e] text-white rounded-md" />
          <label htmlFor="task-name" className="block text-sm mb-1">Descripción de la Tarea/Asignatura:</label>
          <textarea id="task-name" value={taskName} onChange={e => setTaskName(e.target.value)} rows={3} required placeholder="Ej: Matemáticas: Ejercicios..." className="w-full p-2 mb-3 border border-[#333333] bg-[#1e1e1e] text-white rounded-md"></textarea>
          <button type="submit" className="bg-[#ff9800] text-[#1e1e1e] hover:bg-amber-500 w-full px-4 py-2 font-bold rounded-md flex items-center justify-center gap-2 transition-colors">
            <i className="fas fa-plus-circle"></i> Añadir Tarea Pendiente
          </button>
        </form>
      </div>

      <hr className="border-[#333333] my-5" />

      <div className="flex-grow flex flex-col min-h-0">
        <h3 className="text-lg font-semibold flex items-center gap-2 mb-3"><i className="fas fa-history"></i> Historial de Tareas Pendientes</h3>
        <div className="overflow-y-auto flex-grow pr-2">
          {tasks.length === 0 ? (
            <p className="text-[#cccccc] text-center mt-4">No hay tareas pendientes registradas.</p>
          ) : (
            tasks.map(task => (
              <TaskHistoryItem
                key={task.id}
                task={task}
                onUpdate={handleUpdateTask}
                onDelete={handleDeleteTask}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default DetailsPanel;