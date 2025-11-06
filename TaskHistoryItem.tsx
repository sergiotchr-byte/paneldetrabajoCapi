import React, { useState } from 'react';
import { MissingTask } from '../types';

interface TaskHistoryItemProps {
  task: MissingTask;
  onUpdate: (id: string, updates: { date: string; taskName: string }) => void;
  onDelete: (id: string) => void;
}

const TaskHistoryItem: React.FC<TaskHistoryItemProps> = ({ task, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedDate, setEditedDate] = useState(task.date);
  const [editedTaskName, setEditedTaskName] = useState(task.taskName);

  const handleSave = () => {
    if (editedTaskName.trim()) {
      onUpdate(task.id, { date: editedDate, taskName: editedTaskName.trim() });
      setIsEditing(false);
    } else {
      alert("La descripción de la tarea no puede estar vacía.");
    }
  };

  const handleDelete = () => {
    if (window.confirm("¿Estás seguro de que quieres eliminar esta tarea pendiente?")) {
      onDelete(task.id);
    }
  };

  if (isEditing) {
    return (
      <div className="p-3 border-l-4 border-yellow-500 mb-2 bg-[#1e1e1e] rounded-r-md">
        <div className="mb-2">
          <label className="text-xs text-gray-400 block mb-1">Fecha de Entrega:</label>
          <input
            type="date"
            value={editedDate}
            onChange={(e) => setEditedDate(e.target.value)}
            className="w-full p-1 text-sm border border-[#333333] bg-[#2a2a2a] text-white rounded-md"
          />
        </div>
        <div className="mb-3">
          <label className="text-xs text-gray-400 block mb-1">Descripción:</label>
          <textarea
            value={editedTaskName}
            onChange={(e) => setEditedTaskName(e.target.value)}
            rows={3}
            className="w-full p-1 text-sm border border-[#333333] bg-[#2a2a2a] text-white rounded-md"
          />
        </div>
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setIsEditing(false)}
            className="bg-[#333333] text-[#cccccc] hover:bg-[#444444] text-xs px-3 py-1 rounded transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="bg-green-600 text-white hover:bg-green-700 text-xs px-3 py-1 rounded transition-colors"
          >
            Guardar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div tabIndex={0} className="p-3 border-l-4 border-[#ff9800] mb-2 bg-[#1e1e1e] rounded-r-md group relative focus:outline-none focus:ring-2 focus:ring-[#ff9800]">
      <p className="text-xs text-gray-400">
        <i className="fas fa-calendar-alt mr-2"></i> 
        {new Date(task.date).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })}
      </p>
      <p className="text-sm">{task.taskName}</p>
      <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
        <button onClick={() => setIsEditing(true)} title="Editar Tarea" className="bg-[#333333] text-white hover:bg-[#444444] w-6 h-6 rounded flex items-center justify-center text-xs">
          <i className="fas fa-pencil-alt"></i>
        </button>
        <button onClick={handleDelete} title="Eliminar Tarea" className="bg-[#cc0000] text-white hover:bg-red-700 w-6 h-6 rounded flex items-center justify-center text-xs">
          <i className="fas fa-trash"></i>
        </button>
      </div>
    </div>
  );
};

export default TaskHistoryItem;
