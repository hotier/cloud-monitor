'use client'

import { useState } from 'react'
import { Layers, TrendingUp, HardDrive, Clock, Activity, FileText, Loader2, AlertCircle, Key } from 'lucide-react'
import { motion } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line } from 'recharts'
import { formatNumber, formatBytes } from '@/lib/utils'
import { useUsageData, useConnections } from '@/hooks/useCloudData'
import Link from 'next/link'

// 生成示例历史数据
const generateHistoryData = (baseValue: number) => {
  const data = []
  const days = ['1/15', '1/16', '1/17', '1/18', '1/19', '1/20', '1/21']
  for (let i = 0; i < days.length; i++) {
    data.push({
      date: days[i],
      minutes: Math.round(30 + Math.random() * 50),
      invocations: Math.round(baseValue * (0.8 + Math.random() * 0.4)),
      bandwidth: Math.round(10 + Math.random() * 20)
    })
  }
  return data
}

const functionData = [
  { name: 'API', invocations: 3200 },
  { name: 'Auth', invocations: 1800 },
  { name: 'Webhook', invocations: 1200 },
  { name: 'Analytics', invocations: 600 },
]

export default function NetlifyPage() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d'>('7d')
  const { data: usageData, loading: usageLoading, error } = useUsageData()
  const { connections, loading: connectionsLoading } = useConnections()

  const isConnected = connections.some(c => c.platform === 'NETLIFY')
  const netlifyData = usageData?.netlify

  const historyData = netlifyData 
    ? generateHistoryData(netlifyData.builds?.count || 0) 
    : generateHistoryData(0)

  const stats = [
    {
      label: '构建分钟',
      value: netlifyData ? formatNumber(netlifyData.builds?.count || 0) : '-',
      total: '/ 3000',
      change: '+8.5%',
      icon: Clock,
      color: 'text-teal-400',
      bgColor: 'bg-teal-500/10'
    },
    {
      label: '函数调用',
      value: '-',
      change: '+12.3%',
      icon: Activity,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10'
    },
    {
      label: '带宽使用',
      value: netlifyData ? formatBytes(netlifyData.bandwidth?.used || 0) : '-',
      change: '+5.8%',
      icon: HardDrive,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10'
    },
    {
      label: 'Forms提交',
      value: '-',
      change: '+15.2%',
      icon: FileText,
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/10'
    }
  ]

  const quotaData = [
    { name: '构建分钟', used: netlifyData?.builds?.count || 0, limit: 3000, percentage: Math.min(((netlifyData?.builds?.count || 0) / 30) * 100, 100) },
    { name: '函数调用', used: 0, limit: 200000, percentage: 0 },
    { name: '带宽使用', used: netlifyData?.bandwidth?.used ? Math.round((netlifyData.bandwidth.used / 1000000000) * 10) / 10 : 0, limit: 200, percentage: netlifyData?.bandwidth?.used ? Math.min(((netlifyData.bandwidth.used / 1000000000) / 200) * 100, 100) : 0, unit: 'GB' },
    { name: 'Forms提交', used: 0, limit: 500, percentage: 0 },
  ]

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="p-6 rounded-full bg-teal-500/10">
          <Key className="w-16 h-16 text-teal-400" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-display font-bold text-gray-100">尚未连接 Netlify</h2>
          <p className="text-gray-500 max-w-md">
            添加您的 Netlify API 密钥来监控您的使用情况
          </p>
        </div>
        <Link href="/settings/api-keys" className="btn-primary">
          添加 API 密钥
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 shadow-lg shadow-teal-500/30">
            <Layers className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-100">Netlify</h1>
            <p className="text-gray-500 mt-1">构建分钟、函数调用、Forms统计</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {(usageLoading || connectionsLoading) && (
            <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
          )}
          <div className="flex items-center gap-2 bg-dark-800 rounded-lg p-1 border border-dark-700">
            <button
              onClick={() => setTimeRange('7d')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                timeRange === '7d'
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              7天
            </button>
            <button
              onClick={() => setTimeRange('30d')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                timeRange === '30d'
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              30天
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <span className="text-red-400 text-sm">{error}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card-glow"
            >
              <div className="flex items-start justify-between">
                <div className={`p-2.5 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <span className={`text-xs font-medium ${
                  stat.change.startsWith('+') ? 'text-green-400' : 'text-red-400'
                }`}>
                  {stat.change}
                </span>
              </div>
              <div className="mt-4">
                <p className="text-gray-500 text-sm">{stat.label}</p>
                <p className="text-2xl font-display font-bold text-gray-100 mt-1 font-mono">
                  {usageLoading ? (
                    <span className="text-gray-500">...</span>
                  ) : (
                    <>
                      {stat.value}
                      {stat.total && <span className="text-gray-500 text-sm ml-1">{stat.total}</span>}
                    </>
                  )}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-display font-semibold text-gray-100">
              构建分钟趋势
            </h3>
            <Clock className="w-5 h-5 text-teal-400" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={historyData}>
              <defs>
                <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1f2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#f9fafb'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="minutes" 
                stroke="#14b8a6" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorMinutes)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-display font-semibold text-gray-100">
              函数调用分布
            </h3>
            <Activity className="w-5 h-5 text-purple-400" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={functionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1f2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#f9fafb'
                }}
              />
              <Bar dataKey="invocations" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Bandwidth Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-display font-semibold text-gray-100">
            带宽使用趋势
          </h3>
          <TrendingUp className="w-5 h-5 text-blue-400" />
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={historyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
            <YAxis stroke="#9ca3af" fontSize={12} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1f2937', 
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#f9fafb'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="bandwidth" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={{ fill: '#3b82f6', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Quota Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="card"
      >
        <h3 className="text-lg font-display font-semibold text-gray-100 mb-6">
          配额使用详情
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-700">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">配额项</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">已用</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">总量</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">使用率</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">状态</th>
              </tr>
            </thead>
            <tbody>
              {quotaData.map((quota) => (
                <tr key={quota.name} className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors">
                  <td className="py-4 px-4">
                    <span className="text-gray-200 font-medium">{quota.name}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="font-mono text-gray-100">
                      {quota.used}{quota.unit || ''}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="font-mono text-gray-500">
                      {quota.limit}{quota.unit || ''}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-dark-700 rounded-full overflow-hidden max-w-xs">
                        <div
                          className={`h-full rounded-full transition-all ${
                            quota.percentage >= 90 ? 'bg-red-500' :
                            quota.percentage >= 70 ? 'bg-orange-500' :
                            quota.percentage >= 50 ? 'bg-yellow-500' :
                            'bg-green-500'
                          }`}
                          style={{ width: `${quota.percentage}%` }}
                        />
                      </div>
                      <span className="font-mono text-sm text-gray-300 w-12">
                        {Math.round(quota.percentage)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      quota.percentage >= 90 ? 'bg-red-500/20 text-red-400' :
                      quota.percentage >= 70 ? 'bg-orange-500/20 text-orange-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {quota.percentage >= 90 ? '危险' :
                       quota.percentage >= 70 ? '警告' : '正常'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}
