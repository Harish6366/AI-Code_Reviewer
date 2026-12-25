
import { useState, useEffect } from 'react'
import './App.css'
import prism from 'prismjs'
import EditorModule from 'react-simple-code-editor'
import 'prismjs/themes/prism-tomorrow.css'
import axios from 'axios'
import Markdown from 'react-markdown'

const Editor = EditorModule.default || EditorModule

function App() {
  const [code, setCode] = useState(`function sum(a, b) {
  return a + b;
}`)
  const [review, setReview] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    prism.highlightAll()
  }, [review])

  async function reviewCode() {
    if (!code.trim()) return

    setLoading(true)

    try {
      const response = await axios.post(
        'http://localhost:3000/ai/get-review',
        { code }
      )
      setReview(response.data.response)
    } catch (error) {
      console.error(error)
      setReview(
        '### Error\nCould not fetch code review. Check your backend server or API quota.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleCopy() {
    if (!review) return

    try {
      await navigator.clipboard.writeText(review)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch (error) {
      console.error('Copy failed:', error)
    }
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <span>CodeLens AI</span>
        </div>

        <span className={`status-pill ${loading ? 'busy' : ''}`}>
          {loading ? 'Analyzing...' : 'Ready'}
        </span>
      </header>

      <main>
        <section className="panel">
          <div className="panel-header">
            <span className="panel-title">Code Editor</span>

            <button
              type="button"
              className="ghost-btn"
              onClick={() => setCode('')}
            >
              Clear
            </button>
          </div>

          <div className="editor-wrapper">
            <Editor
              value={code}
              onValueChange={setCode}
              highlight={code =>
                prism.highlight(
                  code,
                  prism.languages.javascript,
                  'javascript'
                )
              }
              padding={20}
              placeholder="Paste your code here..."
              style={{
                fontFamily: 'monospace',
                fontSize: 14,
                minHeight: '100%',
                width: '100%'
              }}
            />
          </div>

          <button
            type="button"
            onClick={reviewCode}
            disabled={loading}
            className="review-btn"
          >
            {loading ? 'Reviewing...' : 'Review Code'}
          </button>
        </section>

        <section className="panel">
          <div className="panel-header">
            <span className="panel-title">AI Review</span>

            <button
              type="button"
              className="ghost-btn"
              onClick={handleCopy}
              disabled={!review}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <div className="review-body">
            {loading ? (
              <div className="empty-state">
                <div className="spinner" />
                <span>Analyzing your code...</span>
              </div>
            ) : review ? (
              <Markdown>{review}</Markdown>
            ) : (
              <div className="empty-state">
                <span>
                  Paste your code on the left and click Review Code.
                </span>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
