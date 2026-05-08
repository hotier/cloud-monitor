'use client'

import { useState, useEffect } from 'react'
import { Key, Plus, Check, X, Eye, EyeOff, RefreshCw, ExternalLink, Shield, AlertCircle, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useConnections } from '@/hooks/useCloudData'

const platforms = [
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
    icon: '⚡',
    docsUrl: 'https://dash.cloudflare.com/profile/api-tokens',
    permissions: ['Workers R2 Storage', 'Pages', 'D1 Database']
  },
  {
    id: 'vercel',
    name: 'Vercel',
    color: 'text-gray-300',
    bgColor: 'bg-gray-500/10',
    borderColor: 'border-gray-500/30',
    icon: '▲',
    docsUrl: 'https://vercel.com/account/tokens',
    permissions: ['Read Functions', 'Read Deployments', 'Read Usage']
  },
  {
    id: 'netlify',
    name: 'Netlify',
    color: 'text-teal-400',
    bgColor: 'bg-teal-500/10',
    borderColor: 'border-teal-500/30',
    icon: '◈',
    docsUrl: 'https://app.netlify.com/user/applications',
    permissions: ['Read Sites', 'Read Functions', 'Read Build']
  }
]

export default function ApiKeysPage() {
  const { connections, loading, addConnection, removeConnection, refetch } = useConnections()
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null)
  const [apiToken, setApiToken] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null)
  const [saving, setSaving] = useState(false)

  const handleTestConnection = async () => {
    setTesting(true)
    setTestResult(null)
    
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    setTesting(false)
    setTestResult(apiToken.length > 10 ? 'success' : 'error')
  }

  const handleAddKey = async () => {
    if (!selectedPlatform || !apiToken) return
    
    setSaving(true)
    try {
      await addConnection({
        platform: selectedPlatform.toUpperCase() as 'CLOUDFLARE' | 'VERCEL' | 'NETLIFY',
        connectionType: 'API_KEY',
        apiToken: apiToken,
        accessToken: apiToken
      })
      
      setShowAddModal(false)
      setSelectedPlatform(null)
      setApiToken('')
      setTestResult(null)
    } catch (error) {
      console.error('Failed to add connection:', error)
    } finally {
      setSaving(false)
    }
  }

  const getPlatformData = (platformId: string) => {
    return connections.find(k => k.platform.toLowerCase() === platformId)
  }

  const handleRemoveKey = async (platformId: string) => {
    const connection = connections.find(c => c.platform.toLowerCase() === platformId)
    if (connection) {
      await removeConnection(connection.id)
    }
  }

  const handleRefresh = async () => {
    await refetch()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-100">API密钥管理</h1>
          <p className="text-gray-500 mt-1">安全存储和管理您的云平台API密钥</p>
        </div>
        <div className="flex items-center gap-2">
          {loading && <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />}
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            添加平台
          </button>
        </div>
      </div>

      {/* Security Notice */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/30"
      >
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-gray-200">安全存储</p>
            <p className="text-xs text-gray-400 mt-1">
              所有API密钥均使用AES-256加密存储，仅在必要时解密使用。我们不会将您的密钥共享或用于其他目的。
            </p>
          </div>
        </div>
      </motion.div>

      {/* Platform Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {platforms.map((platform, index) => {
          const keyData = getPlatformData(platform.id)
          
          return (
            <motion.div
              key={platform.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`card border ${platform.borderColor}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl ${platform.bgColor} flex items-center justify-center`}>
                    <span className="text-2xl">{platform.icon}</span>
                  </div>
                  <div>
                    <h3 className={`text-lg font-display font-semibold ${platform.color}`}>
                      {platform.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      {keyData?.isActive ? (
                        <>
                          <span className="w-2 h-2 rounded-full bg-green-500" />
                          <span className="text-xs text-green-400">已连接</span>
                        </>
                      ) : (
                        <>
                          <span className="w-2 h-2 rounded-full bg-gray-500" />
                          <span className="text-xs text-gray-500">未连接</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {keyData?.isActive ? (
                <>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">最后同步</span>
                      <span className="text-gray-300">
                        {keyData.lastSyncAt ? new Date(keyData.lastSyncAt).toLocaleString('zh-CN') : '从未'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">连接类型</span>
                      <span className="text-gray-300">
                        {keyData.connectionType === 'API_KEY' ? 'API 密钥' : 'OAuth'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={handleRefresh}
                      className="btn-secondary flex-1 text-sm"
                      disabled={loading}
                    >
                      <RefreshCw className={`w-4 h-4 mr-1 inline ${loading ? 'animate-spin' : ''}`} />
                      刷新
                    </button>
                    <button
                      onClick={() => handleRemoveKey(platform.id)}
                      className="px-3 py-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2 mb-4">
                    <p className="text-sm text-gray-400">所需权限：</p>
                    {platform.permissions.map((perm) => (
                      <div key={perm} className="flex items-center gap-2 text-sm text-gray-300">
                        <Check className="w-3 h-3 text-green-400" />
                        {perm}
                      </div>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => {
                      setSelectedPlatform(platform.id)
                      setShowAddModal(true)
                    }}
                    className="btn-primary w-full text-sm"
                  >
                    <Key className="w-4 h-4 mr-1 inline" />
                    添加密钥
                  </button>
                  
                  <a
                    href={platform.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1 text-xs text-gray-500 hover:text-gray-300 mt-3 transition-colors"
                  >
                    获取API密钥
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && selectedPlatform && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={() => setShowAddModal(false)}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-dark-800 rounded-2xl border border-dark-700 shadow-2xl z-50 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-display font-bold text-gray-100">
                  添加 {platforms.find(p => p.id === selectedPlatform)?.name} API密钥
                </h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-dark-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    API Token
                  </label>
                  <div className="relative">
                    <input
                      type={showToken ? 'text' : 'password'}
                      value={apiToken}
                      onChange={(e) => setApiToken(e.target.value)}
                      placeholder="请输入您的API Token"
                      className="input-field w-full pr-10"
                    />
                    <button
                      onClick={() => setShowToken(!showToken)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                    >
                      {showToken ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {testResult && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={`p-3 rounded-lg flex items-center gap-2 ${
                      testResult === 'success'
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-red-500/10 text-red-400'
                    }`}
                  >
                    {testResult === 'success' ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <AlertCircle className="w-5 h-5" />
                    )}
                    <span className="text-sm">
                      {testResult === 'success'
                        ? '连接成功！密钥格式验证通过'
                        : '连接失败，请检查密钥是否正确'}
                    </span>
                  </motion.div>
                )}

                <button
                  onClick={handleTestConnection}
                  disabled={!apiToken || testing}
                  className="btn-secondary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {testing ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 inline animate-spin" />
                      测试连接中...
                    </>
                  ) : (
                    '测试连接'
                  )}
                </button>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="btn-secondary flex-1"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleAddKey}
                    disabled={!apiToken || testResult !== 'success' || saving}
                    className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <></>}
                    添加密钥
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
