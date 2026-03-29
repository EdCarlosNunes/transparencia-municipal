# 🏛️ Dashboard de Transparência Municipal

Bem-vindo ao **Dashboard de Transparência Municipal**, uma ferramenta inteligente e de código aberto criada para transformar dados burocráticos de finanças públicas em visuais modernos, alertas automáticos e relatórios com linguagem cidadã.

## 🌍 Acesso ao Sistema (Live)
- **Frontend / Site:** [https://transparencia-municipal.vercel.app](https://transparencia-municipal.vercel.app)
- **Backend / API:** [https://transparencia-municipal.onrender.com](https://transparencia-municipal.onrender.com)

![Dashboard Preview](https://via.placeholder.com/1200x600?text=Dashboard+Inteligente)

## 📌 Principais Funcionalidades
* **Inteligência Cidadã (Alertas):** Algoritmo Python varre contratos e obras apontando anomalias financeiras (ex: obra paga sem conclusão ou alto volume de contratos firmados sem licitação/inexigibilidade).
* **Gráficos Dinâmicos:** Usando React Recharts, visualize instantaneamente Onde o Dinheiro foi Arrecadado e Com o Que se Gasta.
* **Histórico Financeiro Lado a Lado:** Resumo de Gasto x Receita entre os últimos 5 anos.
* **Dicionário Anti-Burocracia:** Ferramentas de *tooltip* na tela ensinam ao usuário leigo o significado prático de itens como "Empenho", "Inexigibilidade" ou "Critério de Julgamento Menor Preço".

## 🛠️ Tecnologias Utilizadas
- **Backend Analytics:** Python, FastAPI, Pandas, SQLAlchemy (SQLite3).
- **Frontend SPA:** Next.js (React), Tailwind CSS, Lucide Icons e Recharts.

---

## 💻 Como Rodar no Próprio Computador (Local)

**1. Rodando o Motor de Inteligência & Backend (Python)**
Abra o terminal dentro da pasta `backend`:
```bash
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python data_pipeline.py  # Apenas uma vez para gerar os dados no banco SQLite
uvicorn main:app --reload
```
A API ficará disponível em `http://localhost:8000`

**2. Rodando o site/Frontend (React/Node)**
Abra outro terminal dentro da pasta `frontend`:
```bash
npm install
npm run dev
```
O painel visualizado ficará disponível em `http://localhost:3000`

---

## ☁️ Como colocar o site "No Ar" (Hospedagem)

Para que qualquer pessoa do mundo consiga acessar o seu site pelo celular ou PC usando um link na internet, **não será possível hospedar 100% apenas no GitHub (GitHub Pages)**. O motivo é simples: nosso painel depende ativamente do cérebro (FastAPI/Python) para cruzar os dados da prefeitura e realizar contas, e o GitHub não roda códigos pesados em background.

Mas a solução é igualmente simples (e **gratuita**). O projeto está dividido em duas partes, sugerimos:

### Passo 1: Hospedar a API / Backend (Render.com)
O [Render](https://render.com) é maravilhoso para hospedar código em Python de forma gratuita.
1. Crie uma conta no Render e conecte com seu GitHub.
2. Crie um **"Web Service"** e selecione o repositório `transparencia-municipal`.
3. Defina o **Root Directory** como `backend/`.
4. Comando Build: `pip install -r requirements.txt`
5. Comando Start: `uvicorn main:app --host 0.0.0.0 --port 10000`
6. Ele vai te entregar uma URL nova do tipo: `https://sua-api.onrender.com`.

### Passo 2: Hospedar o Site / Frontend (Vercel.com)
A [Vercel](https://vercel.com) é quem criou o Next.js que usamos, e ela hospeda as telas em alta velocidade!
1. Antes de publicar, vá no arquivo `frontend/src/components/Dashboard.tsx` 
2. Troque a linha `const URL_BASE = "http://localhost:8000/api";` pelo link do backend gerado pelo Render no passo anterior. *Comite o código (faça o Push) para o seu GitHub novamente*.
3. Cadastre-se na Vercel com seu GitHub.
4. Clique em "Add New Project", importe o repositório `transparencia-municipal`.
5. Selecione a Root Directory (Raiz) como `frontend/`.
6. A Vercel detectará tudo e subirá seu site em segundos lhe dando um link oficial para enviar a amigos, fiscais e a população!
