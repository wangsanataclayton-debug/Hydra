'use client';

import { useState, useEffect } from 'react';
import { 
  Activity, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Zap, 
  TrendingUp,
  Database,
  Code2,
  GitBranch,
  AlertTriangle
} from 'lucide-react';

// Types
interface ParityCheck {
  timestamp: string;
  function: string;
  legacy_hash: string;
  modern_hash: string;
  parity_status: 'MATCH' | 'DRIFT';
  legacy_time_ms: number;
  modern_time_ms: number;
  performance_delta: number;
}

interface Summary {
  total_checks: number;
  matches: number;
  drifts: number;
  parity_percentage: string;
  avg_legacy_time_ms: string;
  avg_modern_time_ms: string;
  performance_improvement: string;
}

export default function HydraCommandCenter() {
  const [parityChecks, setParityChecks] = useState<ParityCheck[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [bobcoinUsage, setBobcoinUsage] = useState({ used: 0, limit: 40 });

  // Simulate real-time data updates
  useEffect(() => {
    if (isLive) {
      const interval = setInterval(() => {
        // Simulate new parity check
        const newCheck: ParityCheck = {
          timestamp: new Date().toISOString(),
          function: ['authenticateUser', 'processUserData', 'generateReport'][Math.floor(Math.random() * 3)],
          legacy_hash: Math.random().toString(36).substring(7),
          modern_hash: Math.random().toString(36).substring(7),
          parity_status: Math.random() > 0.1 ? 'MATCH' : 'DRIFT',
          legacy_time_ms: Math.random() * 50 + 10,
          modern_time_ms: Math.random() * 30 + 5,
          performance_delta: 0
        };
        newCheck.performance_delta = newCheck.modern_time_ms - newCheck.legacy_time_ms;

        setParityChecks(prev => [newCheck, ...prev].slice(0, 50));
        
        // Update summary
        setSummary(prev => {
          const total = (prev?.total_checks || 0) + 1;
          const matches = (prev?.matches || 0) + (newCheck.parity_status === 'MATCH' ? 1 : 0);
          const drifts = total - matches;
          
          return {
            total_checks: total,
            matches,
            drifts,
            parity_percentage: ((matches / total) * 100).toFixed(2),
            avg_legacy_time_ms: newCheck.legacy_time_ms.toFixed(2),
            avg_modern_time_ms: newCheck.modern_time_ms.toFixed(2),
            performance_improvement: (((newCheck.legacy_time_ms - newCheck.modern_time_ms) / newCheck.legacy_time_ms) * 100).toFixed(2)
          };
        });
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [isLive]);

  const toggleLiveMode = () => {
    setIsLive(!isLive);
    if (!isLive) {
      setBobcoinUsage(prev => ({ ...prev, used: Math.min(prev.used + 5, prev.limit) }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="border-b border-gray-700 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <GitBranch className="w-8 h-8 text-blue-500" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  HYDRA Command Center
                </h1>
              </div>
              <span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded">
                v1.0.0
              </span>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-400">
                <span className="font-semibold text-white">{bobcoinUsage.used}</span>
                <span className="mx-1">/</span>
                <span>{bobcoinUsage.limit}</span>
                <span className="ml-1">Bobcoins</span>
              </div>
              
              <div className="flex items-center space-x-4">
                <a
                  href="/modernize"
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Code2 className="w-4 h-4" />
                  <span>Use Hydra Machine</span>
                </a>
                
                <button
                  onClick={toggleLiveMode}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    isLive
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  <Activity className={`w-4 h-4 ${isLive ? 'animate-pulse' : ''}`} />
                  <span>{isLive ? 'Stop Live Mode' : 'Start Live Mode'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Hero Section */}
        <div className="mb-8 text-center">
          <h2 className="text-4xl font-bold mb-2">Deterministic Modernization</h2>
          <p className="text-gray-400 text-lg">
            Real-time parity verification for zero-downtime legacy transformation
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            icon={<CheckCircle2 className="w-8 h-8 text-green-500" />}
            value={summary?.matches || 0}
            label="Parity Matches"
            color="green"
          />
          <MetricCard
            icon={<XCircle className="w-8 h-8 text-red-500" />}
            value={summary?.drifts || 0}
            label="Semantic Drifts"
            color="red"
          />
          <MetricCard
            icon={<Activity className="w-8 h-8 text-blue-500" />}
            value={`${summary?.parity_percentage || '0.00'}%`}
            label="Parity Rate"
            color="blue"
          />
          <MetricCard
            icon={<Zap className="w-8 h-8 text-yellow-500" />}
            value={`${summary?.performance_improvement || '0.00'}%`}
            label="Performance Gain"
            color="yellow"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Feed */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="card-header mb-0">Live Parity Feed</h3>
                {isLive && (
                  <span className="flex items-center text-sm text-green-400">
                    <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                    Live
                  </span>
                )}
              </div>
              
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {parityChecks.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Start live mode to see parity checks in real-time</p>
                  </div>
                ) : (
                  parityChecks.map((check, index) => (
                    <ParityCheckItem key={`${check.timestamp}-${index}`} check={check} />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* System Status */}
            <div className="card">
              <h3 className="card-header">System Status</h3>
              <div className="space-y-3">
                <StatusItem
                  label="Shadow Router"
                  status={isLive ? 'active' : 'idle'}
                  icon={<GitBranch className="w-4 h-4" />}
                />
                <StatusItem
                  label="Legacy System"
                  status="healthy"
                  icon={<Database className="w-4 h-4" />}
                />
                <StatusItem
                  label="Modern System"
                  status="healthy"
                  icon={<Code2 className="w-4 h-4" />}
                />
                <StatusItem
                  label="Parity Logger"
                  status={isLive ? 'active' : 'idle'}
                  icon={<Activity className="w-4 h-4" />}
                />
              </div>
            </div>

            {/* Performance Stats */}
            <div className="card">
              <h3 className="card-header">Performance</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Legacy Avg</span>
                    <span className="font-mono">{summary?.avg_legacy_time_ms || '0.00'}ms</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-orange-500 h-2 rounded-full transition-all"
                      style={{ width: '70%' }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Modern Avg</span>
                    <span className="font-mono">{summary?.avg_modern_time_ms || '0.00'}ms</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all"
                      style={{ width: '45%' }}
                    ></div>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Improvement</span>
                    <span className="flex items-center text-green-400 font-semibold">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      {summary?.performance_improvement || '0.00'}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h3 className="card-header">Quick Actions</h3>
              <div className="space-y-2">
                <button className="w-full btn btn-secondary text-left flex items-center justify-between">
                  <span>View Logs</span>
                  <span className="text-xs text-gray-500">→</span>
                </button>
                <button className="w-full btn btn-secondary text-left flex items-center justify-between">
                  <span>Export Report</span>
                  <span className="text-xs text-gray-500">→</span>
                </button>
                <button className="w-full btn btn-secondary text-left flex items-center justify-between">
                  <span>Run Fuzzing Test</span>
                  <span className="text-xs text-gray-500">→</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Hydra: Deterministic Modernization Framework</p>
          <p className="mt-1">IBM Bob Dev Day Hackathon 2026</p>
        </div>
      </main>
    </div>
  );
}

// Components
function MetricCard({ icon, value, label, color }: { 
  icon: React.ReactNode; 
  value: string | number; 
  label: string; 
  color: string;
}) {
  return (
    <div className="card hover:border-gray-600 transition-all cursor-pointer">
      <div className="flex items-center justify-between mb-2">
        {icon}
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
    </div>
  );
}

function ParityCheckItem({ check }: { check: ParityCheck }) {
  const isMatch = check.parity_status === 'MATCH';
  const performanceGain = check.performance_delta < 0;
  
  return (
    <div className={`p-4 rounded-lg border transition-all animate-fadeIn ${
      isMatch 
        ? 'bg-green-900/20 border-green-700/50' 
        : 'bg-red-900/20 border-red-700/50'
    }`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2">
          {isMatch ? (
            <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
          )}
          <span className="font-mono text-sm font-semibold">{check.function}</span>
        </div>
        <span className={`badge ${isMatch ? 'status-match' : 'status-drift'}`}>
          {check.parity_status}
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-xs text-gray-400 ml-7">
        <div>
          <span className="block">Legacy: {check.legacy_time_ms.toFixed(2)}ms</span>
        </div>
        <div>
          <span className="block">Modern: {check.modern_time_ms.toFixed(2)}ms</span>
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-2 ml-7 text-xs">
        <span className="text-gray-500">
          {new Date(check.timestamp).toLocaleTimeString()}
        </span>
        <span className={performanceGain ? 'text-green-400' : 'text-orange-400'}>
          {performanceGain ? '↓' : '↑'} {Math.abs(check.performance_delta).toFixed(2)}ms
        </span>
      </div>
    </div>
  );
}

function StatusItem({ label, status, icon }: { 
  label: string; 
  status: 'active' | 'idle' | 'healthy' | 'error'; 
  icon: React.ReactNode;
}) {
  const statusColors = {
    active: 'text-green-400',
    idle: 'text-gray-400',
    healthy: 'text-blue-400',
    error: 'text-red-400'
  };

  return (
    <div className="flex items-center justify-between p-2 rounded bg-gray-800/50">
      <div className="flex items-center space-x-2">
        <span className={statusColors[status]}>{icon}</span>
        <span className="text-sm">{label}</span>
      </div>
      <span className={`text-xs font-medium uppercase ${statusColors[status]}`}>
        {status}
      </span>
    </div>
  );
}

// Made with Bob