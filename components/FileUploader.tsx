
import React, { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Employee } from '../types';

interface Props {
  onDataLoaded: (data: Employee[]) => void;
}

const FileUploader: React.FC<Props> = ({ onDataLoaded }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target?.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws) as any[];

          // Core columns needed for operation
          const coreColumns = ["NAME (ENG)", "ID#", "EMP#", "LOCATION"];
          const regionIndicators = ["SourceSheet", "AREA"];

          if (data.length > 0) {
            const firstRow = data[0];
            const hasRegion = regionIndicators.some(col => col in firstRow);
            const missingCore = coreColumns.filter(col => !(col in firstRow));

            if (missingCore.length > 0) {
              setError(`الملف يفتقر إلى الأعمدة الأساسية: ${missingCore.join(', ')}`);
              setLoading(false);
              return;
            }

            if (!hasRegion) {
              setError("يجب أن يحتوي الملف على عمود AREA أو SourceSheet لتحديد المنطقة.");
              setLoading(false);
              return;
            }
          } else {
            setError("الملف فارغ أو لا يحتوي على بيانات صالحة.");
            setLoading(false);
            return;
          }

          onDataLoaded(data as Employee[]);
        } catch (err) {
          setError("حدث خطأ أثناء قراءة محتوى الملف. يرجى التأكد من أنه ملف Excel صالح.");
        } finally {
          setLoading(false);
        }
      };
      reader.readAsBinaryString(file);
    } catch (err) {
      setError("تعذر معالجة الملف.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12">
      <div className="bg-white rounded-[40px] shadow-2xl border border-slate-200 overflow-hidden text-center p-12 relative">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <FileSpreadsheet size={200} />
        </div>

        <div className="w-24 h-24 bg-teal-50 text-teal-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner border border-teal-100 rotate-3">
          <Upload size={40} />
        </div>
        
        <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">نظام الرفع الذكي للملفات</h2>
        <p className="text-slate-500 mb-10 max-w-xl mx-auto leading-relaxed font-bold text-lg">
          النظام يدعم الآن تنسيقات متعددة. يمكنك رفع الملف سواء كان يحتوي على عمود <span className="text-teal-600 underline">SourceSheet</span> أو <span className="text-teal-600 underline">AREA</span>.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-12 max-w-3xl mx-auto">
          {["ID#", "EMP#", "LOCATION", "NAME (ENG)", "AREA", "CATEGORY", "NATIONALITY", "POSITION"].map(label => (
            <div key={label} className="bg-slate-50 border border-slate-200 p-3 rounded-2xl flex items-center gap-2">
              <CheckCircle2 size={14} className="text-teal-500" />
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter">{label}</span>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-8 p-6 bg-red-50 border-2 border-red-200 text-red-700 rounded-3xl flex items-start gap-4 text-right animate-bounce">
            <AlertCircle size={28} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-lg mb-1">تنبيه بنية الملف:</p>
              <p className="text-sm font-bold leading-relaxed">{error}</p>
            </div>
          </div>
        )}

        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".xlsx, .xls, .csv"
          className="hidden" 
        />
        
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          className="bg-teal-600 hover:bg-black text-white px-16 py-6 rounded-[32px] font-black text-2xl transition-all shadow-2xl hover:shadow-teal-200 flex items-center gap-4 mx-auto disabled:opacity-50 active:scale-95 group"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={28} />
          ) : (
            <FileSpreadsheet size={28} className="group-hover:rotate-12 transition-transform" />
          )}
          {loading ? 'جاري التحليل...' : 'رفع ملف البيانات الجديد'}
        </button>
        
        <div className="mt-12 flex items-center justify-center gap-6">
          <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
             Multi-Format Engine Active
          </div>
          <div className="w-px h-4 bg-slate-200"></div>
          <div className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">
            Regulatory Standard v4.5
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileUploader;
