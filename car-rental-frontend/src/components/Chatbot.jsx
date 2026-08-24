import { useState, useRef, useEffect } from 'react'
import { Box, Typography, IconButton, TextField, Paper, CircularProgress } from '@mui/material'
import { Chat, Close, Send, SmartToy, OpenInFull, CloseFullscreen } from '@mui/icons-material'
import api from '../api/axios'
 
export default function ChatBot() {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I\'m Victoria, your rental assistant. How can I help you today? 🚗' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
 
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])
 
  const sendMessage = async () => {
    if (!input.trim() || loading) return
 
    const userMessage = { role: 'user', content: input.trim() }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput('')
    setLoading(true)
 
    try {
      const res = await api.post('/chat', {
        messages: newMessages
          .filter((m, i) => !(i === 0 && m.role === 'assistant'))
          .map(m => ({ role: m.role, content: m.content }))
      })
 
      setMessages([...newMessages, {
        role: 'assistant',
        content: res.data.reply
      }])
    } catch {
      setMessages([...newMessages, {
        role: 'assistant',
        content: 'Sorry, I\'m having trouble connecting. Please try again!'
      }])
    } finally {
      setLoading(false)
    }
  }
 
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }
 
  return (
    <>
      {open && (
        <Paper elevation={8} sx={{
          position: 'fixed', bottom: 90, right: 24,
          width: expanded ? 600 : 360,
          height: expanded ? 700 : 500,
          borderRadius: '12px', overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          zIndex: 9999, border: '1px solid #e8e8e8',
          transition: 'width 0.3s ease, height 0.3s ease'
        }}>
          {/* HEADER */}
          <Box sx={{
            bgcolor: '#111', px: 2.5, py: 2,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <Box display="flex" alignItems="center" gap={1.5}>
              <Box sx={{
                width: 36, height: 36, bgcolor: '#FF6600', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <SmartToy sx={{ fontSize: 18, color: '#fff' }} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>Victoria</Typography>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <Box sx={{ width: 6, height: 6, bgcolor: '#4CAF50', borderRadius: '50%' }} />
                  <Typography sx={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>Online</Typography>
                </Box>
              </Box>
            </Box>
            <Box display="flex" alignItems="center">
              <IconButton
                onClick={() => setExpanded(!expanded)}
                sx={{ color: 'rgba(255,255,255,0.5)', '&:hover': { color: '#fff' } }}
                size="small"
              >
                {expanded
                  ? <CloseFullscreen fontSize="small" />
                  : <OpenInFull fontSize="small" />}
              </IconButton>
              <IconButton
                onClick={() => setOpen(false)}
                sx={{ color: 'rgba(255,255,255,0.5)', '&:hover': { color: '#fff' } }}
                size="small"
              >
                <Close fontSize="small" />
              </IconButton>
            </Box>
          </Box>
 
          {/* MESSAGES */}
          <Box sx={{
            flex: 1, overflowY: 'auto', p: 2, bgcolor: '#f9f9f9',
            display: 'flex', flexDirection: 'column', gap: 1.5
          }}>
            {messages.map((msg, i) => (
              <Box key={i} sx={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <Box sx={{
                  maxWidth: '80%', px: 2, py: 1.2,
                  borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  bgcolor: msg.role === 'user' ? '#FF6600' : '#fff',
                  color: msg.role === 'user' ? '#fff' : '#111',
                  fontSize: 12.5, lineHeight: 1.5,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  border: msg.role === 'assistant' ? '1px solid #f0f0f0' : 'none'
                }}>
                  {msg.content}
                </Box>
              </Box>
            ))}
            {loading && (
              <Box display="flex" justifyContent="flex-start">
                <Box sx={{
                  px: 2, py: 1.2, borderRadius: '12px 12px 12px 2px',
                  bgcolor: '#fff', border: '1px solid #f0f0f0',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  display: 'flex', alignItems: 'center', gap: 1
                }}>
                  <CircularProgress size={12} sx={{ color: '#FF6600' }} />
                  <Typography sx={{ fontSize: 12, color: '#999' }}>Victoria is typing...</Typography>
                </Box>
              </Box>
            )}
            <div ref={messagesEndRef} />
          </Box>
 
          {/* INPUT */}
          <Box sx={{
            p: 2, bgcolor: '#fff', borderTop: '1px solid #f0f0f0',
            display: 'flex', gap: 1
          }}>
            <TextField
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything..."
              size="small"
              fullWidth
              multiline
              maxRows={3}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', fontSize: 12.5 } }}
            />
            <IconButton
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              sx={{
                bgcolor: '#FF6600', color: '#fff', borderRadius: '8px',
                '&:hover': { bgcolor: '#E55A00' },
                '&.Mui-disabled': { bgcolor: '#f0f0f0', color: '#bbb' },
                width: 40, height: 40, flexShrink: 0
              }}
            >
              <Send sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        </Paper>
      )}
 
      {/* TOGGLE BUTTON */}
      <Box
        onClick={() => setOpen(!open)}
        sx={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
          width: 56, height: 56, bgcolor: '#FF6600', borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', boxShadow: '0 4px 20px rgba(255,102,0,0.4)',
          transition: 'transform 0.2s', '&:hover': { transform: 'scale(1.1)' }
        }}
      >
        {open ? <Close sx={{ color: '#fff' }} /> : <Chat sx={{ color: '#fff' }} />}
      </Box>
    </>
  )
}