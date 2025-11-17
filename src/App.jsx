import './App.css'
import Logo from './assets/logo-email.png'
import Upload from './assets/upload.png'
import Enviar from './assets/enviar.png'
import { useState } from 'react'

function App() {

  const [arquivo, setArquivo] = useState(null)
  const [texto, setTexto] = useState('')
  const [modalAberto, setModalAberto] = useState(false)
  const [classificacao, setClassificacao] = useState('')
  const [respostaSugerida, setRespostaSugerida] = useState('')
  const [carregando, setCarregando] = useState(false)

  // Função que é chamada quando o usuário seleciona um arquivo
  const handleFileUpload = (event) => {
    const file = event.target.files[0]
    
    // Verifica se é PDF ou TXT
    if (file && (file.type === 'application/pdf' || file.type === 'text/plain')) {
      setArquivo(file)
      console.log('Arquivo selecionado:', file.name)
    } else {
      alert('Por favor, selecione apenas arquivos PDF ou TXT')
      event.target.value = null
    }
  }

  // Função para ler conteúdo do arquivo TXT
  const lerArquivoTexto = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => resolve(e.target.result)
      reader.onerror = (e) => reject(e)
      reader.readAsText(file)
    })
  }

  // CLASSIFICAÇÃO COM HUGGING FACE API (IA REAL)
 
  const classificarEmailComIA = async (conteudoEmail) => {
    try {
      
      const HF_API_KEY = import.meta.env.API_KEY_HUGGING
      const API_URL = 'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2'
      
     
      const prompt = `Você é um assistente de classificação de emails corporativos.

Classifique o email abaixo como "Produtivo" ou "Improdutivo" e sugira uma resposta profissional.

Definições:
- Produtivo: Emails que requerem ação ou resposta específica (solicitações de suporte, dúvidas técnicas, pedidos de informação)
- Improdutivo: Emails que não necessitam ação imediata (felicitações, agradecimentos, cumprimentos)

Email para classificar:
"${conteudoEmail}"

Responda APENAS no formato JSON:
{"classificacao": "Produtivo" ou "Improdutivo", "resposta_sugerida": "texto da resposta profissional"}

JSON:`

      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${HF_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            max_new_tokens: 250,
            temperature: 0.7,
            return_full_text: false
          }
        })
      })

      
      if (!response.ok) {
        const errorData = await response.json()
        console.error('Erro da API Hugging Face:', errorData)
        throw new Error(`Erro ${response.status}: ${errorData.error || 'Erro desconhecido'}`)
      }

    
      const data = await response.json()
      console.log('Resposta completa da API:', data)
      
   
      let textoGerado = ''
      
      if (Array.isArray(data) && data[0]?.generated_text) {
        textoGerado = data[0].generated_text
      } else if (data.generated_text) {
        textoGerado = data.generated_text
      } else {
        throw new Error('Formato de resposta inesperado')
      }
      
      console.log('Texto gerado pela IA:', textoGerado)
      
      let resultado
      
     
      try {
        resultado = JSON.parse(textoGerado)
      } catch {
       
        const jsonMatch = textoGerado.match(/\{[^{}]*"classificacao"[^{}]*"resposta_sugerida"[^{}]*\}/)
        if (jsonMatch) {
          resultado = JSON.parse(jsonMatch[0])
        } else {
          
          const jsonMatch2 = textoGerado.match(/\{[\s\S]*?\}/)
          if (jsonMatch2) {
            resultado = JSON.parse(jsonMatch2[0])
          } else {
            
            console.warn('Não foi possível extrair JSON, usando análise de fallback')
            resultado = analiseFallback(conteudoEmail, textoGerado)
          }
        }
      }
      
      
      if (resultado?.classificacao && resultado?.resposta_sugerida) {
        return resultado
      } else {
        throw new Error('Resposta da IA incompleta')
      }
      
    } catch (error) {
      console.error('Erro ao chamar Hugging Face API:', error)
      
     
      console.log('Usando análise de fallback local...')
      return analiseFallback(conteudoEmail, '')
    }
  }


  // FUNÇÃO DE FALLBACK (caso a API falhe)

  const analiseFallback = (conteudoEmail, textoIA) => {
    const textoLower = conteudoEmail.toLowerCase()
    
    // Palavras-chave para classificação
    const palavrasImprodutivas = ['feliz', 'parabéns', 'parabens', 'agradeç', 'agradec', 'obrigad', 'natal', 'ano novo']
    const palavrasProdutivas = ['ajuda', 'problema', 'erro', 'dúvida', 'duvida', 'urgente', 'suporte', 'solicito']
    
    const ehImprodutivo = palavrasImprodutivas.some(p => textoLower.includes(p))
    const ehProdutivo = palavrasProdutivas.some(p => textoLower.includes(p))
    
    if (ehProdutivo || (!ehImprodutivo && !ehProdutivo && textoLower.includes('?'))) {
      return {
        classificacao: 'Produtivo',
        resposta_sugerida: 'Recebemos sua solicitação e nossa equipe está analisando. Retornaremos em breve com as informações necessárias.'
      }
    } else {
      return {
        classificacao: 'Improdutivo',
        resposta_sugerida: 'Muito obrigado pela mensagem! Desejamos o mesmo para você. Estamos sempre à disposição.'
      }
    }
  }

  const handleSubmit = async () => {
    if (!arquivo && !texto) {
      alert('Por favor, selecione um arquivo ou insira um texto para classificar.')
      return
    }

    setCarregando(true)

    try {
      let conteudoEmail = texto

      // Se foi enviado arquivo TXT, ler o conteúdo
      if (arquivo && arquivo.type === 'text/plain') {
        conteudoEmail = await lerArquivoTexto(arquivo)
      } else if (arquivo && arquivo.type === 'application/pdf') {
        alert('Para arquivos PDF, cole o texto manualmente. Funcionalidade de leitura de PDF em desenvolvimento.')
        setCarregando(false)
        return
      }

      // CHAMA A IA PARA CLASSIFICAR
      const resultado = await classificarEmailComIA(conteudoEmail)
      
      setClassificacao(resultado.classificacao)
      setRespostaSugerida(resultado.resposta_sugerida)
      setModalAberto(true)

    } catch (error) {
      alert('Erro ao classificar email. Verifique sua conexão e API Key.')
      console.error('Erro completo:', error)
    } finally {
      setCarregando(false)
    }
  } 

  const novoEmail = () => {
    setModalAberto(false)
    setArquivo(null)
    setTexto('')
    setClassificacao('')
    setRespostaSugerida('')
  }

  return (
    <div className="container-principal">
      <div className="container-BemVindo">
        <div className='header'>
          <img src={Logo} alt="Logo" className="logo" />
          <h1>
            Classificador de emails
          </h1>
        </div>
        
        <div className='descricao'>
          <h2>Bem-vindo!</h2>
          <p>Classifique emails e obtenha sugestões de respostas automáticas com IA</p>
        </div>
       
      </div>
      <div className="container-classificacao">
        
        <div className="upload-container">
          <label htmlFor="file-upload" className="upload-label">
             <img src={Upload} alt="Upload" className="upload-icon" />
      
            Clique aqui para fazer upload

            <p className='paragrafro-upload'>Arquivos .pdf ou .txt</p>

          </label>
          <input
            id="file-upload"
            type="file"
            accept=".pdf,.txt"
            onChange={handleFileUpload}
            className="file-input"
          />
          
          {arquivo && (
            <p className="arquivo-selecionado">
              Arquivo: {arquivo.name}
            </p>
          )}
        </div>

        <div className="divisor">
          <div className="linha"></div>
          <span className="texto-ou">OU</span>
          <div className="linha"></div>
        </div>

        <div className="text-container">
          <label  className="text-label">
          </label>
         
          <textarea
            type="text"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            className='text-area'
            placeholder='Digite aqui ou cole o texto...'
          />
        </div>

        <button onClick={handleSubmit} className="submit-button" disabled={carregando}>
          <img src={Enviar} alt="Enviar" className="enviar-icon" />
          {carregando ? 'Classificando...' : 'Classificar'}
        </button>
        
      </div>

      {/* MODAL */}
      {modalAberto && (
        <div className="modal-overlay">
          <div className="modal-content">
           
            {/* Corpo do modal */}
            <div className="modal-body-white">
              
              {/* Ícone de check */}
              <div className="check-circle">
                <svg width="50" height="50" viewBox="0 0 50 50">
                  <circle cx="25" cy="25" r="23" fill="none" stroke="#5cb85c" strokeWidth="3"/>
                  <path d="M15 25 L22 32 L35 18" fill="none" stroke="#5cb85c" strokeWidth="3" strokeLinecap="round"/>
                </svg>
              </div>

              {/* Título com classificação dinâmica */}
              <h1 className="modal-titulo-grande">{classificacao}!</h1>

              {/* Caixa verde com resposta */}
              <div className="resposta-container">
                <div className="resposta-header-verde">
                  <span className="icone-editar">✏️</span>
                  <span>Resposta sugerida</span>
                </div>
                <div className="resposta-texto-box">
                  {respostaSugerida}
                </div>

                {/* Botão Novo Email */}
                <button className="btn-novo-email-white" onClick={novoEmail}>
                  Novo Email
                </button>

              </div>

              {/* Legenda */}
              <div className="legenda-texto">
                <p><strong>Improdutivo:</strong> E-mails que não necessitam de uma ação imediata (ex.: mensagens de felicitações, agradecimentos).</p>
                <p><strong>Produtivo:</strong> E-mails que requerem uma ação ou resposta específica (ex.: solicitações de suporte técnico, atualização sobre casos em aberto, dúvidas sobre o sistema).</p>
              </div>

            </div>

          </div>
        </div>
      )}
     
    </div>
  )
}

export default App