import React, { useState, useEffect } from 'react';
import { Search, MapPin, Wind, Droplets, Sun, Navigation, Calendar, History, Anchor, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchCurrentWeather } from './services/weatherApi';

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <div
    onClick={onClick}
    className={`flex items-center gap-4 px-6 py-4 cursor-pointer transition-all ${active ? 'bg-white-10 text-white' : 'text-slate-400 hover:text-white hover:bg-white-5'
      }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
    {active && <motion.div layoutId="active" className="ml-auto w-1 h-6 bg-sky-400 rounded-full" />}
  </div>
);

const App = () => {
  const [activeTab, setActiveTab] = useState('current');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('New York');
  const [error, setError] = useState(null);
  const [recentSearches, setRecentSearches] = useState(['London', 'Paris', 'Tokyo']);
  const [showFilters, setShowFilters] = useState(false);
  const [units, setUnits] = useState('m'); // m, f, s

  const fetchData = async (query) => {
    if (!query) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCurrentWeather(query, units);
      if (data.error) throw new Error(data.error.info);
      setWeather(data);
      if (!recentSearches.includes(data.location.name)) {
        setRecentSearches(prev => [data.location.name, ...prev].slice(0, 5));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          fetchData(`${lat},${lon}`);
          setActiveTab('current');
        },
        () => {
          setError("Location access denied. Please search manually.");
          setLoading(false);
        }
      );
    }
  };

  useEffect(() => {
    fetchData(search);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) fetchData(search);
  };

  return (
    <div className="flex h-screen w-full bg-[#0f172a] text-slate-200 overflow-hidden font-sans">
      {/* Sidebar */}
      <div className="w-64 h-full border-r border-white/10 flex flex-col bg-[#0f172a]/50 backdrop-blur-xl">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/20">
            <Sun className="text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">WeatherOS</span>
        </div>

        <nav className="mt-4 flex-1">
          <SidebarItem icon={Sun} label="Current Weather" active={activeTab === 'current'} onClick={() => setActiveTab('current')} />
          <SidebarItem icon={Navigation} label="Your Location" activeTab={activeTab === 'location'} onClick={() => { setActiveTab('location'); getUserLocation(); }} />
          <SidebarItem icon={Calendar} label="Forecast" active={activeTab === 'forecast'} onClick={() => setActiveTab('forecast')} />
          <SidebarItem icon={History} label="Historical" active={activeTab === 'historical'} onClick={() => setActiveTab('historical')} />
          <SidebarItem icon={Anchor} label="Marine" active={activeTab === 'marine'} onClick={() => setActiveTab('marine')} />
        </nav>

        <div className="p-6">
          <div className="glass-panel p-4 flex flex-col gap-2">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Storage Used</p>
            <div className="h-2 w-full bg-white-5 rounded-full overflow-hidden">
              <div className="h-full w-2/3 bg-sky-500 rounded-full" />
            </div>
            <p className="text-[10px] text-slate-400">2.4 GB of 5 GB used</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-y-auto bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-900 to-[#0f172a]">
        {/* Header */}
        <header className="p-8 flex items-center justify-between sticky top-0 bg-[#0f172a]/20 backdrop-blur-md z-10">
          <form onSubmit={handleSearch} className="relative w-96 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-sky-400 transition-colors" size={20} />
            <input
              type="text"
              placeholder="Search cities..."
              className="glass-input w-full pl-12 pr-4 py-3 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>

          <div className="flex items-center gap-4 relative">
            <div className="flex bg-white-5 p-1 rounded-xl">
              <button
                onClick={() => { setUnits('m'); fetchData(search); }}
                className={`px-3 py-1-5 text-xs font-semibold rounded-lg transition-all ${units === 'm' ? 'bg-white-10 text-white' : 'text-slate-500 hover:text-white'}`}>
                Metric
              </button>
              <button
                onClick={() => { setUnits('f'); fetchData(search); }}
                className={`px-3 py-1-5 text-xs font-semibold rounded-lg transition-all ${units === 'f' ? 'bg-white-10 text-white' : 'text-slate-500 hover:text-white'}`}>
                Fahrenheit
              </button>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-xl border border-white-10 hover:bg-white-5 transition-colors ${showFilters ? 'bg-white-10 text-sky-400' : 'text-slate-400'}`}
            >
              <Search size={20} />
            </button>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-14 right-0 w-64 glass-panel p-4 z-50 shadow-2xl"
                >
                  <p className="text-xs font-bold text-slate-500 uppercase mb-3 tracking-widest">Recent Searches</p>
                  <div className="space-y-1">
                    {recentSearches.map((city, idx) => (
                      <div
                        key={idx}
                        onClick={() => { fetchData(city); setShowFilters(false); }}
                        className="flex items-center justify-between p-2 hover:bg-white-5 rounded-lg cursor-pointer text-sm text-slate-300 hover:text-white transition-colors"
                      >
                        {city}
                        <ChevronRight size={14} className="text-slate-600" />
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-sky-400 to-indigo-500 p-[2px]">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
                <img src="https://ui-avatars.com/api/?name=User&background=transparent&color=fff" alt="User" />
              </div>
            </div>
          </div>
        </header>

        <div className="px-8 pb-8">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex items-center justify-center h-64"
              >
                <div className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
              </motion.div>
            ) : error ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="glass-panel p-12 text-center"
              >
                <p className="text-rose-400 font-medium mb-4">Oops! {error}</p>
                <button
                  onClick={() => fetchData('London')}
                  className="btn-primary"
                >
                  Try London
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-8"
              >
                {activeTab === 'current' && (
                  <>
                    <div className="grid grid-cols-12 gap-6">
                      <div className="col-span-8 glass-panel p-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-12 opacity-10 scale-150 rotate-12 group-hover:scale-[1.6] transition-transform duration-700">
                          <Sun size={200} className="text-sky-400" />
                        </div>

                        <div className="relative z-10">
                          <div className="flex items-center gap-2 text-slate-400 mb-2">
                            <MapPin size={16} />
                            <span className="text-sm font-medium">{weather?.location?.name}, {weather?.location?.country}</span>
                          </div>
                          <h1 className="text-7xl font-bold text-white mb-2">{weather?.current?.temperature}°</h1>
                          <p className="text-2xl text-slate-300 font-medium">{weather?.current?.weather_descriptions?.[0]}</p>

                          <div className="flex gap-8 mt-12">
                            <div className="flex items-center gap-3">
                              <Wind className="text-sky-400" />
                              <div>
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Wind</p>
                                <p className="text-white font-semibold">{weather?.current?.wind_speed} km/h</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Droplets className="text-indigo-400" />
                              <div>
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Humidity</p>
                                <p className="text-white font-semibold">{weather?.current?.humidity}%</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Sun className="text-amber-400" />
                              <div>
                                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">UV Index</p>
                                <p className="text-white font-semibold">{weather?.current?.uv_index}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-span-4 glass-panel p-8 flex flex-col justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-white mb-6">Pro Features</h3>
                          <div className="space-y-4">
                            {[
                              { icon: Calendar, text: 'Extended 14-day forecast', color: 'text-emerald-400' },
                              { icon: History, text: 'Historical data logs', color: 'text-sky-400' },
                              { icon: Anchor, text: 'Marine analytics', color: 'text-cyan-400' }
                            ].map((item, idx) => (
                              <div key={idx} className="flex items-center gap-3 p-3 bg-white-5 rounded-xl border border-white-5">
                                <item.icon size={18} className={item.color} />
                                <span className="text-sm text-slate-300">{item.text}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <button className="w-full mt-6 py-3 bg-white-5 border border-white-10 rounded-xl text-sm font-bold text-white hover:bg-white-10 transition-colors flex items-center justify-center gap-2">
                          Upgrade to Pro <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-6">
                      <div className="glass-panel p-6">
                        <p className="text-xs font-bold text-slate-500 uppercase mb-4 tracking-widest">Pressure</p>
                        <p className="text-3xl font-bold text-white">{weather?.current?.pressure} hPa</p>
                      </div>
                      <div className="glass-panel p-6">
                        <p className="text-xs font-bold text-slate-500 uppercase mb-4 tracking-widest">Visibility</p>
                        <p className="text-3xl font-bold text-white">{weather?.current?.visibility} km</p>
                      </div>
                      <div className="glass-panel p-6">
                        <p className="text-xs font-bold text-slate-500 uppercase mb-4 tracking-widest">Feels Like</p>
                        <p className="text-3xl font-bold text-white">{weather?.current?.feelslike}°</p>
                      </div>
                      <div className="glass-panel p-6">
                        <p className="text-xs font-bold text-slate-500 uppercase mb-4 tracking-widest">Precipitation</p>
                        <p className="text-3xl font-bold text-white">{weather?.current?.precip} mm</p>
                      </div>
                    </div>
                  </>
                )}

                {activeTab !== 'current' && (
                  <div className="glass-panel p-20 text-center">
                    <div className="w-20 h-20 bg-sky-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Sun size={40} className="text-sky-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-4">{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Analytics</h2>
                    <p className="text-slate-400 max-w-md mx-auto mb-8">
                      This module requires a Weatherstack Professional license to access the full historical and forecast dataset for {weather?.location?.name}.
                    </p>
                    <button className="btn-primary">Connect API Key</button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default App;
