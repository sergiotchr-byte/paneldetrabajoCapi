
import React, { useState, useMemo } from 'react';
import { Student, MissingTask, MessageType } from '../types';
import { parseExcelFile, generateWeeklyPdfForStudent } from '../services/fileHandler';
import StudentListItem from './StudentListItem';
import Message from './Message';

interface MainPanelProps {
  students: Student[];
  missingTasks: MissingTask[];
  selectedStudentId: string | null;
  onSelectStudent: (id: string) => void;
  onLoadStudents: (students: Student[]) => void;
  message: { text: string, type: MessageType } | null;
  setMessage: (text: string, type: MessageType) => void;
}

const MainPanel: React.FC<MainPanelProps> = ({ students, missingTasks, selectedStudentId, onSelectStudent, onLoadStudents, message, setMessage }) => {
  const [showMapping, setShowMapping] = useState(false);
  const [excelData, setExcelData] = useState<{ headers: string[], data: any[][] }>({ headers: [], data: [] });
  const [mapping, setMapping] = useState({ name: '', email: '' });
  const [mapMessage, setMapMessage] = useState<{ text: string, type: MessageType } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const { headers, data } = await parseExcelFile(file);
      setExcelData({ headers, data });
      autoDetectFields(headers, data);
      setShowMapping(true);
      setMessage(`Archivo "${file.name}" cargado. Por favor, confirma el mapeo.`, MessageType.Info);
    } catch (error: any) {
      setMessage(error.message, MessageType.Error);
      setShowMapping(false);
    }
  };

  const autoDetectFields = (headers: string[], data: any[][]) => {
    let newMapping = { name: '', email: '' };
    const emailColIndex = headers.findIndex((h, i) => data.slice(0, 10).some(row => String(row[i]).includes('@')));
    if (emailColIndex !== -1) newMapping.email = headers[emailColIndex];

    const nameKeywords = ['nombre', 'alumno', 'student', 'name', 'estudiante', 'familia'];
    const nameColIndex = headers.findIndex(h => nameKeywords.some(kw => h.toLowerCase().includes(kw)));
    if (nameColIndex !== -1) newMapping.name = headers[nameColIndex];
    else if (headers.length > 0) newMapping.name = headers[0] !== newMapping.email ? headers[0] : (headers[1] || '');
    
    setMapping(newMapping);
    if(newMapping.name && newMapping.email) {
      setMapMessage({ text: `Detección automática: Nombre = ${newMapping.name}, Email = ${newMapping.email}. Revisa y confirma.`, type: MessageType.Success });
    } else {
       setMapMessage({ text: 'No se pudo detectar el Nombre o Email. Por favor, selecciona las columnas manualmente.', type: MessageType.Warning });
    }
  };
  
  const handleConfirmMapping = () => {
    if (!mapping.name || !mapping.email) {
      setMapMessage({ text: 'Debes seleccionar las columnas de Nombre y Email.', type: MessageType.Error });
      return;
    }
    
    const nameIndex = excelData.headers.indexOf(mapping.name);
    const emailIndex = excelData.headers.indexOf(mapping.email);
    
    const newStudents: Student[] = excelData.data.map((row, index) => {
      const name = String(row[nameIndex]).trim();
      const email = String(row[emailIndex]).trim();
      return {
        id: `s-${Date.now()}-${index}`,
        name,
        email,
        rawData: excelData.headers.reduce((acc, header, i) => ({ ...acc, [header]: row[i] }), {})
      };
    }).filter(s => s.name && s.email && s.email.includes('@'));

    if (newStudents.length > 0) {
      onLoadStudents(newStudents);
      setShowMapping(false);
      setMessage(`Mapeo exitoso. ${newStudents.length} alumnos creados.`, MessageType.Success);
    } else {
      setMapMessage({ text: 'No se pudieron crear alumnos. Revisa el Excel y el mapeo.', type: MessageType.Error });
    }
  };

  const filteredStudents = useMemo(() => {
    return students.filter(student =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [students, searchTerm]);

  const generateAllPdfs = () => {
    const studentsWithPendingTasks = students.filter(s => 
        missingTasks.some(t => {
            if (t.studentId !== s.id) return false;
            const today = new Date();
            const lastWeek = new Date(today.setDate(today.getDate() - 7));
            return new Date(t.date) >= lastWeek;
        })
    );

    if (studentsWithPendingTasks.length === 0) {
        alert("¡Excelente! Ningún alumno tiene tareas pendientes registradas en los últimos 7 días.");
        return;
    }
    
    if (window.confirm(`Se generarán ${studentsWithPendingTasks.length} informes PDF. ¿Continuar?`)) {
        studentsWithPendingTasks.forEach(student => {
            const today = new Date();
            const lastWeek = new Date(new Date().setDate(new Date().getDate() - 7));
            const weeklyTasks = missingTasks.filter(t => t.studentId === student.id && new Date(t.date) >= lastWeek);
            generateWeeklyPdfForStudent(student, weeklyTasks);
        });
        setMessage(`${studentsWithPendingTasks.length} PDFs generados.`, MessageType.Success);
    }
  };

  return (
    <div className="bg-[#252526] p-5 rounded-md shadow-lg h-full flex flex-col">
      <h2 className="text-xl border-b-2 border-[#333333] pb-2 mb-4 flex items-center gap-3"><i className="fas fa-upload"></i> Carga y Mapeo de Datos</h2>
      <div className="mb-5 p-4 border border-dashed border-[#333333] rounded-md">
        <label htmlFor="excel-file" className="block mb-2 text-sm font-medium">Subir Archivo Excel (.xlsx, .xls):</label>
        <input type="file" id="excel-file" accept=".xlsx, .xls" onChange={handleFileUpload} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[#ff9800] file:text-[#1e1e1e] hover:file:bg-amber-500" />
        {message && <div className="mt-3"><Message type={message.type}>{message.text}</Message></div>}
      </div>

      {showMapping && (
        <div className="mb-5">
          <h3 className="text-lg font-semibold flex items-center gap-2"><i className="fas fa-columns"></i> Mapeo de Columnas</h3>
           {mapMessage && <div className="my-2"><Message type={mapMessage.type}>{mapMessage.text}</Message></div>}
          <div className="flex flex-col sm:flex-row gap-4 my-4">
            <div>
              <label className="block text-sm mb-1">Columna Nombre:</label>
              <select value={mapping.name} onChange={e => setMapping(m => ({...m, name: e.target.value}))} className="w-full p-2 border border-[#333333] bg-[#1e1e1e] text-white rounded-md">
                <option value="">-- Seleccionar --</option>
                {excelData.headers.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Columna Email:</label>
              <select value={mapping.email} onChange={e => setMapping(m => ({...m, email: e.target.value}))} className="w-full p-2 border border-[#333333] bg-[#1e1e1e] text-white rounded-md">
                <option value="">-- Seleccionar --</option>
                {excelData.headers.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
          </div>
          <button onClick={handleConfirmMapping} className="bg-[#ff9800] text-[#1e1e1e] hover:bg-amber-500 px-4 py-2 font-bold rounded-md flex items-center gap-2 transition-colors">
            <i className="fas fa-check-circle"></i> Confirmar Mapeo y Crear Alumnos
          </button>
        </div>
      )}

      <hr className="border-[#333333] my-5" />

      <h2 className="text-xl border-b-2 border-[#333333] pb-2 mb-4 flex items-center gap-3"><i className="fas fa-users"></i> Lista de Alumnos</h2>
      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <input type="text" placeholder="Buscar alumno por nombre o email..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="flex-grow w-full p-2 border border-[#333333] bg-[#1e1e1e] text-white rounded-md" />
        <button onClick={generateAllPdfs} disabled={students.length === 0} className="bg-[#ff9800] text-[#1e1e1e] hover:bg-amber-500 px-4 py-2 font-bold rounded-md flex items-center justify-center gap-2 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed">
          <i className="fas fa-file-pdf"></i> PDF Semanal (TODOS)
        </button>
      </div>
      <ul className="flex-grow overflow-y-auto pr-2">
        {students.length === 0 ? (
          <p className="text-[#cccccc] mt-3">Carga un Excel o importa datos JSON para empezar.</p>
        ) : filteredStudents.length === 0 ? (
          <p className="text-[#cccccc] mt-3">No se encontraron alumnos con el término "{searchTerm}".</p>
        ) : (
          filteredStudents.map(student => (
            <StudentListItem 
              key={student.id} 
              student={student}
              taskCount={missingTasks.filter(t => t.studentId === student.id).length}
              isSelected={student.id === selectedStudentId}
              onSelect={onSelectStudent}
              missingTasks={missingTasks}
              setMessage={setMessage}
            />
          ))
        )}
      </ul>
    </div>
  );
};

export default MainPanel;
