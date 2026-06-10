import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Database, Table2, FileJson, ChevronRight, ChevronDown, Search, Server, HardDrive, Clock, Hash, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const COLLECTION_ICONS = {
  users: '👤',
  events: '🎫',
  tickets: '🎟️',
  transactions: '💳',
};

const COLLECTION_COLORS = {
  users: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400' },
  events: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400' },
  tickets: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400' },
  transactions: { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400' },
};

const JsonValue = ({ value, depth = 0 }) => {
  const [expanded, setExpanded] = useState(depth < 1);

  if (value === null || value === undefined) return <span className="text-gray-500">null</span>;
  if (typeof value === 'boolean') return <span className="text-yellow-400">{value.toString()}</span>;
  if (typeof value === 'number') return <span className="text-emerald-400">{value}</span>;
  if (typeof value === 'string') {
    if (value.match(/^\d{4}-\d{2}-\d{2}T/)) {
      return <span className="text-cyan-400">"{new Date(value).toLocaleString('en-IN')}"</span>;
    }
    if (value.length > 80) return <span className="text-amber-300" title={value}>"{value.substring(0, 80)}..."</span>;
    return <span className="text-amber-300">"{value}"</span>;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-gray-500">[]</span>;
    return (
      <span>
        <button onClick={() => setExpanded(!expanded)} className="text-white/40 hover:text-white text-xs">
          {expanded ? '▼' : '▶'} Array({value.length})
        </button>
        {expanded && (
          <div className="ml-4 border-l border-white/10 pl-3">
            {value.slice(0, 5).map((item, i) => (
              <div key={i} className="my-0.5">
                <span className="text-gray-600 text-xs">{i}: </span>
                <JsonValue value={item} depth={depth + 1} />
              </div>
            ))}
            {value.length > 5 && <div className="text-gray-600 text-xs">... +{value.length - 5} more</div>}
          </div>
        )}
      </span>
    );
  }

  if (typeof value === 'object') {
    const keys = Object.keys(value);
    return (
      <span>
        <button onClick={() => setExpanded(!expanded)} className="text-white/40 hover:text-white text-xs">
          {expanded ? '▼' : '▶'} {`{${keys.length} fields}`}
        </button>
        {expanded && (
          <div className="ml-4 border-l border-white/10 pl-3">
            {keys.map(k => (
              <div key={k} className="my-0.5">
                <span className="text-pink-400 text-xs">"{k}"</span>
                <span className="text-white/30 text-xs">: </span>
                <JsonValue value={value[k]} depth={depth + 1} />
              </div>
            ))}
          </div>
        )}
      </span>
    );
  }

  return <span className="text-white/50">{String(value)}</span>;
};

const DocumentCard = ({ doc, index }) => {
  const [expanded, setExpanded] = useState(false);
  const keys = Object.keys(doc);
  const previewKeys = keys.slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="bg-[#1A1A24] border border-white/8 rounded-xl overflow-hidden hover:border-white/15 transition"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex items-center gap-3 text-left"
      >
        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/30 text-xs font-mono flex-shrink-0">
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-white/30 font-mono">_id:</span>
            <span className="text-xs text-purple-400 font-mono truncate">{doc._id}</span>
          </div>
          {!expanded && (
            <div className="flex gap-3 mt-1 flex-wrap">
              {previewKeys.filter(k => k !== '_id').map(k => (
                <span key={k} className="text-[11px] text-white/40">
                  <span className="text-white/20">{k}:</span>{' '}
                  <span className="text-white/60">{typeof doc[k] === 'string' ? doc[k].substring(0, 25) : String(doc[k]).substring(0, 15)}</span>
                </span>
              ))}
            </div>
          )}
        </div>
        <ChevronDown size={14} className={`text-white/30 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-white/5 pt-3">
          <pre className="text-xs font-mono overflow-x-auto">
            <span className="text-white/30">{'{'}</span>
            <div className="ml-3">
              {keys.map(k => (
                <div key={k} className="my-0.5">
                  <span className="text-pink-400">"{k}"</span>
                  <span className="text-white/30">: </span>
                  <JsonValue value={doc[k]} />
                  <span className="text-white/20">,</span>
                </div>
              ))}
            </div>
            <span className="text-white/30">{'}'}</span>
          </pre>
        </div>
      )}
    </motion.div>
  );
};

const DatabaseExplorer = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCollection, setActiveCollection] = useState('events');
  const [docSearch, setDocSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/db-explorer');
        setData(res.data);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#0D0D12] flex items-center justify-center">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-12 h-12 rounded-full border-4 border-purple-500/20 border-t-purple-500"
      />
    </div>
  );

  if (!data) return <div className="min-h-screen bg-[#0D0D12] flex items-center justify-center text-white">Failed to load database</div>;

  const collections = data.collections;
  const activeData = collections[activeCollection];
  const colors = COLLECTION_COLORS[activeCollection];

  const filteredDocs = activeData?.documents?.filter(doc => {
    if (!docSearch) return true;
    return JSON.stringify(doc).toLowerCase().includes(docSearch.toLowerCase());
  }) || [];

  return (
    <div className="min-h-screen bg-[#0D0D12] pb-32">
      {/* Header */}
      <div className="bg-[#12121A] border-b border-white/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
          <div className="flex items-center gap-4 mb-4">
            <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition">
              <ArrowLeft size={18} />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-cyan-600 flex items-center justify-center shadow-lg">
                <Database size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Database Explorer</h1>
                <p className="text-white/40 text-sm">MongoDB — {data.dbName}</p>
              </div>
            </div>
          </div>

          {/* DB Info Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3">
              <div className="flex items-center gap-2 text-white/40 text-xs mb-1">
                <Server size={12} /> Engine
              </div>
              <p className="text-white text-sm font-semibold">{data.engine}</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3">
              <div className="flex items-center gap-2 text-white/40 text-xs mb-1">
                <HardDrive size={12} /> Mode
              </div>
              <p className="text-emerald-400 text-sm font-semibold">{data.mode}</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3">
              <div className="flex items-center gap-2 text-white/40 text-xs mb-1">
                <Table2 size={12} /> Collections
              </div>
              <p className="text-white text-sm font-semibold">{Object.keys(collections).length}</p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-3">
              <div className="flex items-center gap-2 text-white/40 text-xs mb-1">
                <FileJson size={12} /> Total Documents
              </div>
              <p className="text-white text-sm font-semibold">
                {Object.values(collections).reduce((sum, c) => sum + c.count, 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar — Collections */}
          <div className="lg:w-64 flex-shrink-0">
            <h3 className="text-white/40 text-xs uppercase tracking-widest mb-3 font-bold">Collections</h3>
            <div className="space-y-2">
              {Object.entries(collections).map(([name, col]) => {
                const c = COLLECTION_COLORS[name];
                const isActive = activeCollection === name;
                return (
                  <button
                    key={name}
                    onClick={() => { setActiveCollection(name); setDocSearch(''); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition text-left ${
                      isActive
                        ? `${c.bg} ${c.border} ${c.text}`
                        : 'bg-white/3 border-white/8 text-white/60 hover:bg-white/5'
                    }`}
                  >
                    <span className="text-lg">{COLLECTION_ICONS[name]}</span>
                    <div className="flex-1">
                      <p className="font-semibold text-sm capitalize">{name}</p>
                      <p className="text-xs opacity-60">{col.count} documents</p>
                    </div>
                    <ChevronRight size={14} className={isActive ? 'opacity-100' : 'opacity-30'} />
                  </button>
                );
              })}
            </div>

            {/* Schema Preview */}
            <div className="mt-6">
              <h3 className="text-white/40 text-xs uppercase tracking-widest mb-3 font-bold">Schema Fields</h3>
              <div className="bg-[#1A1A24] border border-white/8 rounded-xl p-3">
                {activeData?.documents?.[0] && Object.keys(activeData.documents[0]).map(key => (
                  <div key={key} className="flex items-center gap-2 py-1 text-xs">
                    <Hash size={10} className="text-white/20" />
                    <span className="text-pink-400 font-mono">{key}</span>
                    <span className="text-white/20 ml-auto font-mono">
                      {typeof activeData.documents[0][key] === 'object'
                        ? Array.isArray(activeData.documents[0][key]) ? 'Array' : 'Object'
                        : typeof activeData.documents[0][key]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main — Documents */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4 gap-3">
              <h2 className="text-white font-bold text-lg capitalize flex items-center gap-2">
                <span>{COLLECTION_ICONS[activeCollection]}</span>
                {activeCollection}
                <span className={`text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
                  {filteredDocs.length} docs
                </span>
              </h2>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text"
                  value={docSearch}
                  onChange={e => setDocSearch(e.target.value)}
                  placeholder="Filter documents..."
                  className="pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm w-56 focus:outline-none focus:border-purple-500/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              {filteredDocs.slice(0, 30).map((doc, i) => (
                <DocumentCard key={doc._id || i} doc={doc} index={i} />
              ))}
              {filteredDocs.length > 30 && (
                <div className="text-center text-white/30 text-sm py-4">
                  Showing 30 of {filteredDocs.length} documents
                </div>
              )}
              {filteredDocs.length === 0 && (
                <div className="text-center text-white/30 py-12">
                  <FileJson size={40} className="mx-auto mb-3 opacity-30" />
                  <p>No documents found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatabaseExplorer;
