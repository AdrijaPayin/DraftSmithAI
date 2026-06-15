import { useState } from 'react'
import {
  Wrench, Loader, Download, RotateCcw, Eye, EyeOff, Sparkles,
  Ruler, Layers, Target, ListOrdered, ClipboardList, AlertTriangle,
  Copy, Check, Box, Settings2, ChevronRight, FileBox
} from 'lucide-react'
import styles from './App.module.css'

const PART_CATEGORIES = [
  'Shaft / Axle', 'Bracket / Mount', 'Gear', 'Housing / Enclosure',
  'Flat Plate / Panel', 'Flange', 'Pulley / Wheel', 'Bushing / Bearing Seat',
  'Lever / Arm', 'Custom / Other'
]

const PROCESSES = [
  'CNC Machining', '3D Printing (FDM)', '3D Printing (SLA/Resin)',
  'Sheet Metal Fabrication', 'Injection Molding', 'Casting (Sand/Die)', 'Let AI Recommend'
]

const MATERIAL_PREFS = [
  'Let AI Recommend', 'Aluminum Alloy', 'Mild Steel', 'Stainless Steel',
  'ABS Plastic', 'PLA / PETG', 'Nylon', 'Brass', 'Titanium Alloy'
]

const EXAMPLE = {
  description: `A mounting bracket for a small DC motor (NEMA 17 size) used in a robotic arm joint. 
The bracket needs to hold the motor securely with 4 mounting holes matching the NEMA 17 bolt pattern (31mm x 31mm spacing), 
have a central bore for the motor shaft to pass through (shaft diameter ~5mm with clearance), 
and an L-shaped profile so it can also be bolted to a vertical frame plate using 2 additional holes. 
The part should be lightweight but rigid enough to handle vibration from the motor without flexing.`,
  category: 'Bracket / Mount',
  process: 'CNC Machining',
  material: 'Aluminum Alloy'
}

const TABS = [
  { id: 'dimensions', label: 'Dimensions', icon: Ruler },
  { id: 'material', label: 'Material & Tolerances', icon: Layers },
  { id: 'gdt', label: 'GD&T Callouts', icon: Target },
  { id: 'cadsteps', label: 'CAD Modeling Steps', icon: ListOrdered },
  { id: 'notes', label: 'Manufacturing Notes', icon: ClipboardList },
]

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false)
  return (
    <button className={styles.copyBtn} onClick={() => {
      navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }}>
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

export default function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('cad_key') || '')
  const [showKey, setShowKey] = useState(false)
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Bracket / Mount')
  const [process, setProcess] = useState('CNC Machining')
  const [material, setMaterial] = useState('Let AI Recommend')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('dimensions')
  const [result, setResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const saveKey = k => { setApiKey(k); localStorage.setItem('cad_key', k) }

  const loadExample = () => {
    setDescription(EXAMPLE.description)
    setCategory(EXAMPLE.category)
    setProcess(EXAMPLE.process)
    setMaterial(EXAMPLE.material)
  }

  const reset = () => {
    setDescription('')
    setResult(null)
    setErrorMsg('')
  }

  const generate = async () => {
    if (!apiKey) { setErrorMsg('Please enter your Claude API key.'); return }
    if (!description.trim()) { setErrorMsg('Please describe the mechanical part.'); return }
    setErrorMsg('')
    setLoading(true)
    setResult(null)

    const systemPrompt = `You are DraftSmith AI, an expert mechanical design engineer who converts plain-English part descriptions into precise CAD-ready specifications for tools like SolidWorks, Fusion 360, and AutoCAD.

Part category: ${category}
Manufacturing process: ${process}
Material preference: ${material === 'Let AI Recommend' ? 'no preference — recommend the best material' : material}

Respond with ONLY valid JSON (no markdown fences, no preamble) matching exactly this schema:

{
  "partName": "short descriptive name for the part",
  "summary": "2-3 sentence summary of the part and its function",
  "dimensions": [
    {"feature": "e.g. Overall Length", "value": "numeric value", "unit": "mm or in", "tolerance": "e.g. ±0.05 mm or note 'general'"}
  ],
  "material": {
    "name": "recommended material with grade, e.g. Aluminum 6061-T6",
    "properties": ["key mechanical properties relevant to this part, 3-5 bullet items as strings"],
    "reason": "why this material suits the part and process"
  },
  "alternativeMaterials": [
    {"name": "alternative material", "tradeoff": "what changes if this is used instead"}
  ],
  "gdt": [
    {"feature": "which feature/face", "symbol": "GD&T symbol name e.g. Flatness, Position, Parallelism, Concentricity", "value": "tolerance value e.g. 0.05 mm", "datum": "datum reference if applicable, else 'N/A'"}
  ],
  "surfaceFinish": [
    {"feature": "which surface/feature", "finish": "e.g. Ra 1.6 µm / machined / as-cast", "note": "why this finish"}
  ],
  "cadSteps": [
    {"step": 1, "feature": "name of CAD feature, e.g. 'Base Sketch' or 'Extrude Boss'", "instruction": "precise instruction including dimensions/values to enter in the CAD tool"}
  ],
  "manufacturingNotes": "paragraph covering manufacturability considerations, DFM tips, fixturing, and process-specific cautions for the chosen manufacturing process"
}

Provide at least 6 dimensions, 2 alternative materials, 3-5 GD&T callouts appropriate for ${category}, 2-3 surface finish entries, and 8-14 sequential CAD modeling steps that would let a student rebuild this part feature-by-feature in CAD software. Use realistic numeric values consistent with the part description and category. All numeric dimensions must be self-consistent with each other.`

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          system: systemPrompt,
          messages: [{ role: 'user', content: `Part description:\n\n${description}` }],
        }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error.message)
      let text = data.content[0].text.trim()
      text = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '')
      const parsed = JSON.parse(text)
      setResult(parsed)
      setActiveTab('dimensions')
    } catch (err) {
      setErrorMsg('Error: ' + err.message + ' — try regenerating.')
    }
    setLoading(false)
  }

  const exportSpec = () => {
    if (!result) return
    let md = `# CAD Specification: ${result.partName}\n\n`
    md += `**Category:** ${category} | **Process:** ${process}\n\n`
    md += `${result.summary}\n\n`

    md += `## Dimensions\n\n| Feature | Value | Unit | Tolerance |\n|---|---|---|---|\n`
    result.dimensions.forEach(d => { md += `| ${d.feature} | ${d.value} | ${d.unit} | ${d.tolerance} |\n` })

    md += `\n## Material\n\n**${result.material.name}**\n\n${result.material.reason}\n\nKey properties:\n`
    result.material.properties.forEach(p => { md += `- ${p}\n` })

    md += `\n### Alternative Materials\n\n`
    result.alternativeMaterials.forEach(a => { md += `- **${a.name}**: ${a.tradeoff}\n` })

    md += `\n## GD&T Callouts\n\n| Feature | Symbol | Value | Datum |\n|---|---|---|---|\n`
    result.gdt.forEach(g => { md += `| ${g.feature} | ${g.symbol} | ${g.value} | ${g.datum} |\n` })

    md += `\n## Surface Finish\n\n| Feature | Finish | Note |\n|---|---|---|\n`
    result.surfaceFinish.forEach(s => { md += `| ${s.feature} | ${s.finish} | ${s.note} |\n` })

    md += `\n## CAD Modeling Steps (${process})\n\n`
    result.cadSteps.forEach(s => { md += `${s.step}. **${s.feature}** — ${s.instruction}\n` })

    md += `\n## Manufacturing Notes\n\n${result.manufacturingNotes}\n`

    const blob = new Blob([md], { type: 'text/markdown' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `cad-spec-${(result.partName || 'part').replace(/\s+/g, '-').toLowerCase()}.md`
    a.click()
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.logoArea}>
          <div className={styles.logoIcon}><Wrench size={18} /></div>
          <span className={styles.logoText}>Draft<span className={styles.logoAccent}>Smith</span> AI</span>
          <span className={styles.logoSub}>Plain English → CAD Spec</span>
        </div>
        <div className={styles.keyArea}>
          <span className={styles.keyLabel}>API KEY</span>
          <input
            type={showKey ? 'text' : 'password'}
            className={styles.keyInput}
            placeholder="sk-ant-..."
            value={apiKey}
            onChange={e => saveKey(e.target.value)}
          />
          <button className={styles.eyeBtn} onClick={() => setShowKey(v => !v)}>
            {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </header>

      <div className={styles.layout}>
        {/* Input panel */}
        <aside className={styles.inputPanel}>
          <div className={styles.panelHeader}>
            <h2><Box size={16} /> Part Description</h2>
            <button className={styles.exampleBtn} onClick={loadExample}>
              <Sparkles size={12} /> Load Example
            </button>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Describe the Part in Plain English</label>
            <textarea
              className={styles.textarea}
              rows={10}
              placeholder="e.g. A mounting bracket for a NEMA 17 motor, L-shaped, with 4 holes matching the motor's bolt pattern and a central bore for the shaft..."
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel}>Part Category</label>
            <select className={styles.select} value={category} onChange={e => setCategory(e.target.value)}>
              {PART_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div className={styles.row2}>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Manufacturing Process</label>
              <select className={styles.select} value={process} onChange={e => setProcess(e.target.value)}>
                {PROCESSES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Material Preference</label>
              <select className={styles.select} value={material} onChange={e => setMaterial(e.target.value)}>
                {MATERIAL_PREFS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>

          {errorMsg && <div className={styles.errorBox}><AlertTriangle size={13} /> {errorMsg}</div>}

          <div className={styles.btnRow}>
            <button className={styles.generateBtn} onClick={generate} disabled={loading}>
              {loading ? <Loader size={15} className={styles.spin} /> : <Sparkles size={15} />}
              {loading ? 'Generating Spec...' : 'Generate CAD Spec'}
            </button>
            <button className={styles.iconBtn} onClick={reset} title="Reset"><RotateCcw size={15} /></button>
          </div>

          <div className={styles.tipBox}>
            <Settings2 size={13} />
            <span>Tip: Mention key features (holes, bores, mounting points), approximate sizes, and how the part connects to other parts for the most accurate spec.</span>
          </div>
        </aside>

        {/* Results panel */}
        <main className={styles.resultsPanel}>
          {!result && !loading && (
            <div className={styles.emptyState}>
              <FileBox size={48} color="var(--border2)" />
              <h3>No CAD spec generated yet</h3>
              <p>Describe your mechanical part on the left and click <strong>Generate CAD Spec</strong> to get:</p>
              <ul>
                <li><Ruler size={13} /> Full dimension table</li>
                <li><Layers size={13} /> Material recommendation + alternatives</li>
                <li><Target size={13} /> GD&T tolerance callouts</li>
                <li><ListOrdered size={13} /> Step-by-step CAD modeling instructions</li>
                <li><ClipboardList size={13} /> Manufacturing & DFM notes</li>
              </ul>
            </div>
          )}

          {loading && (
            <div className={styles.emptyState}>
              <Loader size={40} className={styles.spin} color="var(--blueprint)" />
              <h3>Drafting your specification...</h3>
              <p>Claude is determining dimensions, tolerances, and modeling steps for your part.</p>
            </div>
          )}

          {result && (
            <>
              <div className={styles.summaryBar}>
                <div>
                  <div className={styles.partName}>{result.partName}</div>
                  <p>{result.summary}</p>
                </div>
                <button className={styles.exportBtn} onClick={exportSpec}>
                  <Download size={14} /> Export Spec (.md)
                </button>
              </div>

              <div className={styles.tabs}>
                {TABS.map(t => {
                  const Icon = t.icon
                  return (
                    <button key={t.id}
                      className={`${styles.tab} ${activeTab === t.id ? styles.tabActive : ''}`}
                      onClick={() => setActiveTab(t.id)}>
                      <Icon size={14} /> {t.label}
                    </button>
                  )
                })}
              </div>

              <div className={styles.tabContent}>
                {activeTab === 'dimensions' && (
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead><tr><th>Feature</th><th>Value</th><th>Unit</th><th>Tolerance</th></tr></thead>
                      <tbody>
                        {result.dimensions.map((d, i) => (
                          <tr key={i}>
                            <td>{d.feature}</td>
                            <td className={styles.numCell}>{d.value}</td>
                            <td>{d.unit}</td>
                            <td className={styles.monoCell}>{d.tolerance}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'material' && (
                  <div className={styles.materialSection}>
                    <div className={styles.materialCard}>
                      <div className={styles.materialName}>{result.material.name}</div>
                      <p className={styles.materialReason}>{result.material.reason}</p>
                      <div className={styles.propList}>
                        {result.material.properties.map((p, i) => (
                          <span key={i} className={styles.propChip}>{p}</span>
                        ))}
                      </div>
                    </div>

                    <h4 className={styles.subHeading}>Alternative Materials</h4>
                    <div className={styles.altList}>
                      {result.alternativeMaterials.map((a, i) => (
                        <div key={i} className={styles.altCard}>
                          <strong>{a.name}</strong>
                          <p>{a.tradeoff}</p>
                        </div>
                      ))}
                    </div>

                    <h4 className={styles.subHeading}>Surface Finish</h4>
                    <div className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead><tr><th>Feature</th><th>Finish</th><th>Note</th></tr></thead>
                        <tbody>
                          {result.surfaceFinish.map((s, i) => (
                            <tr key={i}>
                              <td>{s.feature}</td>
                              <td className={styles.monoCell}>{s.finish}</td>
                              <td>{s.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'gdt' && (
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead><tr><th>Feature</th><th>Symbol</th><th>Value</th><th>Datum</th></tr></thead>
                      <tbody>
                        {result.gdt.map((g, i) => (
                          <tr key={i}>
                            <td>{g.feature}</td>
                            <td><span className={styles.gdtBadge}>{g.symbol}</span></td>
                            <td className={styles.monoCell}>{g.value}</td>
                            <td className={styles.monoCell}>{g.datum}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'cadsteps' && (
                  <div className={styles.stepsList}>
                    {result.cadSteps.map((s, i) => (
                      <div key={i} className={styles.stepCard}>
                        <div className={styles.stepNum}>{s.step}</div>
                        <div className={styles.stepBody}>
                          <div className={styles.stepFeature}>{s.feature}</div>
                          <p>{s.instruction}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'notes' && (
                  <div className={styles.notesCard}>
                    <div className={styles.notesHeader}>
                      <span><ClipboardList size={14} /> Manufacturing & DFM Notes</span>
                      <CopyBtn text={result.manufacturingNotes} />
                    </div>
                    <p>{result.manufacturingNotes}</p>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
