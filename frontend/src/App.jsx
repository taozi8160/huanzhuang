import { useState, useCallback } from 'react'
import axios from 'axios'

const SAMPLE_PERSON = 'https://ark-project.tos-cn-beijing.ivolces.com/doc_image/seedream4_imagesToimage_1.png'
const SAMPLE_CLOTH = 'https://ark-project.tos-cn-beijing.ivolces.com/doc_image/seedream4_imagesToimage_2.png'

export default function App() {
  const [personUrl, setPersonUrl] = useState(SAMPLE_PERSON)
  const [personPreview, setPersonPreview] = useState(SAMPLE_PERSON)
  const [clothes, setClothes] = useState([SAMPLE_CLOTH])
  const [clothesPreview, setClothesPreview] = useState([SAMPLE_CLOTH])
  const [desc, setDesc] = useState('将图1的服装换为图2的服装')
  const [loading, setLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState('')
  const [error, setError] = useState('')

  const onAddCloth = () => {
    setClothes(prev => prev.concat(''))
  }

  const onChangeCloth = (idx, val) => {
    const next = clothes.slice()
    next[idx] = val
    setClothes(next)
  }

  const fileToDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

  const onPersonFile = async (file) => {
    if (!file) return
    const dataUrl = await fileToDataUrl(file)
    setPersonUrl(dataUrl)
    setPersonPreview(dataUrl)
  }

  const onClothFile = async (idx, file) => {
    if (!file) return
    const dataUrl = await fileToDataUrl(file)
    const next = clothes.slice()
    next[idx] = dataUrl
    setClothes(next)
    const pv = clothesPreview.slice()
    pv[idx] = dataUrl
    setClothesPreview(pv)
  }

  const onGenerate = async () => {
    setLoading(true)
    setError('')
    setImageUrl('')
    try {
      const { data } = await axios.post('/api/generate', {
        personImage: personUrl, // 支持dataURL
        clothingImages: clothes.filter(Boolean),
        description: desc
      })
      if (data?.code === 200) {
        setImageUrl(data.data.imageUrl)
      } else {
        setError(data?.message || '生成失败')
      }
    } catch (e) {
      setError(e?.response?.data?.message || e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>🎨 AI 换装工作室</h1>
        <div className="quota">今日剩余: 5/5 次</div>
      </header>

      <section className="card">
        <h2>📤 上传图片</h2>
        <div className="grid">
          <div className="tile">
            <label>人物图片</label>
            <input value={personUrl} onChange={e => setPersonUrl(e.target.value)} placeholder="可输入URL或选择本地" />
            <input type="file" accept="image/*" onChange={e => onPersonFile(e.target.files?.[0])} />
            {personPreview && <img src={personPreview} alt="person" style={{maxWidth:'100%',borderRadius:8,marginTop:8}} />}
          </div>
          {clothes.map((c, i) => (
            <div className="tile" key={i}>
              <label>服饰{i + 1}</label>
              <input value={c} onChange={e => onChangeCloth(i, e.target.value)} placeholder="可输入URL或选择本地" />
              <input type="file" accept="image/*" onChange={e => onClothFile(i, e.target.files?.[0])} />
              {clothesPreview[i] && <img src={clothesPreview[i]} alt={`cloth-${i}`} style={{maxWidth:'100%',borderRadius:8,marginTop:8}} />}
            </div>
          ))}
          <button className="add" onClick={onAddCloth}>+ 添加服饰</button>
        </div>
        <p className="hint">支持拖拽或本地选择，亦可填入URL | 最多5件服饰</p>
      </section>

      <section className="card">
        <h2>✏️ 描述你的换装想法</h2>
        <textarea value={desc} onChange={e => setDesc(e.target.value)} maxLength={200} />
        <div className="row">
          <button className="primary" onClick={onGenerate} disabled={loading}>{loading ? '生成中…' : '🎨 开始生成 (约10秒)'}</button>
        </div>
        {error && <div className="error">{error}</div>}
      </section>

      <section className="card">
        <h2>🖼️ 生成结果</h2>
        {imageUrl ? (
          <div className="result">
            <img src={imageUrl} alt="result" />
            <div className="row">
              <a className="secondary" href={imageUrl} download>💾 下载图片</a>
              <button className="secondary" onClick={onGenerate} disabled={loading}>🔄 重新生成</button>
            </div>
          </div>
        ) : (
          <div className="placeholder">生成后的图片将显示在这里</div>
        )}
      </section>
    </div>
  )
}


