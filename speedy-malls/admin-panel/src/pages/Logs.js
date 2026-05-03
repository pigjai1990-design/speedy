import React, { useState, useEffect } from 'react';
import adminApi from '../utils/api';
import { ScrollText, Clock, User, ArrowRight } from 'lucide-react';

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await adminApi.get('/admin/logs');
      setLogs(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (action) => {
    if (action.includes('LOGIN')) return 'text-blue-400';
    if (action.includes('CREATE')) return 'text-green-400';
    if (action.includes('UPDATE')) return 'text-yellow-400';
    if (action.includes('DELETE')) return 'text-red-400';
    return 'text-gray-400';
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Operation Logs</h1>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
        </div>
      ) : (
        <div className="admin-card">
          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="flex items-start gap-4 p-4 bg-gray-900/50 rounded-lg">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  log.action.includes('LOGIN') ? 'bg-blue-500/20' :
                  log.action.includes('CREATE') ? 'bg-green-500/20' :
                  log.action.includes('UPDATE') ? 'bg-yellow-500/20' :
                  'bg-red-500/20'
                }`}>
                  <ScrollText className={`w-5 h-5 ${getActionColor(log.action)}`} />
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold">{log.admin_username || 'Unknown'}</span>
                    <ArrowRight className="w-4 h-4 text-gray-600" />
                    <span className={`font-mono text-sm ${getActionColor(log.action)}`}>{log.action}</span>
                    <span className="text-gray-500 text-sm">on {log.entity_type}</span>
                    {log.entity_id && <span className="text-gray-500 text-sm">#{log.entity_id}</span>}
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                    <span>{log.ip_address}</span>
                  </div>

                  {log.old_values && (
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-red-500/10 p-2 rounded">
                        <p className="text-red-400 mb-1">Old:</p>
                        <pre className="text-gray-400 overflow-x-auto">{JSON.stringify(log.old_values, null, 2)}</pre>
                      </div>
                      <div className="bg-green-500/10 p-2 rounded">
                        <p className="text-green-400 mb-1">New:</p>
                        <pre className="text-gray-400 overflow-x-auto">{JSON.stringify(log.new_values, null, 2)}</pre>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Logs;
