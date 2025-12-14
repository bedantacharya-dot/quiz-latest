
import * as XLSX from 'xlsx';
import { Question, Difficulty } from '../types';
import { v4 as uuidv4 } from 'uuid';

// Define the expected structure for Excel rows
interface ExcelRow {
  Subject: string;
  Subsection?: string;
  Question: string;
  'Option 1': string;
  'Option 2': string;
  'Option 3': string;
  'Option 4': string;
  'Correct Answer': string;
  Difficulty?: string;
}

export const exportQuestionsToExcel = (questions: Question[]) => {
  const rows: ExcelRow[] = questions.map(q => ({
    Subject: q.subject,
    Subsection: q.subsection || '',
    Question: q.text,
    'Option 1': q.options[0] || '',
    'Option 2': q.options[1] || '',
    'Option 3': q.options[2] || '',
    'Option 4': q.options[3] || '',
    'Correct Answer': q.correctAnswer,
    Difficulty: q.difficulty
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Questions");
  
  // Create filename with date
  const date = new Date().toISOString().split('T')[0];
  XLSX.writeFile(workbook, `quiz_export_${date}.xlsx`);
};

export const parseExcelFile = (file: File): Promise<Question[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        const jsonData = XLSX.utils.sheet_to_json<ExcelRow>(worksheet);

        const questions: Question[] = jsonData.map((row): Question | null => {
            // Basic validation
            if (!row.Question || !row['Correct Answer']) return null;

            // Normalize difficulty
            let difficulty: Difficulty = 'Medium';
            const rawDiff = row.Difficulty?.trim().toLowerCase();
            if (rawDiff === 'easy') difficulty = 'Easy';
            else if (rawDiff === 'hard') difficulty = 'Hard';

            return {
                id: uuidv4(),
                subject: row.Subject || 'General',
                subsection: row.Subsection || 'General',
                text: row.Question,
                options: [
                    row['Option 1'],
                    row['Option 2'],
                    row['Option 3'],
                    row['Option 4']
                ].filter(Boolean), // Remove empty options
                correctAnswer: row['Correct Answer'],
                difficulty
            };
        }).filter((q): q is Question => q !== null);

        resolve(questions);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};
