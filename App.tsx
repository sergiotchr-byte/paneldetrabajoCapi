import React, { useState, useMemo } from 'react';
import Header from './components/Header';
import MainPanel from './components/MainPanel';
import DetailsPanel from './components/DetailsPanel';
import { Student, MissingTask, MessageType } from './types';
import { useAppData } from './hooks/useAppData';
import Message from './components/Message';

const App: React.FC = () => {
  const {
    students,
    missingTasks,
    loadStudents,
    addMissingTask,
    updateMissingTask,
    deleteMissingTask,
    clearAllData,
    exportData,
    importData,
  } = useAppData();
  
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string, type: MessageType } | null>({ text: 'Esperando archivo o datos para cargar.', type: MessageType.Info });

  const selectedStudent = useMemo(() => {
    return students.find(s => s.id === selectedStudentId) || null;
  }, [students, selectedStudentId]);

  const selectedStudentTasks = useMemo(() => {
    if (!selectedStudentId) return [];
    return missingTasks
      .filter(t => t.studentId === selectedStudentId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [missingTasks, selectedStudentId]);

  const handleSetMessage = (text: string, type: MessageType) => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };
  
  const handleSelectStudent = (studentId: string | null) => {
    setSelectedStudentId(studentId);
  }

  const handleClearAllData = () => {
    if (window.confirm("¿Estás seguro de que quieres ELIMINAR TODOS los datos de alumnos y tareas pendientes? Esta acción es IRREVERSIBLE.")) {
        clearAllData();
        setSelectedStudentId(null);
        handleSetMessage('Todos los datos han sido eliminados.', MessageType.Success);
    }
  };


  return (
    <div className="flex flex-col min-h-screen text-[#f0f0f0] font-sans">
      <Header 
        onExport={exportData} 
        onImport={importData} 
        onClear={handleClearAllData} 
        setMessage={handleSetMessage}
      />
      <main className="flex-grow p-2 sm:p-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <MainPanel
            students={students}
            missingTasks={missingTasks}
            selectedStudentId={selectedStudentId}
            onSelectStudent={handleSelectStudent}
            onLoadStudents={loadStudents}
            message={message}
            setMessage={handleSetMessage}
          />
        </div>
        <div className="lg:col-span-1">
          <DetailsPanel
            student={selectedStudent}
            tasks={selectedStudentTasks}
            onAddTask={addMissingTask}
            onUpdateTask={updateMissingTask}
            onDeleteTask={deleteMissingTask}
            setMessage={handleSetMessage}
          />
        </div>
      </main>
      <footer className="bg-[#252526] text-[#cccccc] p-3 text-center text-xs border-t border-[#333333]">
        <p><strong>Aviso de Privacidad:</strong> Todos los datos se almacenan <strong>únicamente en tu navegador</strong> (localStorage). El botón "Enviar Correo" utiliza un enlace directo a Gmail para componer el mensaje.</p>
      </footer>
    </div>
  );
};

export default App;