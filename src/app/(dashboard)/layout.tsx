'use client'

import { Bell, ChevronDown, Search, Menu, Cloud } from 'lucide-react'
import { useState } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import { useAppStore } from '@/store/useAppStore'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const { alerts } = useAppStore()

  return (
    <div className="min-h-screen bg-dark-900 flex">
      <Sidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />
      
      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-dark-800 border-b border-dark-700 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2 hover:bg-dark-700 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-400" />
            </button>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="搜索平台或指标..."
                className="input-field pl-10 w-80"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-dark-700 rounded-lg transition-colors">
              <Bell className="w-5 h-5 text-gray-400" />
              {alerts.filter(a => a.status === 'active').length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {alerts.filter(a => a.status === 'active').length}
                </span>
              )}
            </button>

            <div className="flex items-center gap-3 pl-4 border-l border-dark-700">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-200">Admin</p>
                <p className="text-xs text-gray-500">admin@example.com</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <span className="text-white font-semibold">A</span>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-500" />
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <div className="animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
