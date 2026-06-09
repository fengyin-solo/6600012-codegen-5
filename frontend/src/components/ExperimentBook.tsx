import { useState } from 'react'
import { useSimStore } from '../store/simulation'
import type { ExperimentRecord, SimMode } from '../types'

const MODE_LABELS: Record<SimMode, string> = {
  gravity: '🌍 重力吸引',
  collision: '💥 弹性碰撞',
  fluid: '💧 流体模拟',
  vortex: '🌀 漩涡旋转',
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

interface SaveDialogProps {
  onSave: (name: string, notes: string) => void
  onCancel: () => void
}

function SaveDialog({ onSave, onCancel }: SaveDialogProps) {
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-5 w-96 border border-gray-600 shadow-xl">
        <h3 className="text-white text-lg font-bold mb-4">📝 保存实验记录</h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-400 block mb-1">实验名称</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="留空将使用自动命名"
              className="w-full bg-gray-700 text-white rounded px-3 py-2 text-sm border border-gray-600 focus:border-blue-500 focus:outline-none"
              autoFocus
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 block mb-1">备注</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="记录实验结论、观察结果等..."
              rows={4}
              className="w-full bg-gray-700 text-white rounded px-3 py-2 text-sm border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
            />
          </div>
        </div>
        <div className="flex gap-2 mt-5">
          <button
            onClick={onCancel}
            className="flex-1 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded text-sm"
          >
            取消
          </button>
          <button
            onClick={() => onSave(name.trim(), notes.trim())}
            className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-sm font-medium"
          >
            ✅ 保存
          </button>
        </div>
      </div>
    </div>
  )
}

interface RecordCardProps {
  record: ExperimentRecord
  onLoad: () => void
  onDelete: () => void
  onUpdateNotes: (notes: string) => void
}

function RecordCard({ record, onLoad, onDelete, onUpdateNotes }: RecordCardProps) {
  const [showDetail, setShowDetail] = useState(false)
  const [editingNotes, setEditingNotes] = useState(false)
  const [notesDraft, setNotesDraft] = useState(record.notes)

  const handleSaveNotes = () => {
    onUpdateNotes(notesDraft)
    setEditingNotes(false)
  }

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
      <div className="p-3 cursor-pointer hover:bg-gray-750" onClick={() => setShowDetail(!showDetail)}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-white text-sm truncate">{record.name}</div>
            <div className="text-xs text-gray-400 mt-0.5">{formatDate(record.createdAt)}</div>
          </div>
          <div className="text-xs text-gray-500 flex-shrink-0">
            {showDetail ? '▲' : '▼'}
          </div>
        </div>
        <div className="flex gap-2 mt-2 flex-wrap">
          <span className="text-xs px-2 py-0.5 bg-indigo-900/60 text-indigo-300 rounded">
            {MODE_LABELS[record.params.mode]}
          </span>
          <span className="text-xs px-2 py-0.5 bg-blue-900/60 text-blue-300 rounded">
            {record.params.particleCount} 粒子
          </span>
          <span className="text-xs px-2 py-0.5 bg-pink-900/60 text-pink-300 rounded">
            ⚡ {record.snapshot.totalEnergy.toFixed(0)}
          </span>
        </div>
        {record.notes && !editingNotes && (
          <div className="mt-2 text-xs text-gray-300 bg-gray-900/50 rounded p-2 whitespace-pre-wrap max-h-20 overflow-y-auto">
            {record.notes}
          </div>
        )}
      </div>

      {showDetail && (
        <div className="border-t border-gray-700 p-3 space-y-3 bg-gray-900/30">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-gray-800/80 rounded p-2">
              <div className="text-gray-400">重力</div>
              <div className="text-green-400 font-mono">{record.params.gravity.toFixed(1)}</div>
            </div>
            <div className="bg-gray-800/80 rounded p-2">
              <div className="text-gray-400">阻尼</div>
              <div className="text-yellow-400 font-mono">{record.params.damping.toFixed(3)}</div>
            </div>
            <div className="bg-gray-800/80 rounded p-2">
              <div className="text-gray-400">弹性</div>
              <div className="text-orange-400 font-mono">{record.params.bounce.toFixed(2)}</div>
            </div>
            <div className="bg-gray-800/80 rounded p-2">
              <div className="text-gray-400">吸引力</div>
              <div className="text-pink-400 font-mono">{record.params.attractorStrength.toFixed(1)}</div>
            </div>
            <div className="bg-gray-800/80 rounded p-2">
              <div className="text-gray-400">慢动作</div>
              <div className={record.params.slowMotion ? 'text-yellow-300' : 'text-gray-500'}>
                {record.params.slowMotion ? '开启' : '关闭'}
              </div>
            </div>
            <div className="bg-gray-800/80 rounded p-2">
              <div className="text-gray-400">暂停</div>
              <div className={record.params.paused ? 'text-red-400' : 'text-green-400'}>
                {record.params.paused ? '是' : '否'}
              </div>
            </div>
          </div>

          <div className="bg-gray-800/80 rounded p-2 text-xs">
            <div className="text-gray-400 mb-1">快照数据</div>
            <div className="flex gap-4">
              <span className="text-pink-400">动能: {record.snapshot.totalEnergy.toFixed(2)}</span>
              <span className="text-green-400">FPS: {record.snapshot.fps}</span>
            </div>
          </div>

          {editingNotes ? (
            <div>
              <label className="text-xs text-gray-400 block mb-1">编辑备注</label>
              <textarea
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                rows={3}
                className="w-full bg-gray-800 text-white rounded px-2 py-1.5 text-xs border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => { setEditingNotes(false); setNotesDraft(record.notes) }}
                  className="flex-1 py-1 bg-gray-600 hover:bg-gray-500 text-white rounded text-xs"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveNotes}
                  className="flex-1 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs"
                >
                  保存备注
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={(e) => { e.stopPropagation(); setEditingNotes(true) }}
              className="w-full py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded text-xs"
            >
              ✏️ {record.notes ? '编辑备注' : '添加备注'}
            </button>
          )}

          <div className="flex gap-2 pt-1">
            <button
              onClick={(e) => { e.stopPropagation(); onLoad() }}
              className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-sm font-medium"
            >
              📥 加载参数
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                if (confirm('确定要删除这条实验记录吗？')) onDelete()
              }}
              className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded text-sm"
            >
              🗑️
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ExperimentBook() {
  const experiments = useSimStore(s => s.experiments)
  const isOpen = useSimStore(s => s.experimentBookOpen)
  const setOpen = useSimStore(s => s.setExperimentBookOpen)
  const saveExperiment = useSimStore(s => s.saveExperiment)
  const deleteExperiment = useSimStore(s => s.deleteExperiment)
  const loadExperiment = useSimStore(s => s.loadExperiment)
  const updateExperimentNotes = useSimStore(s => s.updateExperimentNotes)

  const [showSaveDialog, setShowSaveDialog] = useState(false)

  if (!isOpen) return null

  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 z-30"
        onClick={() => setOpen(false)}
      />
      <div className="fixed top-0 right-0 h-full w-96 bg-gray-900 border-l border-gray-700 z-40 flex flex-col shadow-2xl">
        <div className="p-4 border-b border-gray-700 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">📒 实验记录册</h2>
            <div className="text-xs text-gray-400 mt-0.5">
              共 {experiments.length} 条记录 · 自动保存到本地
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="w-8 h-8 rounded bg-gray-700 hover:bg-gray-600 text-gray-300 flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        <div className="p-4 border-b border-gray-700">
          <button
            onClick={() => setShowSaveDialog(true)}
            className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded font-medium text-sm"
          >
            ➕ 保存当前实验
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {experiments.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🔬</div>
              <div className="text-gray-400 text-sm">还没有实验记录</div>
              <div className="text-gray-500 text-xs mt-2">
                调整参数后点击"保存当前实验"<br />
                保存多组实验便于对比结论
              </div>
            </div>
          ) : (
            experiments.map(exp => (
              <RecordCard
                key={exp.id}
                record={exp}
                onLoad={() => {
                  loadExperiment(exp.id)
                  setOpen(false)
                }}
                onDelete={() => deleteExperiment(exp.id)}
                onUpdateNotes={(notes) => updateExperimentNotes(exp.id, notes)}
              />
            ))
          )}
        </div>
      </div>

      {showSaveDialog && (
        <SaveDialog
          onSave={(name, notes) => {
            saveExperiment(name, notes)
            setShowSaveDialog(false)
          }}
          onCancel={() => setShowSaveDialog(false)}
        />
      )}
    </>
  )
}
