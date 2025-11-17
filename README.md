# 📧 Classificador de Emails com IA

Sistema de classificação automática de emails utilizando Inteligência Artificial (Hugging Face API) com React e Vite.

## 🚀 Funcionalidades

- Classificação automática de emails (Produtivo/Improdutivo)
- Upload de arquivos .txt ou .pdf
- Entrada de texto manual
- Sugestões de respostas personalizadas geradas por IA
- Interface responsiva

## 🛠️ Tecnologias

- **React 18** + **Vite**
- **Hugging Face API** (Modelo Mistral-7B)
- **JavaScript ES6+**
- **CSS3**

## ⚙️ Instalação

```bash
# Clone o repositório
git clone https://github.com/Gabrielaprog/classificador-emails-ia.git

# Entre na pasta
cd SistemaClassificadorEmails

# Instale as dependências
npm install

# Configure a API Key
# No arquivo src/App.jsx (linha 46), adicione sua chave do Hugging Face:
# const HF_API_KEY = 'sua-chave-aqui'

# Execute o projeto
npm run dev
```

## 🔑 Como obter API Key (Gratuita)

1. Crie conta em: https://huggingface.co/join
2. Acesse: https://huggingface.co/settings/tokens
3. Clique em "New token" → tipo "Read"
4. Copie o token e cole no código

## 📖 Como Usar

1. Digite ou cole o texto do email
2. Clique em "Classificar"
3. Veja a classificação e resposta sugerida

## 📊 Tipos de Classificação

**Produtivo:** Emails que requerem ação (suporte, dúvidas, problemas)  
**Improdutivo:** Emails informativos (felicitações, agradecimentos)

