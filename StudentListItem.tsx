
import React from 'react';
import { Student, MissingTask, MessageType } from '../types';
import { generateWeeklyPdfForStudent, openGmailLink } from '../services/fileHandler';

interface StudentListItemProps {
  student: Student;
  taskCount: number;
  isSelected: boolean;
  onSelect: (id: string) => void;
  missingTasks: MissingTask[];
  setMessage: (text: string, type: MessageType) => void;
}

const StudentListItem: React.FC<StudentListItemProps> = ({ student, taskCount, isSelected, onSelect, missingTasks, setMessage }) => {

  const handleGeneratePdf = (e: React.MouseEvent) => {
    e.stopPropagation();
    const today = new Date();
    const lastWeek = new Date(new Date().setDate(today.getDate() - 7));
    const weeklyTasks = missingTasks.filter(t => t.studentId === student.id && new Date(t.date) >= lastWeek);
    
    generateWeeklyPdfForStudent(student, weeklyTasks);
    if(weeklyTasks.length > 0) {
      setMessage(`PDF generado para ${student.name}.`, MessageType.Success);
    }
  };

  const handleSendEmail = (e: React.MouseEvent) => {
    e.stopPropagation();
    const studentTasks = missingTasks.filter(t => t.studentId === student.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    openGmailLink(student, studentTasks);
  };

  const itemClasses = `
    p-3 mb-2 rounded-md cursor-pointer transition-all duration-200
    flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3
    ${isSelected ? 'bg-[#444444] border-l-4 border-[#ff9800]' : 'bg-[#333333] hover:bg-[#3a3a3a] border-l-4 border-transparent'}
  `;

  return (
    <li className={itemClasses} onClick={() => onSelect(student.id)}>
      <div className="flex-grow">
        <span className="font-bold text-white block">{student.name}</span>
        <span className={`text-sm ${taskCount > 0 ? 'text-amber-400' : 'text-gray-400'}`}>
          {taskCount} Tarea(s) Pendiente(s)
        </span>
        <span className="text-xs text-gray-500 block break-all"><i className="fas fa-envelope mr-1"></i> {student.email}</span>
      </div>
      <div className="flex flex-wrap gap-2 self-start sm:self-center">
        <button onClick={handleGeneratePdf} title="Generar PDF Semanal" className="bg-[#ff9800] text-[#1e1e1e] hover:bg-amber-500 text-xs px-2 py-1 rounded flex items-center gap-1 transition-colors">
          <i className="fas fa-file-pdf"></i> PDF
        </button>
        <button onClick={handleSendEmail} title="Enviar Correo de Resumen (Gmail)" className="bg-[#333333] text-[#cccccc] hover:bg-[#444444] text-xs px-2 py-1 rounded flex items-center gap-1 transition-colors">
          <i className="fas fa-paper-plane"></i> Correo
        </button>
      </div>
    </li>
  );
};

export default StudentListItem;
