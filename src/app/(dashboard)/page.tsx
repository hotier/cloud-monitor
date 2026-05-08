'use client'

import { useAppStore } from '@/store/useAppStore'
import { useUsageData, useConnections } from '@/hooks/useCloudData'
import { formatNumber, formatBytes, formatCurrency, getStatusColor } from '@/lib/utils'
import { 
  Activity, 
  HardDrive, 
  GitBranch, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  ArrowRight,
  Loader2
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

export default function DashboardPage() {
  const router = useRouter()
  const { alerts, timeRange, setTimeRange } = useAppStore()
  const { data: usageData, loading: usageLoading } = useUsageData()
  const { connections, loading: connectionsLoading } = useConnections()

  // 从真实数据生成统计
  const getStats = () => {
    if (!usageData) {
      return [
        { title: '总请求次数', value: '--', change: 0, icon: Activity, color: 'from-blue-500 to-cyan-500', bgColor: 'bg-blue-500/10', iconColor: 'text-blue-400' },
        { title: '带宽使用', value: '--', change: 0, icon: HardDrive, color: 'from-green-500 to-emerald-500', bgColor: 'bg-green-500/10', iconColor: 'text-green-400' },
        { title: '构建次数', value: '--', change: 0, icon: GitBranch, color: 'from-purple-500 to-pink-500', bgColor: 'bg-purple-500/10', iconColor: 'text-purple-400' },
        { title: '成本估算', value: '--', change: 0, icon: DollarSign, color: 'from-orange-500 to-amber-500', bgColor: 'bg-orange-500/10', iconColor: 'text-orange-400' }
      ]
    }

    // 简单地从 usageData 计算一些统计
    const totalRequests = (usageData.cloudflare?.builds?.count || 0) + (usageData.vercel?.functions?.invocations || 0)
    const totalBandwidth = (usageData.cloudflare?.bandwidth?.used || 0) + (usageData.vercel?.bandwidth?.used || 0) + (usageData.netlify?.bandwidth?.used || 0)
    const totalBuilds = (usageData.cloudflare?.builds?.count || 0) + (usageData.netlify?.builds?.count || 0)

    return [
      {
        title: '总请求次数',
        value: formatNumber(totalRequests),
        change: 12.5,
        icon: Activity,
        color: 'from-blue-500 to-cyan-500',
        bgColor: 'bg-blue-500/10',
        iconColor: 'text-blue-400'
      },
      {
        title: '带宽使用',
        value: formatBytes(totalBandwidth),
        change: 8.2,
        icon: HardDrive,
        color: 'from-green-500 to-emerald-500',
        bgColor: 'bg-green-500/10',
        iconColor: 'text-green-400'
      },
      {
        title: '构建次数',
        value: formatNumber(totalBuilds),
        change: -3.1,
        icon: GitBranch,
        color: 'from-purple-500 to-pink-500',
        bgColor: 'bg-purple-500/10',
        iconColor: 'text-purple-400'
      },
      {
        title: '成本估算',
        value: '$0.00',
        change: 0,
        icon: DollarSign,
        color: 'from-orange-500 to-amber-500',
        bgColor: 'bg-orange-500/10',
        iconColor: 'text-orange-400'
      }
    ]
  }

  const getPlatformStats = () => {
    const platforms = [
      { name: 'Cloudflare', key: 'cloudflare', color: 'text-orange-400', bgColor: 'bg-orange-500/10', borderColor: 'border-orange-500/30' },
      { name: 'Vercel', key: 'vercel', color: 'text-gray-300', bgColor: 'bg-gray-500/10', borderColor: 'border-gray-500/30' },
      { name: 'Netlify', key: 'netlify', color: 'text-teal-400', bgColor: 'bg-teal-500/10', borderColor: 'border-teal-500/30' }
    ]

    return platforms.map(platform => {
      const data = usageData?.[platform.key]
      const isConnected = connections.some(c => c.platform.toLowerCase() === platform.key)
      
      let stats = []
      if (data) {
        if (platform.key === 'cloudflare') {
          stats = [
            { label: 'Workers请求', value: `${formatNumber(data.builds?.count || 0)}`, percentage: Math.min((data.builds?.count || 0) / 10000, 100) },
            { label: '带宽', value: formatBytes(data.bandwidth?.used || 0), percentage: Math.min((data.bandwidth?.used || 0) / 1000000000, 100) }
          ]
        } else if (platform.key === 'vercel') {
          stats = [
            { label: '函数调用', value: formatNumber(data.functions?.invocations || 0), percentage: Math.min((data.functions?.invocations || 0) / 100000, 100) },
            { label: '带宽', value: formatBytes(data.bandwidth?.used || 0), percentage: Math.min((data.bandwidth?.used || 0) / 1000000000, 100) }
          ]
        } else if (platform.key === 'netlify') {
          stats = [
            { label: '构建分钟', value: `${data.builds?.minutes || 0}分钟`, percentage: Math.min((data.builds?.minutes || 0) / 300, 100) },
            { label: '带宽', value: formatBytes(data.bandwidth?.used || 0), percentage: Math.min((data.bandwidth?.used || 0) / 1000000000, 100) }
          ]
        }
      }

      if (!isConnected) {
        stats = [
          { label: '状态', value: '未连接', percentage: 0 },
          { label: '操作', value: '点击设置', percentage: 0 }
        ]
      } else if (stats.length === 0) {
        stats = [
          { label: '状态', value: '已连接', percentage: 100 },
          { label: '数据', value: '暂无数据', percentage: 0 }
        ]
      }

      return {
        ...platform,
        stats
      }
    })
  }

  const stats = getStats()
  const platformStats = getPlatformStats()

  const activeAlerts = alerts.filter(a => a.status === 'active')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-100">仪表板概览</h1>
          <p className="text-gray-500 mt-1">实时监控所有云平台的使用情况</p>
        </div>
        
        <div className="flex items-center gap-2 bg-dark-800 rounded-lg p-1 border border-dark-700">
          {[
            { label: '7天', value: '7d' as const },
            { label: '30天', value: '30d' as const },
            { label: '90天', value: '90d' as const }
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
          {(usageLoading || connectionsLoading) && (
            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card-glow group"
            >
              <div className="flex items-start justify-between">
                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                  <Icon className={`w-6 h-6 ${stat.iconColor}`} />
                </div>
                <div className={`flex items-center gap-1 text-sm ${
                  stat.change >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {stat.change >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span>{Math.abs(stat.change)}%</span>
                </div>
              </div>
              
              <div className="mt-4">
                <p className="text-gray-500 text-sm">{stat.title}</p>
                <p className="text-3xl font-display font-bold text-gray-100 mt-1 font-mono">
                  {usageLoading ? '--' : stat.value}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {platformStats.map((platform, index) => (
          <motion.div
            key={platform.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + index * 0.1 }}
            className={`card border ${platform.borderColor} hover:shadow-lg transition-shadow cursor-pointer`}
            onClick={() => router.push(`/platforms/${platform.name.toLowerCase()}`)}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-display font-semibold ${platform.color}`}>
                {platform.name}
              </h3>
              <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-gray-300 transition-colors" />
            </div>

            <div className="space-y-4">
              {platform.stats.map((stat) => (
                <div key={stat.label}>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-400">{stat.label}</span>
                    <span className="font-mono text-gray-200">{stat.value}</span>
                  </div>
                  <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        stat.percentage >= 90 ? 'bg-red-500' :
                        stat.percentage >= 70 ? 'bg-orange-500' :
                        stat.percentage >= 50 ? 'bg-yellow-500' :
                        'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(stat.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Alerts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-display font-semibold text-gray-100">
              活跃告警
            </h3>
            <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs font-medium rounded-full">
              {activeAlerts.length} 个
            </span>
          </div>

          {activeAlerts.length > 0 ? (
            <div className="space-y-3">
              {activeAlerts.slice(0, 3).map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 p-3 bg-dark-700/50 rounded-lg border border-dark-600"
                >
                  <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-200">
                      {alert.platform.charAt(0).toUpperCase() + alert.platform.slice(1)} - {alert.metric}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      当前使用 {alert.currentValue}% / 阈值 {alert.threshold}%
                    </p>
                  </div>
                  <span className={`text-sm font-mono ${getStatusColor(alert.currentValue)}`}>
                    {alert.currentValue}%
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-green-500/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-400" />
              </div>
              <p className="text-gray-400">所有配额使用正常</p>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-display font-semibold text-gray-100">
              配额健康度
            </h3>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { name: 'Cloudflare', health: 72, color: 'text-orange-400' },
              { name: 'Vercel', health: 85, color: 'text-gray-300' },
              { name: 'Netlify', health: 95, color: 'text-teal-400' }
            ].map((platform) => (
              <div key={platform.name} className="text-center">
                <div className="relative w-20 h-20 mx-auto mb-2">
                  <svg className="w-20 h-20 transform -rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-dark-700"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${platform.health * 2.26} 226`}
                      strokeLinecap="round"
                      className={platform.color}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-bold font-mono text-gray-100">
                      {platform.health}%
                    </span>
                  </div>
                </div>
                <p className={`text-sm font-medium ${platform.color}`}>
                  {platform.name}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
