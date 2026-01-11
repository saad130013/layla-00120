
import React, { useState } from 'react';
import { AppStep, Employee, ValidationState } from './types';
import FileUploader from './components/FileUploader';
import ValidationSummary from './components/ValidationSummary';
import Dashboard from './components/Dashboard';
import ReportView from './components/ReportView';
import { ShieldCheck, FileText, PieChart, UploadCloud } from 'lucide-react';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.UPLOAD);
  const [data, setData] = useState<Employee[]>([]);
  const [validation, setValidation] = useState<ValidationState | null>(null);

  const handleDataLoaded = (loadedData: Employee[]) => {
    // Normalizing data: Use AREA if SourceSheet is missing
    const normalizedData = loadedData.map(emp => ({
      ...emp,
      SourceSheet: emp.SourceSheet || emp.AREA || 'Unknown Region'
    }));

    setData(normalizedData);
    
    const uniqueRegions = Array.from(new Set(normalizedData.map(d => d.SourceSheet))).filter(Boolean) as string[];
    const regions: any[] = uniqueRegions.map((name, index) => ({
      id: index + 1,
      name
    }));

    const validationTable = uniqueRegions.map(name => {
      const regionEmployees = normalizedData.filter(d => d.SourceSheet === name);
      const uniqueEmps = new Set(regionEmployees.map(d => String(d["EMP#"])));
      return {
        name,
        count: uniqueEmps.size
      };
    });

    const errors: string[] = [];
    const invalidEmps = normalizedData.filter(d => !d.SourceSheet);
    if (invalidEmps.length > 0) {
      errors.push(`تم رصد ${invalidEmps.length} موظف بدون منطقة تشغيلية معتمدة.`);
    }

    setValidation({
      isValid: errors.length === 0,
      regions,
      validationTable,
      totalRegions: uniqueRegions.length,
      errors
    });
    
    setStep(AppStep.VALIDATION);
  };

  const reset = () => {
    setStep(AppStep.UPLOAD);
    setData([]);
    setValidation(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-['Cairo']">
      <header className="bg-indigo-950 text-white shadow-xl sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2.5 rounded-2xl text-indigo-950 shadow-inner rotate-3 transition-transform hover:rotate-0">
              <ShieldCheck size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tighter">نظام التدقيق الرقابي</h1>
              <p className="text-[10px] text-teal-400 font-bold uppercase tracking-[0.3em]">Regulatory Data Audit & Compliance</p>
            </div>
          </div>
          
          <nav className="hidden lg:flex items-center gap-1 bg-white/5 p-1 rounded-2xl border border-white/10">
            <button 
              onClick={() => step !== AppStep.UPLOAD && setStep(AppStep.UPLOAD)}
              className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${step === AppStep.UPLOAD ? 'bg-teal-600 shadow-lg text-white' : 'text-slate-300 hover:bg-white/10'}`}
            >
              <UploadCloud size={18} /> رفع البيانات
            </button>
            <button 
              disabled={!validation}
              onClick={() => setStep(AppStep.VALIDATION)}
              className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${step === AppStep.VALIDATION ? 'bg-teal-600 shadow-lg text-white' : 'text-slate-300 hover:bg-white/10 disabled:opacity-30'}`}
            >
              <ShieldCheck size={18} /> التحقق المرجعي
            </button>
            <button 
              disabled={!validation || !validation.isValid}
              onClick={() => setStep(AppStep.DASHBOARD)}
              className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${step === AppStep.DASHBOARD ? 'bg-teal-600 shadow-lg text-white' : 'text-slate-300 hover:bg-white/10 disabled:opacity-30'}`}
            >
              <PieChart size={18} /> لوحة المؤشرات
            </button>
            <button 
              disabled={!validation || !validation.isValid}
              onClick={() => setStep(AppStep.REPORT)}
              className={`px-6 py-2.5 rounded-xl text-sm font-black transition-all flex items-center gap-2 ${step === AppStep.REPORT ? 'bg-teal-600 shadow-lg text-white' : 'text-slate-300 hover:bg-white/10 disabled:opacity-30'}`}
            >
              <FileText size={18} /> التقارير الرقابية
            </button>
          </nav>

          <button 
            onClick={reset}
            className="text-xs bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/30 px-4 py-2 rounded-xl font-black transition-all"
          >
            إعادة تعيين
          </button>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-6 py-10">
        <div className="animate-in fade-in slide-in-from-top-4 duration-500">
          {step === AppStep.UPLOAD && <FileUploader onDataLoaded={handleDataLoaded} />}
          {step === AppStep.VALIDATION && validation && (
            <ValidationSummary validation={validation} onProceed={() => setStep(AppStep.DASHBOARD)} />
          )}
          {step === AppStep.DASHBOARD && validation && (
            <Dashboard data={data} validation={validation} />
          )}
          {step === AppStep.REPORT && validation && (
            <ReportView data={data} validation={validation} />
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm font-bold">
          <p>© 2024 نظام التدقيق والامتثال الرقابي - معايير الجودة الشاملة</p>
          <div className="flex gap-6 mt-4 md:mt-0 uppercase text-[10px] tracking-widest">
            <span className="flex items-center gap-2 text-teal-600"><ShieldCheck size={16} /> Data Verified</span>
            <span className="flex items-center gap-2 text-indigo-600"><ShieldCheck size={16} /> Audit Compliant</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
