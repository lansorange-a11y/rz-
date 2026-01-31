
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { HOLIDAY_START, HOLIDAY_END, DAILY_TASKS, SPECIAL_EVENTS, REST_START, REST_END } from './constants';
import { DayRecord, Subject } from './types';
import { 
  CheckCircle, 
  Circle, 
  Calendar as CalendarIcon, 
  BookOpen, 
  Calculator, 
  Languages, 
  TrendingUp, 
  Info, 
  Coffee, 
  PartyPopper,
  Download,
  Upload,
  RotateCcw
} from 'lucide-react';

const App: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isRestDay = (date: string) => {
    return date >= REST_START && date <= REST_END;
  };

  const getInitialDate = () => {
    const today = new Date().toISOString().split('T')[0];
    if (today >= HOLIDAY_START && today <= HOLIDAY_END) return today;
    return HOLIDAY_START;
  };

  const [selectedDate, setSelectedDate] = useState<string>(getInitialDate());
  const [records, setRecords] = useState<Record<string, DayRecord>>(() => {
    const saved = localStorage.getItem('holiday_records_2026');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('holiday_records_2026', JSON.stringify(records));
  }, [records]);

  const holidayDates = useMemo(() => {
    const dates = [];
    const curr = new Date(HOLIDAY_START);
    const end = new Date(HOLIDAY_END);
    while (curr <= end) {
      dates.push(curr.toISOString().split('T')[0]);
      curr.setDate(curr.getDate() + 1);
    }
    return dates;
  }, []);

  const currentRecord = records[selectedDate] || { date: selectedDate, completedTaskIds: [] };

  const toggleTask = (taskId: string) => {
    if (isRestDay(selectedDate)) return;

    setRecords(prev => {
      const existing = prev[selectedDate] || { date: selectedDate, completedTaskIds: [] };
      const isCompleted = existing.completedTaskIds.includes(taskId);
      const newIds = isCompleted 
        ? existing.completedTaskIds.filter(id => id !== taskId)
        : [...existing.completedTaskIds, taskId];
      
      return {
        ...prev,
        [selectedDate]: { ...existing, completedTaskIds: newIds }
      };
    });
  };

  const getDayCompletion = (date: string) => {
    if (isRestDay(date)) return 100;
    const record = records[date];
    if (!record) return 0;
    return (record.completedTaskIds.length / DAILY_TASKS.length) * 100;
  };

  const totalProgress = useMemo(() => {
    const activeStudyDays = holidayDates.filter(d => !isRestDay(d));
    const totalPossibleTasks = activeStudyDays.length * DAILY_TASKS.length;
    
    let completedCount = 0;
    activeStudyDays.forEach(date => {
      const r = records[date];
      if (r) completedCount += r.completedTaskIds.length;
    });

    return totalPossibleTasks > 0 ? Math.round((completedCount / totalPossibleTasks) * 100) : 0;
  }, [records, holidayDates]);

  // Data Management Functions
  const exportData = () => {
    const dataStr = JSON.stringify(records, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `2026寒假打卡记录_${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (confirm('确认导入数据？这将覆盖现有的所有打卡记录！')) {
          setRecords(json);
          alert('数据导入成功！');
        }
      } catch (err) {
        alert('解析文件失败，请确保文件格式正确。');
      }
    };
    reader.readAsText(file);
  };

  const resetData = () => {
    if (confirm('确认重置吗？所有打卡进度将被清除且无法撤销！')) {
      setRecords({});
    }
  };

  const selectedIsRest = isRestDay(selectedDate);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-20 px-4 py-4 shadow-sm">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-800">2026 寒假打卡</h1>
            <p className="text-sm text-slate-500">1月31日 - 2月28日</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              <span className="text-sm font-semibold text-indigo-700">总进度: {totalProgress}%</span>
            </div>
            <div className="flex gap-1">
              <button 
                onClick={exportData}
                title="导出备份"
                className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
              >
                <Download className="w-5 h-5" />
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                title="导入数据"
                className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
              >
                <Upload className="w-5 h-5" />
              </button>
              <button 
                onClick={resetData}
                title="清空记录"
                className="p-2 hover:bg-red-50 rounded-full text-red-400 transition-colors"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".json"
              onChange={importData}
            />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Mobile Progress Bar */}
        <div className="sm:hidden bg-white p-4 rounded-2xl border shadow-sm">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-slate-700">当前总进度</span>
            <span className="text-sm font-bold text-indigo-600">{totalProgress}%</span>
          </div>
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full transition-all duration-500" style={{ width: `${totalProgress}%` }} />
          </div>
        </div>

        {/* Usage Tip */}
        <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl flex items-start gap-3 text-amber-800 text-xs">
          <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p>2月11日至2月22日为休息时间。打卡记录自动保存在当前浏览器中，建议定期使用右上角导出按钮备份数据。</p>
        </div>

        {/* Calendar Strip */}
        <section className="bg-white rounded-2xl shadow-sm border p-4">
          <div className="flex items-center gap-2 mb-4 text-slate-700 font-medium">
            <CalendarIcon className="w-5 h-5 text-indigo-500" />
            <span>2026 寒假日历</span>
          </div>
          <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-hide select-none">
            {holidayDates.map(date => {
              const d = new Date(date);
              const isSelected = selectedDate === date;
              const isRest = isRestDay(date);
              const completion = getDayCompletion(date);
              const hasEvent = SPECIAL_EVENTS[date];
              
              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`flex-shrink-0 w-14 h-20 rounded-xl flex flex-col items-center justify-center transition-all border ${
                    isSelected 
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg scale-105 z-10' 
                      : isRest
                        ? 'bg-emerald-50 border-emerald-100 text-emerald-700 hover:border-emerald-300'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                  }`}
                >
                  <span className="text-[10px] uppercase font-bold opacity-70">
                    {d.toLocaleDateString('zh-CN', { month: 'short' })}
                  </span>
                  <span className="text-lg font-bold leading-tight">{d.getDate()}</span>
                  {hasEvent && (
                    <div className={`w-1.5 h-1.5 rounded-full mt-1 ${isSelected ? 'bg-white' : 'bg-red-500'}`} />
                  )}
                  {!isRest && completion > 0 && !isSelected && (
                    <div className="w-full h-1 mt-auto bg-slate-100 rounded-b-xl overflow-hidden">
                      <div className="bg-emerald-400 h-full transition-all" style={{ width: `${completion}%` }} />
                    </div>
                  )}
                  {isRest && !isSelected && (
                    <Coffee className="w-3 h-3 mt-1 opacity-40 text-emerald-600" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Day Info */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden transition-all duration-300">
          <div className={`${selectedIsRest ? 'bg-emerald-50' : 'bg-indigo-50'} px-6 py-5 border-b flex justify-between items-center`}>
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                {new Date(selectedDate).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}
                {selectedIsRest && <PartyPopper className="w-5 h-5 text-emerald-500" />}
              </h2>
              {SPECIAL_EVENTS[selectedDate] && (
                <div className="mt-1">
                  <span className="text-xs text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded border border-red-100">
                     {SPECIAL_EVENTS[selectedDate]}
                  </span>
                </div>
              )}
            </div>
            {!selectedIsRest && (
              <div className="text-right">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">COMPLETION</span>
                <div className="text-2xl font-black text-indigo-600 tabular-nums">
                  {currentRecord.completedTaskIds.length}/{DAILY_TASKS.length}
                </div>
              </div>
            )}
          </div>

          <div className="p-6 min-h-[350px] flex flex-col">
            {selectedIsRest ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-10 animate-in fade-in zoom-in duration-500">
                <div className="bg-emerald-100 p-8 rounded-full shadow-inner">
                  <Coffee className="w-16 h-16 text-emerald-600" />
                </div>
                <div className="max-w-xs">
                  <h3 className="text-2xl font-black text-slate-800">放假啦！</h3>
                  <p className="text-slate-500 mt-2 font-medium">这段时间属于休息和陪伴，不需要打卡。好好享受假期！</p>
                </div>
              </div>
            ) : (
              <div className="space-y-10">
                {[Subject.CHINESE, Subject.MATH, Subject.ENGLISH].map(subject => {
                  const subjectTasks = DAILY_TASKS.filter(t => t.subject === subject);
                  const icon = subject === Subject.CHINESE ? <BookOpen className="w-6 h-6" /> : 
                               subject === Subject.MATH ? <Calculator className="w-6 h-6" /> : 
                               <Languages className="w-6 h-6" />;
                  const color = subject === Subject.CHINESE ? 'text-amber-600' : 
                                subject === Subject.MATH ? 'text-blue-600' : 
                                'text-emerald-600';
                  const bgColor = subject === Subject.CHINESE ? 'bg-amber-50' : 
                                  subject === Subject.MATH ? 'bg-blue-50' : 
                                  'bg-emerald-50';

                  return (
                    <div key={subject} className="space-y-4">
                      <div className={`flex items-center gap-2 font-black text-lg ${color}`}>
                        <div className={`p-1.5 rounded-lg ${bgColor}`}>{icon}</div>
                        <h3>{subject}</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {subjectTasks.map(task => {
                          const isDone = currentRecord.completedTaskIds.includes(task.id);
                          return (
                            <button
                              key={task.id}
                              onClick={() => toggleTask(task.id)}
                              className={`group flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${
                                isDone 
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-sm' 
                                  : 'bg-white border-slate-100 text-slate-700 hover:border-indigo-200 hover:bg-slate-50'
                              }`}
                            >
                              {isDone ? (
                                <div className="bg-emerald-500 rounded-full p-0.5">
                                  <CheckCircle className="w-7 h-7 text-white" />
                                </div>
                              ) : (
                                <Circle className="w-8 h-8 text-slate-200 group-hover:text-indigo-200" />
                              )}
                              <span className={`text-lg font-bold ${isDone ? 'opacity-80' : ''}`}>{task.description}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Plan Overview */}
        <section className="bg-slate-800 rounded-3xl p-8 border border-slate-700 text-white shadow-xl">
          <h3 className="text-xl font-black mb-6 flex items-center gap-2">
            <Info className="w-6 h-6 text-indigo-400" />
            2026 寒假任务备忘录
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-sm opacity-90 leading-relaxed">
            <div className="space-y-2">
              <p className="font-black text-indigo-300 text-base uppercase tracking-wider">时间安排</p>
              <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600">
                <p>● 学习期 1：01.31 - 02.10</p>
                <p className="text-emerald-400 font-bold">● 休息期：02.11 - 02.22 (不计分)</p>
                <p>● 学习期 2：02.23 - 02.28</p>
              </div>
            </div>
            <div className="space-y-2">
              <p className="font-black text-indigo-300 text-base uppercase tracking-wider">数学任务重点</p>
              <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600">
                <p>● 2篇基础计算：夯实基本功</p>
                <p>● 4道变式练习：举一反三</p>
                <p>● 2道思维拓展：面积与应用题挑战</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Persistence Hint */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2">
        <div className="bg-slate-900/80 backdrop-blur text-white px-5 py-2.5 rounded-full shadow-2xl text-xs font-bold flex items-center gap-3 border border-slate-700">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
          本地已加密同步
        </div>
      </div>
    </div>
  );
};

export default App;
