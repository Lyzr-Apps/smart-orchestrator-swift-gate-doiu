'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  FiSearch, FiSun, FiMoon, FiSend, FiX, FiChevronUp, FiChevronDown,
  FiMenu, FiBarChart2, FiSettings, FiFileText, FiTrendingUp, FiTrendingDown,
  FiUsers, FiDollarSign, FiClock, FiActivity, FiMessageSquare, FiChevronLeft,
  FiChevronRight, FiFilter, FiZap, FiTarget, FiLayers, FiArrowRight
} from 'react-icons/fi'
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, ResponsiveContainer, Area, AreaChart,
  Tooltip as RechartsTooltip, Legend
} from 'recharts'

// ============================================================================
// CONSTANTS
// ============================================================================

const AGENT_ID = '69988fe483c6cf5f620272d8'

const CHART_COLORS = [
  'hsl(160, 85%, 35%)',
  'hsl(45, 95%, 50%)',
  'hsl(280, 65%, 55%)',
  'hsl(200, 70%, 50%)',
  'hsl(340, 75%, 55%)',
]

// ============================================================================
// MOCK DATA
// ============================================================================

const MOCK_KPI_DATA = [
  { id: 'revenue', label: 'Total Revenue', value: '$2.4M', change: 12.5, trend: 'up' as const, icon: 'dollar' },
  { id: 'users', label: 'Active Users', value: '18,492', change: 8.3, trend: 'up' as const, icon: 'users' },
  { id: 'conversion', label: 'Conversion Rate', value: '3.24%', change: -0.8, trend: 'down' as const, icon: 'target' },
  { id: 'session', label: 'Avg Session', value: '4m 32s', change: 5.1, trend: 'up' as const, icon: 'clock' },
]

const MOCK_MONTHLY_DATA = [
  { month: 'Jan', revenue: 185000, users: 12400, conversions: 402 },
  { month: 'Feb', revenue: 198000, users: 13100, conversions: 428 },
  { month: 'Mar', revenue: 215000, users: 14200, conversions: 461 },
  { month: 'Apr', revenue: 192000, users: 13800, conversions: 445 },
  { month: 'May', revenue: 228000, users: 15300, conversions: 497 },
  { month: 'Jun', revenue: 245000, users: 16100, conversions: 522 },
  { month: 'Jul', revenue: 238000, users: 15800, conversions: 512 },
  { month: 'Aug', revenue: 262000, users: 17200, conversions: 558 },
  { month: 'Sep', revenue: 275000, users: 17800, conversions: 577 },
  { month: 'Oct', revenue: 258000, users: 17000, conversions: 551 },
  { month: 'Nov', revenue: 290000, users: 18100, conversions: 587 },
  { month: 'Dec', revenue: 310000, users: 18492, conversions: 599 },
]

const MOCK_CATEGORY_DATA = [
  { category: 'Electronics', revenue: 845000, growth: 15.2 },
  { category: 'Fashion', revenue: 620000, growth: 8.7 },
  { category: 'Home & Garden', revenue: 435000, growth: 12.1 },
  { category: 'Sports', revenue: 328000, growth: -2.3 },
  { category: 'Books', revenue: 215000, growth: 5.8 },
  { category: 'Food & Drink', revenue: 180000, growth: 22.4 },
]

const MOCK_TRAFFIC_DATA = [
  { name: 'Organic Search', value: 42, fill: CHART_COLORS[0] },
  { name: 'Direct', value: 28, fill: CHART_COLORS[1] },
  { name: 'Social Media', value: 18, fill: CHART_COLORS[3] },
  { name: 'Email', value: 8, fill: CHART_COLORS[2] },
  { name: 'Referral', value: 4, fill: CHART_COLORS[4] },
]

type TransactionStatus = 'Active' | 'Inactive' | 'Pending'

interface Transaction {
  id: string
  name: string
  category: string
  amount: number
  status: TransactionStatus
  date: string
}

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'TXN-001', name: 'Premium Subscription', category: 'Electronics', amount: 299.99, status: 'Active', date: '2025-01-15' },
  { id: 'TXN-002', name: 'Office Supplies Bundle', category: 'Home & Garden', amount: 145.50, status: 'Active', date: '2025-01-14' },
  { id: 'TXN-003', name: 'Running Shoes Pro', category: 'Sports', amount: 189.00, status: 'Inactive', date: '2025-01-14' },
  { id: 'TXN-004', name: 'Wireless Earbuds', category: 'Electronics', amount: 79.99, status: 'Active', date: '2025-01-13' },
  { id: 'TXN-005', name: 'Organic Tea Set', category: 'Food & Drink', amount: 42.00, status: 'Active', date: '2025-01-13' },
  { id: 'TXN-006', name: 'Designer Jacket', category: 'Fashion', amount: 350.00, status: 'Pending', date: '2025-01-12' },
  { id: 'TXN-007', name: 'Smart Home Hub', category: 'Electronics', amount: 199.99, status: 'Active', date: '2025-01-12' },
  { id: 'TXN-008', name: 'Garden Tool Set', category: 'Home & Garden', amount: 85.00, status: 'Inactive', date: '2025-01-11' },
  { id: 'TXN-009', name: 'Programming Guide', category: 'Books', amount: 45.99, status: 'Active', date: '2025-01-11' },
  { id: 'TXN-010', name: 'Yoga Mat Premium', category: 'Sports', amount: 68.00, status: 'Active', date: '2025-01-10' },
  { id: 'TXN-011', name: 'Bluetooth Speaker', category: 'Electronics', amount: 129.99, status: 'Active', date: '2025-01-10' },
  { id: 'TXN-012', name: 'Winter Coat', category: 'Fashion', amount: 275.00, status: 'Pending', date: '2025-01-09' },
  { id: 'TXN-013', name: 'Coffee Machine', category: 'Food & Drink', amount: 389.00, status: 'Active', date: '2025-01-09' },
  { id: 'TXN-014', name: 'Desk Lamp LED', category: 'Home & Garden', amount: 55.00, status: 'Active', date: '2025-01-08' },
  { id: 'TXN-015', name: 'Fitness Tracker', category: 'Electronics', amount: 149.99, status: 'Inactive', date: '2025-01-08' },
  { id: 'TXN-016', name: 'Science Fiction Novel', category: 'Books', amount: 24.99, status: 'Active', date: '2025-01-07' },
  { id: 'TXN-017', name: 'Tennis Racket', category: 'Sports', amount: 210.00, status: 'Active', date: '2025-01-07' },
  { id: 'TXN-018', name: 'Silk Scarf', category: 'Fashion', amount: 95.00, status: 'Active', date: '2025-01-06' },
  { id: 'TXN-019', name: 'Air Purifier', category: 'Home & Garden', amount: 230.00, status: 'Pending', date: '2025-01-06' },
  { id: 'TXN-020', name: 'Protein Powder Pack', category: 'Food & Drink', amount: 65.00, status: 'Active', date: '2025-01-05' },
  { id: 'TXN-021', name: 'Mechanical Keyboard', category: 'Electronics', amount: 175.00, status: 'Active', date: '2025-01-05' },
  { id: 'TXN-022', name: 'Canvas Sneakers', category: 'Fashion', amount: 88.00, status: 'Active', date: '2025-01-04' },
  { id: 'TXN-023', name: 'Cookbook Collection', category: 'Books', amount: 55.00, status: 'Inactive', date: '2025-01-04' },
  { id: 'TXN-024', name: 'Camping Tent', category: 'Sports', amount: 320.00, status: 'Active', date: '2025-01-03' },
  { id: 'TXN-025', name: 'Gourmet Spice Set', category: 'Food & Drink', amount: 48.00, status: 'Active', date: '2025-01-03' },
]

const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Books', 'Food & Drink']

const NAV_ITEMS = [
  { label: 'Dashboard', icon: FiBarChart2, active: true },
  { label: 'Reports', icon: FiFileText, active: false },
  { label: 'Settings', icon: FiSettings, active: false },
]

// ============================================================================
// TYPES
// ============================================================================

interface AgentInsight {
  insight: string
  key_findings: string[]
  recommendation: string
  confidence: 'high' | 'medium' | 'low'
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'error'
  content: string
  agentData?: AgentInsight
  timestamp: string
}

// ============================================================================
// HELPER COMPONENTS & FUNCTIONS
// ============================================================================

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function getKpiIcon(iconName: string) {
  switch (iconName) {
    case 'dollar': return <FiDollarSign className="w-5 h-5" />
    case 'users': return <FiUsers className="w-5 h-5" />
    case 'target': return <FiTarget className="w-5 h-5" />
    case 'clock': return <FiClock className="w-5 h-5" />
    default: return <FiActivity className="w-5 h-5" />
  }
}

function getConfidenceBadgeStyle(confidence: string): string {
  switch (confidence) {
    case 'high': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
    case 'medium': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
    case 'low': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    default: return 'bg-muted text-muted-foreground'
  }
}

function getStatusBadgeStyle(status: string): string {
  switch (status) {
    case 'Active': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
    case 'Inactive': return 'bg-gray-100 text-gray-600 dark:bg-gray-800/50 dark:text-gray-400'
    case 'Pending': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
    default: return 'bg-muted text-muted-foreground'
  }
}

// ============================================================================
// ERROR BOUNDARY
// ============================================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================================
// SUB COMPONENTS
// ============================================================================

function KpiCard({ kpi, index, loading }: { kpi: typeof MOCK_KPI_DATA[0]; index: number; loading: boolean }) {
  const delayClass = index === 0 ? 'animate-fadeIn-delay-1' : index === 1 ? 'animate-fadeIn-delay-2' : index === 2 ? 'animate-fadeIn-delay-3' : 'animate-fadeIn-delay-4'

  if (loading) {
    return (
      <Card className="glass-card">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
          <Skeleton className="h-8 w-24 mb-1" />
          <Skeleton className="h-4 w-20" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={`glass-card transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${delayClass}`}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
            {getKpiIcon(kpi.icon)}
          </div>
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${kpi.trend === 'up' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
            {kpi.trend === 'up' ? <FiTrendingUp className="w-3 h-3" /> : <FiTrendingDown className="w-3 h-3" />}
            {Math.abs(kpi.change)}%
          </div>
        </div>
        <div className="text-2xl font-bold tracking-tight text-foreground">{kpi.value}</div>
        <div className="text-sm text-muted-foreground mt-0.5">{kpi.label}</div>
      </CardContent>
    </Card>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 p-3">
      <div className="flex gap-1">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
      <span className="text-xs text-muted-foreground">Analyzing...</span>
    </div>
  )
}

function AgentResponseCard({ data }: { data: AgentInsight }) {
  const findings = Array.isArray(data?.key_findings) ? data.key_findings : []

  return (
    <div className="space-y-3">
      <div className="text-sm text-foreground">{renderMarkdown(data?.insight ?? '')}</div>
      {findings.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Key Findings</div>
          <ul className="space-y-1">
            {findings.map((finding, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                <span>{finding}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {data?.recommendation && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
          <div className="text-xs font-semibold text-primary mb-1 flex items-center gap-1"><FiZap className="w-3 h-3" /> Recommendation</div>
          <p className="text-sm">{data.recommendation}</p>
        </div>
      )}
      {data?.confidence && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Confidence:</span>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getConfidenceBadgeStyle(data.confidence)}`}>{data.confidence}</span>
        </div>
      )}
    </div>
  )
}

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================

export default function Page() {
  // Theme
  const [isDark, setIsDark] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Sidebar
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [activeNav, setActiveNav] = useState('Dashboard')

  // Loading
  const [initialLoading, setInitialLoading] = useState(true)

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [dateRange, setDateRange] = useState('Last 30 Days')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All')

  // Table
  const [tablePage, setTablePage] = useState(1)
  const [sortColumn, setSortColumn] = useState<keyof Transaction>('date')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const ROWS_PER_PAGE = 8

  // Chat
  const [chatOpen, setChatOpen] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatLoading, setChatLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Initialize theme & loading
  useEffect(() => {
    setMounted(true)
    const savedTheme = localStorage.getItem('dashboard-theme')
    if (savedTheme === 'dark') {
      setIsDark(true)
      document.documentElement.classList.add('dark')
    }
    const timer = setTimeout(() => setInitialLoading(false), 1200)
    return () => clearTimeout(timer)
  }, [])

  // Scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, chatLoading])

  // Toggle dark mode
  const toggleTheme = useCallback(() => {
    setIsDark(prev => {
      const next = !prev
      if (next) {
        document.documentElement.classList.add('dark')
        localStorage.setItem('dashboard-theme', 'dark')
      } else {
        document.documentElement.classList.remove('dark')
        localStorage.setItem('dashboard-theme', 'light')
      }
      return next
    })
  }, [])

  // ---- Filtering Logic ----
  const filteredTransactions = React.useMemo(() => {
    if (!showSampleData) return []
    let data = [...MOCK_TRANSACTIONS]
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      data = data.filter(t => t.name.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) || t.category.toLowerCase().includes(q))
    }
    if (categoryFilter !== 'All') {
      data = data.filter(t => t.category === categoryFilter)
    }
    if (statusFilter !== 'All') {
      data = data.filter(t => t.status === statusFilter)
    }
    data.sort((a, b) => {
      const aVal = a[sortColumn]
      const bVal = b[sortColumn]
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal
      }
      return sortDir === 'asc' ? String(aVal).localeCompare(String(bVal)) : String(bVal).localeCompare(String(aVal))
    })
    return data
  }, [showSampleData, searchQuery, categoryFilter, statusFilter, sortColumn, sortDir])

  const paginatedTransactions = React.useMemo(() => {
    const start = (tablePage - 1) * ROWS_PER_PAGE
    return filteredTransactions.slice(start, start + ROWS_PER_PAGE)
  }, [filteredTransactions, tablePage])

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / ROWS_PER_PAGE))

  const filteredKpis = React.useMemo(() => {
    if (!showSampleData) return MOCK_KPI_DATA
    if (!searchQuery) return MOCK_KPI_DATA
    const q = searchQuery.toLowerCase()
    return MOCK_KPI_DATA.filter(k => k.label.toLowerCase().includes(q) || k.value.toLowerCase().includes(q))
  }, [showSampleData, searchQuery])

  const filteredCategoryData = React.useMemo(() => {
    if (!showSampleData) return []
    if (categoryFilter === 'All') return MOCK_CATEGORY_DATA
    return MOCK_CATEGORY_DATA.filter(c => c.category === categoryFilter)
  }, [showSampleData, categoryFilter])

  // ---- Date Range Filter for Chart ----
  const filteredMonthlyData = React.useMemo(() => {
    if (!showSampleData) return []
    switch (dateRange) {
      case 'Last 7 Days': return MOCK_MONTHLY_DATA.slice(-1)
      case 'Last 30 Days': return MOCK_MONTHLY_DATA.slice(-3)
      case 'Last 90 Days': return MOCK_MONTHLY_DATA.slice(-6)
      case 'This Year': return MOCK_MONTHLY_DATA
      default: return MOCK_MONTHLY_DATA
    }
  }, [showSampleData, dateRange])

  // ---- Table Sort Handler ----
  const handleSort = (col: keyof Transaction) => {
    if (sortColumn === col) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(col)
      setSortDir('asc')
    }
    setTablePage(1)
  }

  // ---- Reset Filters ----
  const resetFilters = () => {
    setSearchQuery('')
    setDateRange('Last 30 Days')
    setCategoryFilter('All')
    setStatusFilter('All')
    setTablePage(1)
  }

  // ---- Chat ----
  const sendMessage = async () => {
    const msg = chatInput.trim()
    if (!msg || chatLoading) return

    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setChatMessages(prev => [...prev, { role: 'user', content: msg, timestamp: nowStr }])
    setChatInput('')
    setChatLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const contextParts = [
        `User question: ${msg}`,
        `Dashboard context:`,
        `- Date range: ${dateRange}`,
        `- Category filter: ${categoryFilter}`,
        `- Status filter: ${statusFilter}`,
        showSampleData ? `- KPIs: Revenue $2.4M (+12.5%), Users 18,492 (+8.3%), Conversion 3.24% (-0.8%), Avg Session 4m32s (+5.1%)` : '',
        showSampleData ? `- Top categories by revenue: ${MOCK_CATEGORY_DATA.slice(0, 3).map(c => `${c.category} ($${(c.revenue / 1000).toFixed(0)}K)`).join(', ')}` : '',
        showSampleData ? `- Traffic sources: Organic Search 42%, Direct 28%, Social 18%, Email 8%, Referral 4%` : '',
        showSampleData ? `- Total transactions visible: ${filteredTransactions.length}` : '- No sample data loaded',
      ].filter(Boolean).join('\n')

      const result = await callAIAgent(contextParts, AGENT_ID)

      if (result.success) {
        const parsed = result?.response?.result
        const agentData: AgentInsight = {
          insight: parsed?.insight ?? '',
          key_findings: Array.isArray(parsed?.key_findings) ? parsed.key_findings : [],
          recommendation: parsed?.recommendation ?? '',
          confidence: parsed?.confidence ?? 'medium',
        }
        const responseTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        setChatMessages(prev => [...prev, {
          role: 'assistant',
          content: agentData.insight,
          agentData,
          timestamp: responseTime,
        }])
      } else {
        const errTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        setChatMessages(prev => [...prev, {
          role: 'error',
          content: result?.error ?? 'An error occurred while analyzing. Please try again.',
          timestamp: errTime,
        }])
      }
    } catch {
      const errTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      setChatMessages(prev => [...prev, {
        role: 'error',
        content: 'Network error. Please check your connection and try again.',
        timestamp: errTime,
      }])
    } finally {
      setChatLoading(false)
      setActiveAgentId(null)
    }
  }

  if (!mounted) return null

  // ======================== RENDER ========================

  return (
    <ErrorBoundary>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground flex">
          {/* ===== MOBILE SIDEBAR OVERLAY ===== */}
          {mobileSidebarOpen && (
            <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMobileSidebarOpen(false)} />
          )}

          {/* ===== SIDEBAR ===== */}
          <aside className={`fixed top-0 left-0 h-full z-50 bg-card border-r border-border flex flex-col transition-all duration-300 ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 ${sidebarOpen ? 'w-60' : 'w-16'}`}>
            {/* Logo */}
            <div className="flex items-center gap-3 px-4 h-16 border-b border-border flex-shrink-0">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground flex-shrink-0">
                <FiLayers className="w-4 h-4" />
              </div>
              {sidebarOpen && <span className="font-bold text-lg tracking-tight text-foreground">Emerald</span>}
            </div>

            {/* Nav */}
            <nav className="flex-1 py-4 px-2 space-y-1">
              {NAV_ITEMS.map(item => {
                const Icon = item.icon
                const isActive = activeNav === item.label
                return (
                  <Tooltip key={item.label} delayDuration={300}>
                    <TooltipTrigger asChild>
                      <button onClick={() => setActiveNav(item.label)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
                        <Icon className="w-5 h-5 flex-shrink-0" />
                        {sidebarOpen && <span>{item.label}</span>}
                      </button>
                    </TooltipTrigger>
                    {!sidebarOpen && <TooltipContent side="right"><p>{item.label}</p></TooltipContent>}
                  </Tooltip>
                )
              })}
            </nav>

            {/* Collapse toggle (desktop only) */}
            <div className="hidden lg:flex px-2 pb-4">
              <button onClick={() => setSidebarOpen(prev => !prev)} className="w-full flex items-center justify-center p-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors">
                {sidebarOpen ? <FiChevronLeft className="w-4 h-4" /> : <FiChevronRight className="w-4 h-4" />}
              </button>
            </div>

            {/* Agent info */}
            <div className="px-3 pb-4 border-t border-border pt-3">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId ? 'bg-emerald-400 animate-pulse' : 'bg-muted-foreground/40'}`} />
                {sidebarOpen && (
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-foreground truncate">Insights Agent</div>
                    <div className="text-[10px] text-muted-foreground">{activeAgentId ? 'Processing...' : 'Ready'}</div>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* ===== MAIN CONTENT ===== */}
          <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-60' : 'lg:ml-16'}`}>
            {/* ===== TOP HEADER ===== */}
            <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
              <div className="flex items-center justify-between h-16 px-4 lg:px-6">
                <div className="flex items-center gap-3">
                  <button onClick={() => setMobileSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-muted-foreground hover:bg-muted">
                    <FiMenu className="w-5 h-5" />
                  </button>
                  <div className="relative hidden sm:block">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Search dashboard..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 w-64 bg-muted/50 border-border h-9 text-sm" />
                    {searchQuery && (
                      <button onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        <FiX className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Sample data toggle */}
                  <div className="flex items-center gap-2">
                    <Label htmlFor="sample-data" className="text-xs text-muted-foreground hidden sm:inline">Sample Data</Label>
                    <Switch id="sample-data" checked={showSampleData} onCheckedChange={setShowSampleData} />
                  </div>

                  <Separator orientation="vertical" className="h-6 hidden sm:block" />

                  {/* Theme toggle */}
                  <Tooltip delayDuration={300}>
                    <TooltipTrigger asChild>
                      <button onClick={toggleTheme} className="p-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors">
                        {isDark ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent><p>{isDark ? 'Light mode' : 'Dark mode'}</p></TooltipContent>
                  </Tooltip>

                  {/* Avatar */}
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold text-sm">A</div>
                </div>
              </div>

              {/* Mobile search */}
              <div className="sm:hidden px-4 pb-3">
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 bg-muted/50 border-border h-9 text-sm" />
                </div>
              </div>
            </header>

            {/* ===== FILTER BAR ===== */}
            <div className="px-4 lg:px-6 py-3 border-b border-border bg-background/50">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <FiFilter className="w-4 h-4" />
                  <span className="text-xs font-medium">Filters:</span>
                </div>

                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger className="w-[140px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Last 7 Days">Last 7 Days</SelectItem>
                    <SelectItem value="Last 30 Days">Last 30 Days</SelectItem>
                    <SelectItem value="Last 90 Days">Last 90 Days</SelectItem>
                    <SelectItem value="This Year">This Year</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[140px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex items-center gap-1">
                  {(['All', 'Active', 'Inactive'] as const).map(status => (
                    <button key={status} onClick={() => { setStatusFilter(status); setTablePage(1); }} className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${statusFilter === status ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
                      {status}
                    </button>
                  ))}
                </div>

                {(searchQuery || categoryFilter !== 'All' || statusFilter !== 'All' || dateRange !== 'Last 30 Days') && (
                  <button onClick={resetFilters} className="text-xs text-primary hover:underline ml-auto">Reset all</button>
                )}
              </div>
            </div>

            {/* ===== SCROLLABLE CONTENT ===== */}
            <div className="p-4 lg:p-6 space-y-6 overflow-y-auto custom-scrollbar">
              {/* Page title */}
              <div className="animate-fadeIn">
                <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-sm text-muted-foreground mt-0.5">{showSampleData ? 'Viewing analytics overview with sample data' : 'Toggle sample data to see the dashboard in action'}</p>
              </div>

              {/* ===== KPI CARDS ===== */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {filteredKpis.map((kpi, i) => (
                  <KpiCard key={kpi.id} kpi={kpi} index={i} loading={initialLoading} />
                ))}
                {filteredKpis.length === 0 && showSampleData && (
                  <div className="col-span-full text-center py-8 text-muted-foreground text-sm">No KPIs match your search</div>
                )}
              </div>

              {/* ===== CHARTS ROW ===== */}
              {showSampleData ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Revenue Trend */}
                  <Card className="glass-card animate-fadeIn-delay-2">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold flex items-center gap-2">
                        <FiTrendingUp className="w-4 h-4 text-primary" />
                        Revenue Trend
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {initialLoading ? (
                        <Skeleton className="h-[240px] w-full rounded-lg" />
                      ) : (
                        <ResponsiveContainer width="100%" height={240}>
                          <AreaChart data={filteredMonthlyData}>
                            <defs>
                              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={CHART_COLORS[0]} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={CHART_COLORS[0]} stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(160, 20%, 85%)" strokeOpacity={0.3} />
                            <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="hsl(160, 25%, 40%)" />
                            <YAxis tick={{ fontSize: 11 }} stroke="hsl(160, 25%, 40%)" tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}K`} />
                            <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(160, 30%, 99%)', border: '1px solid hsl(160, 28%, 88%)', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']} />
                            <Area type="monotone" dataKey="revenue" stroke={CHART_COLORS[0]} fill="url(#revenueGradient)" strokeWidth={2.5} dot={{ r: 3, fill: CHART_COLORS[0] }} activeDot={{ r: 5 }} />
                          </AreaChart>
                        </ResponsiveContainer>
                      )}
                    </CardContent>
                  </Card>

                  {/* Category Performance */}
                  <Card className="glass-card animate-fadeIn-delay-3">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-semibold flex items-center gap-2">
                        <FiBarChart2 className="w-4 h-4 text-primary" />
                        Category Performance
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {initialLoading ? (
                        <Skeleton className="h-[240px] w-full rounded-lg" />
                      ) : filteredCategoryData.length === 0 ? (
                        <div className="h-[240px] flex items-center justify-center text-sm text-muted-foreground">No data for selected category</div>
                      ) : (
                        <ResponsiveContainer width="100%" height={240}>
                          <BarChart data={filteredCategoryData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(160, 20%, 85%)" strokeOpacity={0.3} />
                            <XAxis dataKey="category" tick={{ fontSize: 10 }} stroke="hsl(160, 25%, 40%)" angle={-20} textAnchor="end" height={50} />
                            <YAxis tick={{ fontSize: 11 }} stroke="hsl(160, 25%, 40%)" tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}K`} />
                            <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(160, 30%, 99%)', border: '1px solid hsl(160, 28%, 88%)', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']} />
                            <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                              {filteredCategoryData.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </CardContent>
                  </Card>

                  {/* Traffic Sources - Pie */}
                  <Card className="glass-card animate-fadeIn-delay-4 lg:col-span-2">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-semibold flex items-center gap-2">
                          <FiActivity className="w-4 h-4 text-primary" />
                          Traffic Sources
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {initialLoading ? (
                        <Skeleton className="h-[260px] w-full rounded-lg" />
                      ) : (
                        <div className="flex flex-col md:flex-row items-center gap-6">
                          <ResponsiveContainer width="100%" height={260}>
                            <PieChart>
                              <Pie data={MOCK_TRAFFIC_DATA} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" nameKey="name" strokeWidth={0}>
                                {MOCK_TRAFFIC_DATA.map((entry, index) => (
                                  <Cell key={`pie-${index}`} fill={entry.fill} />
                                ))}
                              </Pie>
                              <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(160, 30%, 99%)', border: '1px solid hsl(160, 28%, 88%)', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [`${value}%`, '']} />
                              <Legend verticalAlign="bottom" height={36} iconType="circle" iconSize={8} formatter={(value: string) => <span className="text-xs text-foreground">{value}</span>} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              ) : (
                /* Empty charts placeholder */
                <Card className="glass-card">
                  <CardContent className="py-16 text-center">
                    <FiBarChart2 className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">Charts and Analytics</h3>
                    <p className="text-sm text-muted-foreground max-w-md mx-auto">Enable &ldquo;Sample Data&rdquo; in the top header to see interactive charts with revenue trends, category performance, and traffic distribution.</p>
                  </CardContent>
                </Card>
              )}

              {/* ===== DATA TABLE ===== */}
              <Card className="glass-card animate-fadeIn">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      <FiFileText className="w-4 h-4 text-primary" />
                      Recent Transactions
                    </CardTitle>
                    {showSampleData && (
                      <Badge variant="secondary" className="text-xs">{filteredTransactions.length} records</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {!showSampleData ? (
                    <div className="py-12 text-center">
                      <FiFileText className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
                      <p className="text-sm text-muted-foreground">Enable sample data to see transaction records</p>
                    </div>
                  ) : filteredTransactions.length === 0 ? (
                    <div className="py-12 text-center">
                      <FiSearch className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
                      <p className="text-sm text-muted-foreground mb-3">No data matches your filters</p>
                      <Button variant="outline" size="sm" onClick={resetFilters}>Reset Filters</Button>
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              {[
                                { key: 'id' as const, label: 'ID' },
                                { key: 'name' as const, label: 'Name' },
                                { key: 'category' as const, label: 'Category' },
                                { key: 'amount' as const, label: 'Amount' },
                                { key: 'status' as const, label: 'Status' },
                                { key: 'date' as const, label: 'Date' },
                              ].map(col => (
                                <TableHead key={col.key} className="cursor-pointer select-none hover:text-foreground transition-colors text-xs" onClick={() => handleSort(col.key)}>
                                  <div className="flex items-center gap-1">
                                    {col.label}
                                    {sortColumn === col.key && (sortDir === 'asc' ? <FiChevronUp className="w-3 h-3" /> : <FiChevronDown className="w-3 h-3" />)}
                                  </div>
                                </TableHead>
                              ))}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {paginatedTransactions.map(tx => (
                              <TableRow key={tx.id} className="hover:bg-muted/50 transition-colors">
                                <TableCell className="text-xs font-mono text-muted-foreground">{tx.id}</TableCell>
                                <TableCell className="text-sm font-medium">{tx.name}</TableCell>
                                <TableCell><Badge variant="outline" className="text-xs">{tx.category}</Badge></TableCell>
                                <TableCell className="text-sm font-medium">${tx.amount.toFixed(2)}</TableCell>
                                <TableCell><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusBadgeStyle(tx.status)}`}>{tx.status}</span></TableCell>
                                <TableCell className="text-xs text-muted-foreground">{tx.date}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      {/* Pagination */}
                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                        <span className="text-xs text-muted-foreground">Page {tablePage} of {totalPages}</span>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" disabled={tablePage <= 1} onClick={() => setTablePage(p => Math.max(1, p - 1))} className="h-7 px-2">
                            <FiChevronLeft className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="sm" disabled={tablePage >= totalPages} onClick={() => setTablePage(p => Math.min(totalPages, p + 1))} className="h-7 px-2">
                            <FiChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* ===== AGENT STATUS ===== */}
              <Card className="glass-card">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2.5 h-2.5 rounded-full ${activeAgentId ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-600'}`} />
                      <div>
                        <span className="text-sm font-medium">Dashboard Insights Agent</span>
                        <span className="text-xs text-muted-foreground ml-2">AI-powered analytics</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px]">{activeAgentId ? 'Processing' : 'Ready'}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>

          {/* ===== FLOATING ACTION BUTTON ===== */}
          <Sheet open={chatOpen} onOpenChange={setChatOpen}>
            <SheetTrigger asChild>
              <button className="fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-primary/30">
                <FiMessageSquare className="w-6 h-6" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:w-[400px] p-0 flex flex-col bg-background border-l border-border">
              <SheetHeader className="px-4 pt-4 pb-3 border-b border-border flex-shrink-0">
                <SheetTitle className="flex items-center gap-2 text-base">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FiZap className="w-4 h-4 text-primary" />
                  </div>
                  Ask Insights
                </SheetTitle>
              </SheetHeader>

              {/* Chat messages */}
              <ScrollArea className="flex-1 px-4 py-3">
                <div className="space-y-4">
                  {chatMessages.length === 0 && !chatLoading && (
                    <div className="text-center py-12">
                      <FiMessageSquare className="w-10 h-10 mx-auto text-muted-foreground/30 mb-3" />
                      <p className="text-sm font-medium text-foreground mb-1">Ask about your data</p>
                      <p className="text-xs text-muted-foreground max-w-xs mx-auto">Ask questions about revenue trends, user behavior, category performance, or any other analytics insight.</p>
                      <div className="mt-4 space-y-2">
                        {['What are the top revenue drivers?', 'Why is conversion rate declining?', 'Summarize the overall performance'].map(suggestion => (
                          <button key={suggestion} onClick={() => { setChatInput(suggestion); }} className="block w-full text-left text-xs px-3 py-2 rounded-lg bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                            <FiArrowRight className="w-3 h-3 inline mr-2" />{suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-xl px-3.5 py-2.5 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : msg.role === 'error' ? 'bg-destructive/10 border border-destructive/20' : 'bg-muted'}`}>
                        {msg.role === 'user' && <p className="text-sm">{msg.content}</p>}
                        {msg.role === 'error' && <p className="text-sm text-destructive">{msg.content}</p>}
                        {msg.role === 'assistant' && msg.agentData && <AgentResponseCard data={msg.agentData} />}
                        {msg.role === 'assistant' && !msg.agentData && <p className="text-sm">{msg.content}</p>}
                        <p className={`text-[10px] mt-1.5 ${msg.role === 'user' ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>{msg.timestamp}</p>
                      </div>
                    </div>
                  ))}

                  {chatLoading && <TypingIndicator />}
                  <div ref={chatEndRef} />
                </div>
              </ScrollArea>

              {/* Chat input */}
              <div className="px-4 py-3 border-t border-border flex-shrink-0">
                <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex items-center gap-2">
                  <Input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask about your analytics..." className="flex-1 h-9 text-sm bg-muted/50" disabled={chatLoading} />
                  <Button type="submit" size="sm" disabled={chatLoading || !chatInput.trim()} className="h-9 w-9 p-0">
                    <FiSend className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </TooltipProvider>
    </ErrorBoundary>
  )
}
