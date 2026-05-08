'use client'

import { useState } from 'react'
import { Zap, TrendingUp, HardDrive, Clock, Activity, Server, Loader2, AlertCircle, Key } from 'lucide-react'
import { motion } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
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
      invocations: Math.round(baseValue * (0.8 + Math.random() * 0.4)),
      bandwidth: Math.round(10 + Math.random() * 20)
    })
  }
  return data
}

const buildData = [
  { name: '成功', value: 85, color: '#10b981' },
  { name: '失败', value: 4, color: '#ef4444' },
  { name: '排队中', value: 11, color: '#f59e0b' },
]

export default function VercelPage() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d'>('7d')
  const { data: usageData, loading: usageLoading, error } = useUsageData()
  const { connections, loading: connectionsLoading } = useConnections()

  const isConnected = connections.some(c => c.platform === 'VERCEL')
  const vercelData = usageData?.vercel

  const historyData = vercelData 
    ? generateHistoryData(vercelData.functions?.invocations || 0) 
    : generateHistoryData(0)

  const stats = [
    {
      label: '函数调用',
      value: vercelData ? formatNumber(vercelData.functions?.invocations || 0) : '-',
      change: '+8.5%',
      icon: Activity,
      color: 'text-gray-300',
      bgColor: 'bg-gray-500/10'
    },
    {
      label: '带宽使用',
      value: vercelData ? formatBytes(vercelData.bandwidth?.used || 0) : '-',
      change: '+12.3%',
      icon: HardDrive,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10'
    },
    {
      label: '构建时间',
      value: '-',
      change: '-5.2%',
      icon: Clock,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10'
    },
    {
      label: '边缘函数',
      value: '-',
      change: '+15.7%',
      icon: Server,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10'
    }
  ]

  const quotaData = [
    { name: '函数调用', used: vercelData?.functions?.invocations || 0, limit: 200000, percentage: Math.min(((vercelData?.functions?.invocations || 0) / 2000) * 100, 100) },
    { name: '带宽使用', used: vercelData?.bandwidth?.used ? Math.round((vercelData.bandwidth.used / 1000000000) * 10) / 10 : 0, limit: 216, percentage: vercelData?.bandwidth?.used ? Math.min(((vercelData.bandwidth.used / 1000000000) / 216) * 100, 100) : 0, unit: 'GB' },
    { name: '构建次数', used: 0, limit: 500, percentage: 0 },
    { name: '边缘函数', used: vercelData?.functions?.invocations || 0, limit: 100000, percentage: Math.min(((vercelData?.functions?.invocations || 0) / 1000) * 100, 100) },
  ]

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="p-6 rounded-full bg-gray-500/10">
          <Key className="w-16 h-16 text-gray-300" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-display font-bold text-gray-100">尚未连接 Vercel</h2>
          <p className="text-gray-500 max-w-md">
            添加您的 Vercel API 密钥来监控您的使用情况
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
          <div className="p-3 rounded-xl bg-gradient-to-br from-gray-400 to-gray-600 shadow-lg">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-100">Vercel</h1>
            <p className="text-gray-500 mt-1">Serverless函数、带宽、构建统计</p>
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
                    stat.value
                  )}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 card"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-display font-semibold text-gray-100">
              函数调用趋势
            </h3>
            <TrendingUp className="w-5 h-5 text-green-400" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={historyData}>
              <defs>
                <linearGradient id="colorInvocations" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6b7280" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6b7280" stopOpacity={0}/>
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
                dataKey="invocations" 
                stroke="#6b7280" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorInvocations)" 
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
          <h3 className="text-lg font-display font-semibold text-gray-100 mb-6">
            构建状态分布
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={buildData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {buildData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1f2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#f9fafb'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-4">
            {buildData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-gray-400">{item.name}</span>
                <span className="text-sm font-mono text-gray-200">{item.value}%</span>
              </div>
            ))}
          </div>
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
