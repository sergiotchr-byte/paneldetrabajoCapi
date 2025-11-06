
import React, { useRef } from 'react';
import { MessageType } from '../types';

interface HeaderProps {
  onExport: () => void;
  onImport: (file: File) => Promise<boolean>;
  onClear: () => void;
  setMessage: (text: string, type: MessageType) => void;
}

const Header: React.FC<HeaderProps> = ({ onExport, onImport, onClear, setMessage }) => {
  const importFileRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    importFileRef.current?.click();
  };
  
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const success = await onImport(file);
      if (success) {
        setMessage('Datos importados correctamente.', MessageType.Success);
      } else {
        setMessage('Error al importar. Archivo JSON no válido o corrupto.', MessageType.Error);
      }
      if (importFileRef.current) {
        importFileRef.current.value = ""; // Reset file input
      }
    }
  };

  return (
    <header className="bg-[#252526] p-4 shadow-lg flex flex-wrap justify-between items-center gap-4">
      <h1 className="text-xl sm:text-2xl text-[#ff9800] font-bold flex items-center gap-3">
        <i className="fas fa-book-reader"></i>
        <span>Panel de Tareas Pendientes</span>
      </h1>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={onExport}
          className="bg-[#333333] text-[#cccccc] hover:bg-[#444444] px-3 py-2 text-sm rounded-md flex items-center gap-2 transition-colors"
        >
          <i className="fas fa-file-export"></i>
          Exportar JSON
        </button>
        <input
          type="file"
          ref={importFileRef}
          className="hidden"
          accept=".json"
          onChange={handleFileChange}
        />
        <button
          onClick={handleImportClick}
          className="bg-[#333333] text-[#cccccc] hover:bg-[#444444] px-3 py-2 text-sm rounded-md flex items-center gap-2 transition-colors"
        >
          <i className="fas fa-file-import"></i>
          Importar JSON
        </button>
        <button
          onClick={onClear}
          className="bg-[#cc0000] text-white hover:bg-red-700 px-3 py-2 text-sm rounded-md flex items-center gap-2 transition-colors"
        >
          <i className="fas fa-trash"></i>
          Limpiar TODO
        </button>
      </div>
    </header>
  );
};

export default Header;
