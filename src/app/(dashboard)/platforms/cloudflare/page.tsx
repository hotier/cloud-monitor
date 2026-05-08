'use client'

import { useState, useEffect } from 'react'
import { CloudLightning, TrendingUp, HardDrive, Clock, Activity, Database, Loader2, AlertCircle, Key } from 'lucide-react'
import { motion } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { formatNumber, formatBytes } from '@/lib/utils'
import { useUsageData, useConnections } from '@/hooks/useCloudData'
import Link from 'next/link'

const tabs = [
  { id: 'workers', label: 'Workers', icon: Activity },
  { id: 'pages', label: 'Pages', icon: HardDrive },
  { id: 'd1', label: 'D1', icon: Database },
  { id: 'r2', label: 'R2', icon: CloudLightning },
]

// 生成示例历史数据
const generateHistoryData = (baseValue: number) => {
  const data = []
  const days = ['1/15', '1/16', '1/17', '1/18', '1/19', '1/20', '1/21']
  for (let i = 0; i < days.length; i++) {
    data.push({
      date: days[i],
      requests: Math.round(baseValue * (0.8 + Math.random() * 0.4)),
      duration: Math.round(30 + Math.random() * 50)
    })
  }
  return data
}

export default function CloudflarePage() {
  const [activeTab, setActiveTab] = useState('workers')
  const [timeRange, setTimeRange] = useState<'7d' | '30d'>('7d')
  const { data: usageData, loading: usageLoading, error, warnings, refetch } = useUsageData()
  const { connections, loading: connectionsLoading } = useConnections()

  const isConnected = connections.some(c => c.platform === 'CLOUDFLARE')
  const cloudflareData = usageData?.cloudflare

  // 从数据中提取正确的值
  const workersInvocations = cloudflareData?.workers?.invocations || cloudflareData?.workers?.count || cloudflareData?.builds?.count || 0
  const workersCpuTime = cloudflareData?.workers?.cpuTime || cloudflareData?.builds?.count || 0
  const pagesBuilds = cloudflareData?.pages?.builds || cloudflareData?.pages?.count || 0
  const d1Storage = cloudflareData?.d1?.storage || cloudflareData?.bandwidth?.used || 0
  const r2Storage = cloudflareData?.r2?.storage || 0

  const historyData = workersInvocations > 0
    ? generateHistoryData(workersInvocations / 7) 
    : generateHistoryData(1000)

  const stats = [
    {
      label: 'Workers请求',
      value: formatNumber(workersInvocations),
      total: '/ 1M',
      change: '+12.5%',
      icon: Activity,
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/10'
    },
    {
      label: 'CPU时间',
      value: `${workersCpuTime}ms`,
      total: '/ 400ms',
      change: '-3.2%',
      icon: Clock,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10'
    },
    {
      label: 'Pages构建',
      value: formatNumber(pagesBuilds),
      change: '+8.1%',
      icon: Database,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10'
    },
    {
      label: 'R2存储',
      value: formatBytes(r2Storage),
      change: '+15.3%',
      icon: HardDrive,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10'
    }
  ]

  const quotaData = [
    { name: 'Workers调用', used: workersInvocations, limit: 1000000, percentage: Math.min((workersInvocations / 1000000) * 100, 100) },
    { name: 'Workers CPU', used: workersCpuTime, limit: 400000, percentage: Math.min((workersCpuTime / 4000) * 100, 100) },
    { name: 'Pages构建', used: pagesBuilds, limit: 500, percentage: Math.min((pagesBuilds / 5) * 100, 100) },
    { name: 'D1存储', used: d1Storage ? Math.round((d1Storage / 1000000000) * 10) / 10 : 0, limit: 10, percentage: d1Storage ? Math.min(((d1Storage / 1000000000) / 10) * 100, 100) : 0, unit: 'GB' },
  ]

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="p-6 rounded-full bg-orange-500/10">
          <Key className="w-16 h-16 text-orange-400" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-display font-bold text-gray-100">尚未连接 Cloudflare</h2>
          <p className="text-gray-500 max-w-md">
            添加您的 Cloudflare API 密钥来监控您的使用情况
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
          <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-orange-700 shadow-lg shadow-orange-500/30">
            <CloudLightning className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-100">Cloudflare</h1>
            <p className="text-gray-500 mt-1">Workers、Pages、D1、R2 使用详情</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {(usageLoading || connectionsLoading) && (
            <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
          )}
          <button
            onClick={() => refetch()}
            className="btn-secondary flex items-center gap-2"
            disabled={usageLoading}
          >
            <Activity className={`w-4 h-4 ${usageLoading ? 'animate-spin' : ''}`} />
            刷新数据
          </button>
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

      {warnings && warnings.length > 0 && (
        <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-yellow-400" />
            <span className="text-yellow-400 font-medium">警告</span>
          </div>
          <ul className="space-y-1">
            {warnings.map((warning, index) => (
              <li key={index} className="text-yellow-300 text-sm">• {warning}</li>
            ))}
          </ul>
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

      {/* Tabs */}
      <div className="border-b border-dark-700">
        <div className="flex gap-6">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 pb-4 px-2 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-orange-500 text-orange-400'
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium text-sm">{tab.label}</span>
              </button>
            )
          })}
        </div>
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
              Workers 请求趋势
            </h3>
            <TrendingUp className="w-5 h-5 text-green-400" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={historyData}>
              <defs>
                <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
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
                dataKey="requests" 
                stroke="#f97316" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorRequests)" 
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
              CPU 时间分布
            </h3>
            <Clock className="w-5 h-5 text-blue-400" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={historyData}>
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
              <Bar dataKey="duration" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Quota Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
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
