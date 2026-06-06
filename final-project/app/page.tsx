"use client";

import { useState, useEffect } from 'react';

interface TravelLog {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  rating: number;
  cost: number;
  content: string;
  imageUrl?: string;
  tags: string[];
  createdAt: string;
}

const PRESET_IMAGES = [
  { name: '日本櫻花', url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800' },
  { name: '海島沙灘', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800' },
  { name: '壯麗山脈', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800' },
  { name: '歐洲小鎮', url: 'https://images.unsplash.com/photo-1485088412644-807d3b140347?q=80&w=800' },
  { name: '城市夜景', url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?q=80&w=800' },
  { name: '森林露營', url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?q=80&w=800' }
];

export default function Home() {
  const [logs, setLogs] = useState<TravelLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, ratingHigh, costLow, costHigh

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [currentLog, setCurrentLog] = useState<TravelLog | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Form fields
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [rating, setRating] = useState(5);
  const [cost, setCost] = useState(0);
  const [imageUrl, setImageUrl] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [formError, setFormError] = useState('');

  // Delete confirm state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // 1. GET: Fetch logs from the API on page load
  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/items');
      if (res.ok) {
        const data = await res.json();
        setLogs(data.items || []);
      }
    } catch (error) {
      console.error('Failed to fetch travel logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // Form submission (Add uses POST, Edit updates local state as route.ts has only GET/POST)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validation
    if (!title.trim() || !destination.trim() || !startDate || !endDate || !content.trim()) {
      setFormError('請填寫所有必要欄位（標題、目的地、日期、內容）');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setFormError('結束日期不能早於開始日期');
      return;
    }

    if (cost < 0) {
      setFormError('花費金額不能小於 0');
      return;
    }

    // Process tags (split by comma or space)
    const processedTags = tagsInput
      .split(/[\s,，#]+/)
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const logData = {
      title,
      destination,
      startDate,
      endDate,
      rating,
      cost,
      imageUrl: imageUrl.trim() || PRESET_IMAGES[0].url,
      tags: processedTags,
      content
    };

    if (isEditMode && currentLog) {
      // Edit mode: since route.ts has only GET/POST for now, we edit in local state
      setLogs(prevLogs =>
        prevLogs.map(item =>
          item.id === currentLog.id
            ? { ...item, ...logData }
            : item
        )
      );
      setIsFormOpen(false);
      resetForm();
    } else {
      // 3. POST: Add a new travel log via API
      try {
        const res = await fetch('/api/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(logData)
        });

        if (res.ok) {
          setIsFormOpen(false);
          resetForm();
          // 4. Reload latest data on success
          await fetchLogs();
        } else {
          const errorData = await res.json();
          setFormError(errorData.error || '儲存失敗，請重試');
        }
      } catch (error) {
        setFormError('伺服器連線失敗，請檢查網路');
      }
    }
  };

  // Delete Log handling (since route.ts has only GET/POST, delete in local state)
  const handleDelete = (id: string) => {
    setLogs(prevLogs => prevLogs.filter(item => item.id !== id));
    setDeleteConfirmId(null);
    if (isDetailOpen && currentLog?.id === id) {
      setIsDetailOpen(false);
    }
  };

  // Open form for editing
  const handleEditClick = (log: TravelLog, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCurrentLog(log);
    setIsEditMode(true);
    setTitle(log.title);
    setDestination(log.destination);
    setStartDate(log.startDate);
    setEndDate(log.endDate);
    setRating(log.rating);
    setCost(log.cost);
    setImageUrl(log.imageUrl || '');
    setContent(log.content);
    setTagsInput(log.tags.join(', '));
    setFormError('');
    setIsFormOpen(true);
  };

  // Open detail view
  const handleCardClick = (log: TravelLog) => {
    setCurrentLog(log);
    setIsDetailOpen(true);
  };

  // Reset form inputs
  const resetForm = () => {
    setTitle('');
    setDestination('');
    setStartDate('');
    setEndDate('');
    setRating(5);
    setCost(0);
    setImageUrl('');
    setContent('');
    setTagsInput('');
    setFormError('');
    setIsEditMode(false);
    setCurrentLog(null);
  };

  // Gather stats from logs
  const totalTrips = logs.length;
  const totalCost = logs.reduce((sum, item) => sum + item.cost, 0);
  const averageCost = totalTrips > 0 ? Math.round(totalCost / totalTrips) : 0;
  
  // Calculate top tags from logs
  const tagCounts: { [key: string]: number } = {};
  logs.forEach(log => {
    log.tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  const sortedTags = Object.keys(tagCounts).sort((a, b) => tagCounts[b] - tagCounts[a]);
  const favoriteTag = sortedTags.length > 0 ? sortedTags[0] : '無';

  // Filter and sort items
  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.title.toLowerCase().includes(search.toLowerCase()) ||
      log.destination.toLowerCase().includes(search.toLowerCase()) ||
      log.content.toLowerCase().includes(search.toLowerCase());
    
    const matchesTag = !selectedTag || log.tags.includes(selectedTag);

    return matchesSearch && matchesTag;
  });

  const sortedLogs = [...filteredLogs].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    } else if (sortBy === 'oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    } else if (sortBy === 'ratingHigh') {
      return b.rating - a.rating;
    } else if (sortBy === 'costLow') {
      return a.cost - b.cost;
    } else if (sortBy === 'costHigh') {
      return b.cost - a.cost;
    }
    return 0;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
      
      {/* Background soft ambient lights */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl -z-10 dark:bg-indigo-900/10 pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-teal-200/30 rounded-full blur-3xl -z-10 dark:bg-teal-900/10 pointer-events-none"></div>

      {/* Header Container */}
      <header className="border-b border-slate-200/60 bg-white/70 backdrop-blur-md sticky top-0 z-20 dark:border-slate-800/60 dark:bg-slate-950/70">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-md shadow-indigo-600/20">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-teal-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-teal-400">
                旅跡・TravelLog
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">我的期末專題 ── API 串接版</p>
            </div>
          </div>
          
          <button
            onClick={() => { resetForm(); setIsFormOpen(true); }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-teal-500 hover:from-indigo-500 hover:to-teal-400 text-white font-semibold px-5 py-2.5 rounded-xl shadow-md hover:shadow-indigo-500/25 transition-all duration-200 transform hover:-translate-y-0.5 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
            </svg>
            新增旅遊紀錄
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Statistics Dashboard Banner */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-xs">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">總旅程數</span>
            <div className="text-3xl font-extrabold mt-1 text-indigo-600 dark:text-indigo-400">{totalTrips}</div>
            <p className="text-[10px] text-slate-400 mt-0.5">Trips Recorded</p>
          </div>
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-xs">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">累積消費</span>
            <div className="text-3xl font-extrabold mt-1 text-slate-900 dark:text-white">
              NT$ {totalCost.toLocaleString()}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Total Expenses</p>
          </div>
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-xs">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">平均每趟花費</span>
            <div className="text-3xl font-extrabold mt-1 text-teal-600 dark:text-teal-400">
              NT$ {averageCost.toLocaleString()}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Average Budget</p>
          </div>
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-xs">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">最常出現標籤</span>
            <div className="text-2xl font-bold mt-2 truncate text-slate-800 dark:text-slate-200">
              {favoriteTag !== '無' ? `#${favoriteTag}` : favoriteTag}
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5">Favorite Tag</p>
          </div>
        </section>

        {/* Filter and Search Bar */}
        <section className="bg-white/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-2xl mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.0" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="搜尋標題、城市或心得..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto md:justify-end">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">排序：</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-auto px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="newest">建立時間 (最新)</option>
                <option value="oldest">建立時間 (最舊)</option>
                <option value="ratingHigh">滿意度評分 (高到低)</option>
                <option value="costLow">旅程花費 (低到高)</option>
                <option value="costHigh">旅程花費 (高到低)</option>
              </select>
            </div>
            
            {selectedTag && (
              <button
                onClick={() => setSelectedTag(null)}
                className="inline-flex items-center gap-1 text-xs bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400 px-3 py-1.5 rounded-xl border border-red-200/50 hover:bg-red-100 transition-all font-semibold"
              >
                清除篩選 #{selectedTag}
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </section>

        {/* Tags Quick filter box */}
        {sortedTags.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-2">熱門標籤：</span>
            {sortedTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                className={`text-xs px-3 py-1 rounded-full border transition-all ${
                  tag === selectedTag
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                    : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-600 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* Grid Logs */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">載入中，請稍候...</p>
          </div>
        ) : sortedLogs.length === 0 ? (
          <div className="bg-white/50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-16 text-center">
            <div className="inline-flex p-4 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-400 mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300 mb-1">找不到符合的紀錄</h3>
            <p className="text-sm text-slate-400">可以試試看搜尋別的關鍵字，或是新增一筆新的旅程！</p>
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedLogs.map((log) => (
              <article
                key={log.id}
                onClick={() => handleCardClick(log)}
                className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/60 dark:border-slate-800/60 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-pointer"
              >
                {/* Image header */}
                <div className="relative h-48 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={log.imageUrl || PRESET_IMAGES[0].url}
                    alt={log.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
                    {log.destination}
                  </div>
                </div>

                {/* Content body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Date range */}
                    <div className="text-[11px] text-slate-400 font-medium mb-1.5 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.0" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {log.startDate} ~ {log.endDate}
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 line-clamp-1 mb-2 transition-colors">
                      {log.title}
                    </h3>

                    {/* Content preview */}
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                      {log.content}
                    </p>
                  </div>

                  <div>
                    {/* Tags */}
                    {log.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {log.tags.map((tag, i) => (
                          <span
                            key={i}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTag(tag === selectedTag ? null : tag);
                            }}
                            className={`text-[10px] px-2 py-0.5 rounded-md font-medium transition-all ${
                              tag === selectedTag
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40'
                            }`}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Footer Info */}
                    <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1 text-amber-500 font-semibold">
                        <svg className="w-4 h-4 fill-amber-500" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        {log.rating.toFixed(1)}
                      </div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        NT$ {log.cost.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer className="mt-20 py-8 border-t border-slate-200/60 dark:border-slate-800/60 text-center text-xs text-slate-400">
        <p>旅跡・TravelLog © 2026 期末專題報告。無資料庫、無登入、純 Next.js 教學示範專案（API 串接版）。</p>
      </footer>

      {/* ADD/EDIT MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200/50 dark:border-slate-800/50 animate-in fade-in zoom-in duration-200">
            
            <div className="sticky top-0 bg-white dark:bg-slate-900 px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center z-10">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="p-1.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.0" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </span>
                {isEditMode ? '編輯旅遊紀錄' : '新增旅遊紀錄'}
              </h2>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.0" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {formError && (
                <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 p-3 rounded-xl border border-red-200/50 text-xs font-semibold">
                  ⚠️ {formError}
                </div>
              )}

              {/* Title and Destination */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">旅程標題 <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="例如：東京賞櫻五日遊"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">目的地 <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="例如：日本東京、屏東墾丁"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-sm"
                  />
                </div>
              </div>

              {/* Start Date and End Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">開始日期 <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">結束日期 <span className="text-red-500">*</span></label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-sm"
                  />
                </div>
              </div>

              {/* Rating and Cost */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">旅程評分：{rating} 顆星</label>
                  <div className="flex items-center gap-1.5 mt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <svg
                          className={`w-7 h-7 ${
                            star <= rating ? 'fill-amber-500 text-amber-500' : 'text-slate-300 dark:text-slate-600'
                          }`}
                          viewBox="0 0 20 20"
                          fill="none"
                          stroke="currentColor"
                        >
                          <path
                            strokeWidth="1.5"
                            d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                          />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">總花費金費 (NT$) <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="請輸入總花費金額"
                    value={cost || ''}
                    onChange={(e) => setCost(Number(e.target.value))}
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-sm"
                  />
                </div>
              </div>

              {/* Cover Image URL and Presets */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">精美封面照網址</label>
                <p className="text-[10px] text-slate-400 mb-2">可直接貼上 Unsplash 圖片網址，或點選下方預設圖一鍵填入</p>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-sm mb-3.5"
                />
                
                <div className="flex flex-wrap gap-2">
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all ${
                        imageUrl === preset.url
                          ? 'bg-teal-50 border-teal-500 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">旅程標籤 (以逗號、空格或井字號 # 分隔)</label>
                <input
                  type="text"
                  placeholder="例如：美食,賞櫻,放鬆"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-sm"
                />
              </div>

              {/* Travel Log Content */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">旅遊日記 / 心得內容 <span className="text-red-500">*</span></label>
                <textarea
                  required
                  rows={5}
                  placeholder="寫下你在這趟旅程中發生的有趣故事、美食體驗、景點推薦與深刻的回憶吧..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 text-sm resize-y"
                ></textarea>
              </div>

              {/* Form Actions */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-300 text-sm cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold shadow-md cursor-pointer"
                >
                  儲存紀錄
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {isDetailOpen && currentLog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200/50 dark:border-slate-800/50 animate-in fade-in zoom-in duration-200">
            
            {/* Cover image header */}
            <div className="relative h-64 sm:h-72 w-full bg-slate-100 dark:bg-slate-800">
              <img
                src={currentLog.imageUrl || PRESET_IMAGES[0].url}
                alt={currentLog.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
              
              {/* Dismiss button */}
              <button
                onClick={() => setIsDetailOpen(false)}
                className="absolute top-4 right-4 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-md cursor-pointer transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* Title & destination header in image banner */}
              <div className="absolute bottom-5 left-6 right-6 text-white">
                <span className="bg-teal-500/90 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md">
                  {currentLog.destination}
                </span>
                <h2 className="text-xl sm:text-2xl font-black mt-1.5 leading-snug drop-shadow-sm">{currentLog.title}</h2>
              </div>
            </div>

            {/* Detail Content */}
            <div className="p-6">
              
              {/* Trip stats panel */}
              <div className="grid grid-cols-3 gap-2 py-4 px-4 bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800/80 rounded-2xl mb-6 text-center">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">旅程花費</span>
                  <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-0.5 block">
                    NT$ {currentLog.cost.toLocaleString()}
                  </span>
                </div>
                <div className="border-x border-slate-200/60 dark:border-slate-800/80">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">旅遊評分</span>
                  <span className="text-sm font-extrabold text-amber-500 mt-0.5 block flex items-center justify-center gap-0.5">
                    ★ {currentLog.rating.toFixed(1)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">旅程天數</span>
                  <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-0.5 block">
                    {Math.ceil(
                      (new Date(currentLog.endDate).getTime() - new Date(currentLog.startDate).getTime()) / (1000 * 60 * 60 * 24)
                    ) + 1} 天
                  </span>
                </div>
              </div>

              {/* Dates & times info */}
              <div className="flex flex-wrap items-center gap-y-2 justify-between text-xs text-slate-500 dark:text-slate-400 mb-6">
                <div className="flex items-center gap-2 font-medium">
                  <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.0" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  旅程時間：{currentLog.startDate} ～ {currentLog.endDate}
                </div>
                <div className="text-[10px] text-slate-400">
                  建立於：{new Date(currentLog.createdAt).toLocaleString()}
                </div>
              </div>

              {/* Diary content details */}
              <div className="mb-6 space-y-2.5">
                <h3 className="text-xs font-black tracking-widest text-slate-400 uppercase">旅遊日記內容</h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                  {currentLog.content}
                </p>
              </div>

              {/* Detail tags */}
              {currentLog.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 py-4 border-t border-slate-100 dark:border-slate-800">
                  {currentLog.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="text-xs px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 font-semibold"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Actions footer */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => setDeleteConfirmId(currentLog.id)}
                  className="px-4 py-2 border border-red-200 dark:border-red-950/40 hover:bg-red-50 dark:hover:bg-red-950/10 text-red-600 dark:text-red-400 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  刪除紀錄
                </button>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsDetailOpen(false)}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    關閉
                  </button>
                  <button
                    onClick={(e) => {
                      setIsDetailOpen(false);
                      handleEditClick(currentLog, e);
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
                  >
                    編輯紀錄
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-55">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-sm p-6 shadow-2xl border border-slate-200 dark:border-slate-800 text-center animate-in fade-in zoom-in-95 duration-150">
            <div className="inline-flex p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-full mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.0" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">確定要刪除這筆旅遊紀錄？</h3>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              此動作將會永遠刪除該筆資料，且無法復原。確定要繼續嗎？
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-lg text-xs font-bold cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold cursor-pointer"
              >
                確定刪除
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
