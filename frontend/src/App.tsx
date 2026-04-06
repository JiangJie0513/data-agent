import { useState } from 'react'
import {
  Database,
  Table2,
  Send,
  Sparkles,
  Copy,
  Check,
  ChevronRight,
  Loader2,
  FileJson,
  X,
  Play
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

// 模拟数据库表数据
const mockTables = [
  {
    name: 'users',
    rowCount: 15420,
    columns: ['id', 'name', 'email', 'created_at', 'status']
  },
  {
    name: 'orders',
    rowCount: 89234,
    columns: ['id', 'user_id', 'total', 'status', 'created_at']
  },
  {
    name: 'products',
    rowCount: 3256,
    columns: ['id', 'name', 'price', 'category_id', 'stock']
  },
  {
    name: 'categories',
    rowCount: 48,
    columns: ['id', 'name', 'parent_id']
  },
  {
    name: 'order_items',
    rowCount: 245678,
    columns: ['id', 'order_id', 'product_id', 'quantity', 'price']
  }
]

// 模拟查询结果
const mockResults = [
  { id: 1, name: '张三', email: 'zhangsan@example.com', orders: 15, total_spent: '¥12,580' },
  { id: 2, name: '李四', email: 'lisi@example.com', orders: 8, total_spent: '¥6,240' },
  { id: 3, name: '王五', email: 'wangwu@example.com', orders: 23, total_spent: '¥18,920' },
  { id: 4, name: '赵六', email: 'zhaoliu@example.com', orders: 5, total_spent: '¥3,150' },
  { id: 5, name: '钱七', email: 'qianqi@example.com', orders: 12, total_spent: '¥9,870' }
]

// 模拟 SQL 生成
const mockSQL = `SELECT 
  u.id,
  u.name,
  u.email,
  COUNT(o.id) AS orders,
  CONCAT('¥', FORMAT(SUM(o.total), 0)) AS total_spent
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
WHERE u.status = 'active'
GROUP BY u.id, u.name, u.email
HAVING COUNT(o.id) > 0
ORDER BY total_spent DESC
LIMIT 10;`

interface TableItemProps {
  table: typeof mockTables[0]
  isSelected: boolean
  onClick: () => void
}

function TableItem({ table, isSelected, onClick }: TableItemProps) {
  const [expanded, setExpanded] = useState(false)
  
  return (
    <div className="border-b border-border/50 last:border-0">
      <button
        onClick={() => {
          setExpanded(!expanded)
          onClick()
        }}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2.5 text-left transition-colors hover:bg-muted/50",
          isSelected && "bg-primary/10 text-primary"
        )}
      >
        <ChevronRight
          className={cn(
            "h-4 w-4 transition-transform text-muted-foreground",
            expanded && "rotate-90"
          )}
        />
        <Table2 className="h-4 w-4 text-muted-foreground" />
        <span className="flex-1 font-medium text-sm">{table.name}</span>
        <span className="text-xs text-muted-foreground">
          {table.rowCount.toLocaleString()}
        </span>
      </button>
      {expanded && (
        <div className="bg-muted/30 px-3 py-2 pl-10 animate-fade-in">
          {table.columns.map((col) => (
            <div
              key={col}
              className="text-xs text-muted-foreground py-1 font-mono"
            >
              {col}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function SQLEditor({ sql }: { sql: string }) {
  const [copied, setCopied] = useState(false)
  
  const handleCopy = async () => {
    await navigator.clipboard.writeText(sql)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  
  return (
    <div className="relative group">
      <div className="absolute right-3 top-3 flex gap-2">
        <Button
          size="sm"
          variant="ghost"
          className="h-7 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={handleCopy}
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 mr-1 text-green-500" />
              已复制
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 mr-1" />
              复制
            </>
          )}
        </Button>
      </div>
      <pre className="sql-block overflow-x-auto">
        <code className="text-foreground/90">{sql}</code>
      </pre>
    </div>
  )
}

function ResultsTable({ data }: { data: typeof mockResults }) {
  const columns = Object.keys(data[0] || {})
  
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col} className="uppercase text-xs tracking-wider">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
              {columns.map((col) => (
                <td key={col}>{String(row[col as keyof typeof row])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function QueryInput({
  value,
  onChange,
  onSubmit,
  isLoading
}: {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  isLoading: boolean
}) {
  return (
    <div className="relative">
      <div className="absolute left-4 top-4 text-primary">
        <Sparkles className="h-5 w-5" />
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="用自然语言描述你想查询的数据..."
        className="w-full h-32 bg-muted/50 border border-border rounded-xl pl-12 pr-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary placeholder:text-muted-foreground/60"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            onSubmit()
          }
        }}
      />
      <div className="absolute right-3 bottom-3 flex items-center gap-2">
        <span className="text-xs text-muted-foreground">
          Ctrl + Enter 发送
        </span>
        <Button
          onClick={onSubmit}
          disabled={!value.trim() || isLoading}
          size="sm"
          className="gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              生成中
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              生成 SQL
            </>
          )}
        </Button>
      </div>
    </div>
  )
}

export default function App() {
  const [query, setQuery] = useState('')
  const [generatedSQL, setGeneratedSQL] = useState('')
  const [results, setResults] = useState<typeof mockResults | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedTable, setSelectedTable] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'sql' | 'results'>('sql')
  
  const handleGenerate = async () => {
    if (!query.trim()) return
    
    setIsLoading(true)
    
    // 模拟 API 调用
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    setGeneratedSQL(mockSQL)
    setResults(mockResults)
    setActiveTab('sql')
    setIsLoading(false)
  }
  
  const handleClear = () => {
    setQuery('')
    setGeneratedSQL('')
    setResults(null)
    setActiveTab('sql')
  }
  
  return (
    <div className="min-h-screen bg-background flex">
      {/* 侧边栏 */}
      <aside className="w-64 border-r border-border bg-card/50 flex flex-col">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/20">
              <Database className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="font-semibold text-lg">Data Agent</h1>
              <p className="text-xs text-muted-foreground">智能数据助手</p>
            </div>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <div className="p-3">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2">
              数据表
            </h2>
            <div className="rounded-lg border border-border overflow-hidden bg-card">
              {mockTables.map((table) => (
                <TableItem
                  key={table.name}
                  table={table}
                  isSelected={selectedTable === table.name}
                  onClick={() => setSelectedTable(table.name)}
                />
              ))}
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span>已连接数据库</span>
          </div>
        </div>
      </aside>
      
      {/* 主内容区 */}
      <main className="flex-1 flex flex-col">
        {/* 顶部查询区 */}
        <div className="p-6 border-b border-border">
          <Card className="border-0 shadow-none bg-transparent">
            <CardHeader className="p-0 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl">自然语言查询</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    输入您的问题，AI 将自动生成 SQL 并执行查询
                  </p>
                </div>
                {(query || generatedSQL) && (
                  <Button variant="ghost" size="sm" onClick={handleClear}>
                    <X className="h-4 w-4 mr-1" />
                    清空
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <QueryInput
                value={query}
                onChange={setQuery}
                onSubmit={handleGenerate}
                isLoading={isLoading}
              />
            </CardContent>
          </Card>
        </div>
        
        {/* 结果区 */}
        <div className="flex-1 p-6 overflow-hidden flex flex-col">
          {generatedSQL || results ? (
            <div className="flex-1 flex flex-col overflow-hidden animate-fade-in">
              {/* 标签切换 */}
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={() => setActiveTab('sql')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                    activeTab === 'sql'
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <FileJson className="h-4 w-4" />
                  SQL 语句
                </button>
                <button
                  onClick={() => setActiveTab('results')}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors",
                    activeTab === 'results'
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <Table2 className="h-4 w-4" />
                  查询结果
                  {results && (
                    <span className="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-primary-foreground/20">
                      {results.length}
                    </span>
                  )}
                </button>
                
                <div className="flex-1" />
                
                {generatedSQL && (
                  <Button size="sm" variant="outline" className="gap-2">
                    <Play className="h-4 w-4" />
                    执行查询
                  </Button>
                )}
              </div>
              
              {/* 内容区 */}
              <div className="flex-1 overflow-auto">
                {activeTab === 'sql' && generatedSQL && (
                  <SQLEditor sql={generatedSQL} />
                )}
                {activeTab === 'results' && results && (
                  <ResultsTable data={results} />
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center max-w-md">
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <Sparkles className="h-10 w-10 text-primary" />
                </div>
                <h2 className="text-xl font-semibold mb-2">开始您的数据探索</h2>
                <p className="text-muted-foreground mb-6">
                  在上方输入自然语言问题，例如："查询消费金额前10的活跃用户"
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {[
                    '查询最近7天的订单数量',
                    '统计各品类商品数量',
                    '找出消费最多的用户'
                  ].map((example) => (
                    <button
                      key={example}
                      onClick={() => setQuery(example)}
                      className="px-3 py-1.5 text-sm bg-muted/50 hover:bg-muted rounded-full transition-colors"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
