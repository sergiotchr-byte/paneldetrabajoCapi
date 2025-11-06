
import { Student, MissingTask, AppData } from '../types';

export const parseExcelFile = (file: File): Promise<{ headers: string[], data: any[][] }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonRows: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" });
        
        if (jsonRows.length === 0) {
          reject(new Error("El archivo Excel está vacío."));
          return;
        }

        const headers = jsonRows[0].map((header, index) => String(header).trim() || `Columna ${index + 1}`);
        const rows = jsonRows.slice(1).filter(row => row.some(cell => String(cell).trim() !== ""));
        
        resolve({ headers, data: rows });
      } catch (err) {
        reject(new Error("Error al leer el archivo. Asegúrate de que sea un formato .xlsx o .xls válido."));
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};

export const generateWeeklyPdfForStudent = (student: Student, tasks: MissingTask[]) => {
    if (tasks.length === 0) {
        alert(`¡Felicidades! ${student.name} ha entregado todas las tareas en los últimos 7 días.`);
        return;
    }

    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    let y = 15;
    const lineHeight = 7;
    const maxLineWidth = 180;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(`Reporte Semanal de Tareas Pendientes: ${student.name}`, 10, y);
    y += lineHeight;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Email: ${student.email}`, 10, y);
    y += lineHeight * 1.5;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`Tareas No Entregadas (Últimos 7 días):`, 10, y);
    y += lineHeight;

    tasks.forEach((task, index) => {
        if (y > 270) { 
            doc.addPage();
            y = 15;
        }
        doc.setDrawColor(200);
        doc.line(10, y - 2, 200, y - 2);
        y += 5;

        doc.setFont('helvetica', 'normal');
        const date = new Date(task.date).toLocaleDateString('es-ES', { timeZone: 'UTC' });
        doc.text(`[${index + 1}] Fecha de Entrega: ${date}`, 10, y);
        y += lineHeight;

        doc.setFontSize(10);
        const desc = `Tarea: ${task.taskName}`;
        const splitText = doc.splitTextToSize(desc, maxLineWidth);
        doc.text(splitText, 10, y);
        y += splitText.length * 5 + 5;
    });

    doc.save(`Reporte_Tareas_${student.name.replace(/\s/g, '_')}_Semanal.pdf`);
};

export const generateEmailBody = (studentName: string, tasks: MissingTask[]): string => {
    const SENDER_EMAIL = 'sergiotchr@gmail.com'; // As per original code
    const recentTasks = tasks.slice(0, 5);

    let body = `Estimados(as) Tutores de ${studentName},\n\n`;
    
    if (recentTasks.length > 0) {
        body += `Hemos detectado que ${studentName} tiene ${tasks.length} tarea(s) pendiente(s). A continuación, las más recientes:\n\n`;
        recentTasks.forEach(t => { 
            const date = new Date(t.date).toLocaleDateString('es-ES', { timeZone: 'UTC' });
            body += `* [Fecha Límite: ${date}]: ${t.taskName}\n`;
        });
        body += `\nSolicitamos su apoyo para asegurar la entrega de estas tareas.\n\n`;
    } else {
        body += `Este correo es un seguimiento de rutina. Nos complace informar que no se han registrado tareas pendientes para ${studentName}.\n\n`;
    }
    
    body += `Saludos cordiales,\n${SENDER_EMAIL}`;
    return body;
};

export const openGmailLink = (student: Student, tasks: MissingTask[]) => {
    const SENDER_EMAIL = 'sergiotchr@gmail.com';
    const subject = `Seguimiento de Tareas Pendientes: ${student.name}`;
    const body = generateEmailBody(student.name, tasks);
    
    const encodedBody = encodeURIComponent(body);
    const encodedSubject = encodeURIComponent(subject);
    const encodedRecipient = encodeURIComponent(student.email);
    const encodedSender = encodeURIComponent(SENDER_EMAIL);
    
    const gmailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodedRecipient}&su=${encodedSubject}&body=${encodedBody}&from=${encodedSender}`;
    
    window.open(gmailLink, '_blank');
};


export const importJson = (file: File): Promise<AppData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = e.target?.result;
        if (typeof result !== 'string') {
          throw new Error("File could not be read as text.");
        }
        const imported = JSON.parse(result);
        if (imported.students && imported.missingTasks) {
          resolve(imported);
        } else {
          throw new Error("Estructura de JSON no válida.");
        }
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsText(file);
  });
};
