'use client'

import { useState } from 'react'
import { Bell, Plus, Mail, Webhook, Smartphone, Trash2, Edit2, AlertTriangle, Check, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAlerts } from '@/hooks/useCloudData'

const platforms = [
  { id: 'CLOUDFLARE', name: 'Cloudflare', color: 'text-orange-400' },
  { id: 'VERCEL', name: 'Vercel', color: 'text-gray-300' },
  { id: 'NETLIFY', name: 'Netlify', color: 'text-teal-400' }
]

const metrics = {
  CLOUDFLARE: ['Workers请求', 'CPU时间', 'Pages构建', 'D1存储', 'R2存储'],
  VERCEL: ['函数调用', '带宽使用', '构建时间', '边缘函数'],
  NETLIFY: ['构建分钟', '函数调用', '带宽使用', 'Forms提交']
}

const notifyChannels = [
  { id: 'email', label: '邮件通知', icon: Mail, color: 'text-blue-400' },
  { id: 'webhook', label: 'Webhook', icon: Webhook, color: 'text-purple-400' },
  { id: 'in-app', label: '站内通知', icon: Smartphone, color: 'text-green-400' }
]

export default function AlertsPage() {
  const { alerts, loading, error, addAlert, updateAlert, removeAlert, refetch } = useAlerts()
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingAlert, setEditingAlert] = useState<string | null>(null)
  const [selectedPlatform, setSelectedPlatform] = useState('CLOUDFLARE')
  const [selectedMetric, setSelectedMetric] = useState('')
  const [threshold, setThreshold] = useState(80)
  const [selectedChannels, setSelectedChannels] = useState<string[]>(['in-app'])
  const [saving, setSaving] = useState(false)

  const handleToggleChannel = (channelId: string) => {
    setSelectedChannels(prev =>
      prev.includes(channelId)
        ? prev.filter(c => c !== channelId)
        : [...prev, channelId]
    )
  }

  const handleSaveAlert = async () => {
    if (!selectedMetric || selectedChannels.length === 0) return

    setSaving(true)
    try {
      const alertData = {
        platform: selectedPlatform,
        metricType: selectedMetric,
        threshold: threshold,
        notifyChannels: selectedChannels,
        currentValue: 0,
        status: 'ACTIVE'
      }

      if (editingAlert) {
        await updateAlert(editingAlert, alertData)
      } else {
        await addAlert(alertData)
      }

      resetForm()
    } catch (err) {
      console.error('保存告警失败:', err)
    } finally {
      setSaving(false)
    }
  }

  const resetForm = () => {
    setShowAddModal(false)
    setEditingAlert(null)
    setSelectedPlatform('CLOUDFLARE')
    setSelectedMetric('')
    setThreshold(80)
    setSelectedChannels(['in-app'])
  }

  const handleEdit = (alert: any) => {
    setEditingAlert(alert.id)
    setSelectedPlatform(alert.platform)
    setSelectedMetric(alert.metricType)
    setThreshold(alert.threshold)
    setSelectedChannels(alert.notifyChannels)
    setShowAddModal(true)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'text-red-400 bg-red-500/10'
      case 'RESOLVED': return 'text-green-400 bg-green-500/10'
      case 'MUTED': return 'text-gray-400 bg-gray-500/10'
      default: return 'text-gray-400 bg-gray-500/10'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ACTIVE': return '活跃'
      case 'RESOLVED': return '已解决'
      case 'MUTED': return '已静音'
      default: return status
    }
  }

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
          <h1 className="text-2xl font-display font-bold text-gray-100">告警设置</h1>
          <p className="text-gray-500 mt-1">配置配额告警规则，及时了解资源使用情况</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          添加告警
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: '总告警数', value: alerts.length, color: 'text-gray-400' },
          { label: '活跃告警', value: alerts.filter(a => a.status === 'ACTIVE').length, color: 'text-red-400' },
          { label: '已解决', value: alerts.filter(a => a.status === 'RESOLVED').length, color: 'text-green-400' },
          { label: '已静音', value: alerts.filter(a => a.status === 'MUTED').length, color: 'text-gray-500' }
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="card"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className={`text-2xl font-display font-bold mt-1 ${stat.color}`}>
              {stat.value}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="space-y-4">
        {alerts.length > 0 ? (
          alerts.map((alert, index) => {
            const platform = platforms.find(p => p.id === alert.platform)
            
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={getStatusColor(alert.status)}>
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-sm font-medium ${platform?.color}`}>
                          {platform?.name}
                        </span>
                        <span className="text-gray-600">•</span>
                        <span className="text-sm text-gray-300">{alert.metricType}</span>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-500">
                          阈值: <span className="text-gray-300 font-mono">{alert.threshold}%</span>
                        </span>
                        <span className="text-gray-500">
                          当前: <span className={`font-mono ${
                            alert.currentValue >= alert.threshold ? 'text-red-400' : 'text-gray-300'
                          }`}>{alert.currentValue}%</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-2">
                        {alert.notifyChannels.map((channelId: string) => {
                          const channel = notifyChannels.find(c => c.id === channelId)
                          if (!channel) return null
                          const Icon = channel.icon
                          return (
                            <div key={channelId} className={`p-1.5 rounded-lg ${channel.color} bg-dark-700`}>
                              <Icon className="w-3 h-3" />
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(alert.status)}`}>
                      {getStatusText(alert.status)}
                    </span>
                    
                    <button
                      onClick={() => handleEdit(alert)}
                      className="p-2 hover:bg-dark-700 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4 text-gray-400" />
                    </button>
                    
                    <button
                      onClick={() => removeAlert(alert.id)}
                      className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          })
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card text-center py-12"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dark-700 flex items-center justify-center">
              <Bell className="w-8 h-8 text-gray-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-200 mb-2">暂无告警规则</h3>
            <p className="text-sm text-gray-500 mb-4">创建您的第一个告警规则，及时了解配额使用情况</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary"
            >
              <Plus className="w-4 h-4 mr-2 inline" />
              创建告警
            </button>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showAddModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={resetForm}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-dark-800 rounded-2xl border border-dark-700 shadow-2xl z-50 p-6"
            >
              <h2 className="text-xl font-display font-bold text-gray-100 mb-6">
                {editingAlert ? '编辑告警规则' : '创建告警规则'}
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    平台
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {platforms.map(platform => (
                      <button
                        key={platform.id}
                        onClick={() => {
                          setSelectedPlatform(platform.id)
                          setSelectedMetric('')
                        }}
                        className={`p-3 rounded-lg border transition-all ${
                          selectedPlatform === platform.id
                            ? 'border-primary-500 bg-primary-500/10 text-primary-400'
                            : 'border-dark-600 text-gray-400 hover:border-dark-500'
                        }`}
                      >
                        {platform.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    监控指标
                  </label>
                  <select
                    value={selectedMetric}
                    onChange={(e) => setSelectedMetric(e.target.value)}
                    className="input-field w-full"
                  >
                    <option value="">选择指标</option>
                    {metrics[selectedPlatform as keyof typeof metrics]?.map(metric => (
                      <option key={metric} value={metric}>{metric}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    告警阈值: {threshold}%
                  </label>
                  <input
                    type="range"
                    min="50"
                    max="100"
                    value={threshold}
                    onChange={(e) => setThreshold(parseInt(e.target.value))}
                    className="w-full accent-primary-500"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    通知方式
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {notifyChannels.map(channel => {
                      const Icon = channel.icon
                      const isSelected = selectedChannels.includes(channel.id)
                      return (
                        <button
                          key={channel.id}
                          onClick={() => handleToggleChannel(channel.id)}
                          className={`p-3 rounded-lg border transition-all flex flex-col items-center gap-2 ${
                            isSelected
                              ? 'border-primary-500 bg-primary-500/10'
                              : 'border-dark-600 hover:border-dark-500'
                          }`}
                        >
                          <Icon className={`w-5 h-5 ${isSelected ? 'text-primary-400' : 'text-gray-500'}`} />
                          <span className={`text-xs ${isSelected ? 'text-primary-400' : 'text-gray-500'}`}>
                            {channel.label}
                          </span>
                          {isSelected && <Check className="w-4 h-4 text-primary-400" />}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={resetForm}
                    className="btn-secondary flex-1"
                    disabled={saving}
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSaveAlert}
                    disabled={!selectedMetric || selectedChannels.length === 0 || saving}
                    className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : null}
                    {editingAlert ? '保存更改' : '创建告警'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
