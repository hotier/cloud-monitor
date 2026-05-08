'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Cloud, 
  CloudLightning, 
  Layers,
  Key, 
  Bell,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  Zap,
  type LucideIcon
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

interface MenuItem {
  icon: LucideIcon
  label: string
  href: string
  color?: string
}

const menuItems: { group: string; items: MenuItem[] }[] = [
  {
    group: '概览',
    items: [
      { icon: LayoutDashboard, label: '仪表板', href: '/' },
    ]
  },
  {
    group: '平台详情',
    items: [
      { icon: CloudLightning, label: 'Cloudflare', href: '/platforms/cloudflare', color: 'text-orange-400' },
      { icon: Zap, label: 'Vercel', href: '/platforms/vercel', color: 'text-gray-300' },
      { icon: Layers, label: 'Netlify', href: '/platforms/netlify', color: 'text-teal-400' },
    ]
  },
  {
    group: '管理',
    items: [
      { icon: Key, label: 'API密钥', href: '/settings/api-keys' },
      { icon: Bell, label: '告警设置', href: '/settings/alerts' },
      { icon: DollarSign, label: '成本分析', href: '/costs' },
    ]
  }
]

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname()

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 256 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="bg-dark-800 border-r border-dark-700 flex flex-col"
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-dark-700">
        {!collapsed && (
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/30">
              <Cloud className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-gray-100">Cloud Monitor</h1>
              <p className="text-xs text-gray-500">云平台监控</p>
            </div>
          </Link>
        )}
        {collapsed && (
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center mx-auto shadow-lg shadow-primary-500/30">
            <Cloud className="w-6 h-6 text-white" />
          </div>
        )}
      </div>

      <nav className="flex-1 py-6 px-3 space-y-6 overflow-y-auto">
        {menuItems.map((group, groupIndex) => (
          <div key={groupIndex}>
            {!collapsed && (
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-3">
                {group.group}
              </h3>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                      isActive 
                        ? 'bg-primary-500/10 text-primary-400 shadow-sm' 
                        : 'text-gray-400 hover:bg-dark-700 hover:text-gray-200'
                    )}
                  >
                    <Icon className={cn('w-5 h-5 flex-shrink-0', item.color || (isActive ? 'text-primary-400' : ''))} />
                    {!collapsed && (
                      <span className="font-medium text-sm">{item.label}</span>
                    )}
                    {isActive && !collapsed && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-400" />
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <button
        onClick={onToggle}
        className="p-3 border-t border-dark-700 hover:bg-dark-700 transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="w-5 h-5 text-gray-500 mx-auto" />
        ) : (
          <ChevronLeft className="w-5 h-5 text-gray-500 mx-auto" />
        )}
      </button>
    </motion.aside>
  )
}
