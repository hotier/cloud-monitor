'use client'

import { useState } from 'react'
import { DollarSign, TrendingUp, TrendingDown, Download, Calendar, Loader2, AlertTriangle } from 'lucide-react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts'
import { useCostData } from '@/hooks/useCloudData'

const platformBreakdown = [
  { name: 'Vercel', value: 45, color: '#6b7280' },
  { name: 'Cloudflare', value: 35, color: '#f97316' },
  { name: 'Netlify', value: 20, color: '#14b8a6' },
]

export default function CostsPage() {
  const [timeRange, setTimeRange] = useState<'month' | 'quarter' | 'year'>('month')
  const { costData, loading, error, refetch } = useCostData()

  const generateSampleMonthlyData = () => {
    const months = ['1月', '2月', '3月', '4月', '5月', '6月']
    return months.map(month => ({
      month,
      cloudflare: Math.random() * 15,
      vercel: Math.random() * 20,
      netlify: Math.random() * 8,
      total: Math.random() * 40
    }))
  }

  const generateSampleTrendData = () => {
    const days = ['1/1', '1/8', '1/15', '1/22', '1/29', '2/5', '2/12']
    return days.map(date => ({
      date,
      cost: Math.random() * 1.5
    }))
  }

  const monthlyData = generateSampleMonthlyData()
  const trendData = generateSampleTrendData()

  const totalCost = costData.reduce((sum: number, item: any) => sum + item.amount, 0)
  const avgDailyCost = totalCost > 0 ? (totalCost / 30).toFixed(2) : '0.00'

  const stats = [
    {
      label: '本月成本',
      value: `$${totalCost.toFixed(2)}`,
      change: '+12.5%',
      trend: 'up' as const,
      icon: DollarSign,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10'
    },
    {
      label: '上月成本',
      value: '$32.00',
      change: '-3.2%',
      trend: 'down' as const,
      icon: Calendar,
      color: 'text-gray-400',
      bgColor: 'bg-gray-500/10'
    },
    {
      label: '日均成本',
      value: `$${avgDailyCost}`,
      change: '+8.5%',
      trend: 'up' as const,
      icon: TrendingUp,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10'
    },
    {
      label: '预测月度',
      value: '$38.50',
      change: '+8.5%',
      trend: 'up' as const,
      icon: TrendingDown,
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/10'
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-400" />
        <p className="text-red-400">{error}</p>
        <button onClick={refetch} className="btn-secondary">
          重试
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-100">成本分析</h1>
          <p className="text-gray-500 mt-1">监控和预测各平台的云服务成本</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-dark-800 rounded-lg p-1 border border-dark-700">
            {[
              { label: '月', value: 'month' as const },
              { label: '季度', value: 'quarter' as const },
              { label: '年', value: 'year' as const }
            ].map((range) => (
              <button
                key={range.value}
                onClick={() => setTimeRange(range.value)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  timeRange === range.value
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
          <button className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" />
            导出
          </button>
        </div>
      </div>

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
                  stat.trend === 'up' ? 'text-red-400' : 'text-green-400'
                }`}>
                  {stat.change}
                </span>
              </div>
              <div className="mt-4">
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-display font-bold text-gray-100 mt-1 font-mono">
                  {stat.value}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 card"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-display font-semibold text-gray-100">
              月度成本趋势
            </h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-400" />
                <span className="text-sm text-gray-400">Vercel</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500" />
                <span className="text-sm text-gray-400">Cloudflare</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-teal-500" />
                <span className="text-sm text-gray-400">Netlify</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="colorVercel" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6b7280" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6b7280" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorCloudflare" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorNetlify" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(value) => `$${value}`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#f9fafb'
                }}
                formatter={(value: number) => [`$${value.toFixed(2)}`, '']}
              />
              <Area type="monotone" dataKey="vercel" stackId="1" stroke="#6b7280" fill="url(#colorVercel)" />
              <Area type="monotone" dataKey="cloudflare" stackId="1" stroke="#f97316" fill="url(#colorCloudflare)" />
              <Area type="monotone" dataKey="netlify" stackId="1" stroke="#14b8a6" fill="url(#colorNetlify)" />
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
            平台成本占比
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={platformBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {platformBreakdown.map((entry, index) => (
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
                formatter={(value: number) => [`${value}%`, '']}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-3 mt-4">
            {platformBreakdown.map((platform) => (
              <div key={platform.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: platform.color }} />
                  <span className="text-sm text-gray-300">{platform.name}</span>
                </div>
                <span className="text-sm font-mono text-gray-100">{platform.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-display font-semibold text-gray-100">
              日成本趋势
            </h3>
            <TrendingUp className="w-5 h-5 text-green-400" />
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorCost" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={(value) => `$${value}`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#f9fafb'
                }}
                formatter={(value: number) => [`$${value.toFixed(2)}`, '成本']}
              />
              <Area
                type="monotone"
                dataKey="cost"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#colorCost)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-display font-semibold text-gray-100">
              成本预测
            </h3>
            <div className="text-xs text-gray-500">基于历史数据</div>
          </div>

          <div className="space-y-4">
            {[
              { period: '下周', forecast: 8.5, confidence: 92 },
              { period: '下月', forecast: 38.5, confidence: 85 },
              { period: '下季度', forecast: 115.0, confidence: 78 },
            ].map((item) => (
              <div key={item.period} className="flex items-center justify-between p-4 bg-dark-700/50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-500">{item.period}</p>
                  <p className="text-lg font-display font-bold text-gray-100 mt-1">
                    ${item.forecast.toFixed(1)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">置信度</p>
                  <p className="text-sm font-mono text-green-400 mt-1">
                    {item.confidence}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="card"
      >
        <h3 className="text-lg font-display font-semibold text-gray-100 mb-6">
          成本明细
        </h3>
        <div className="overflow-x-auto">
          {costData.length > 0 ? (
            <table className="w-full">
              <thead>
                <tr className="border-b border-dark-700">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">平台</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">期间</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-gray-400">金额</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">日期</th>
                </tr>
              </thead>
              <tbody>
                {costData.map((item: any, index: number) => {
                  const platformColor = 
                    item.platform === 'CLOUDFLARE' ? 'text-orange-400' :
                    item.platform === 'VERCEL' ? 'text-gray-300' :
                    'text-teal-400'
                  
                  return (
                    <tr key={item.id} className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors">
                      <td className="py-4 px-4">
                        <span className={`font-medium ${platformColor}`}>
                          {item.platform.charAt(0) + item.platform.slice(1).toLowerCase()}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-gray-300">{item.period}</span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className="font-mono text-green-400">${item.amount.toFixed(2)}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-gray-400 text-sm">
                          {new Date(item.createdAt).toLocaleDateString('zh-CN')}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-12">
              <DollarSign className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">暂无成本数据</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
