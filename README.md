# 🥋 `{dojô de código}` — Site Oficial

Repositório do site oficial do **Dojô de Código**, publicado via GitHub Pages (zero etapa de build, 100% ES Modules + CSS modular):

👉 **Site principal:** https://dojo-de-codigo.github.io/  
📖 **Wiki & Guia completo:** https://dojo-de-codigo.github.io/wiki/  
⏱️ **Timer em tela cheia:** https://dojo-de-codigo.github.io/timer/  
📦 **Template de repositórios:** https://github.com/dojo-de-codigo/dojo-template

---

## 🏗️ Arquitetura (Clean Architecture & CSS Modular)

O projeto segue separação explícita de responsabilidades para facilitar manutenção e contribuições da comunidade:

```text
.
├── index.html                  # Página principal (Home)
├── timer/index.html            # Página dedicada do Timer em tela cheia
├── wiki/index.html             # Documentação estilo Wiki
├── assets/                     # Logo oficial e favicon SVG
├── styles/                     # CSS dividido por camada
│   ├── tokens.css              # Paleta oficial (#9E12C6, #C1FF72), tipografia e espaçamentos
│   ├── base.css                # Reset, acessibilidade, utilitários e reveal
│   ├── components.css          # Botões, navbar, cards, chips e rodapé
│   ├── pages/                  # Estilos exclusivos de cada página (home, timer, wiki)
│   ├── responsive.css          # Media queries e prefers-reduced-motion
│   └── main.css                # Ponto de entrada (@import ordenado)
├── src/                        # JavaScript em ES Modules
│   ├── config/
│   │   └── site.config.js      # Configuração central (links, agenda, defaults)
│   ├── domain/                 # Regras de negócio puras (zero DOM, 100% testáveis)
│   │   ├── timerEngine.js      # Lógica de tempo, formatação MM:SS, fases e anel SVG
│   │   ├── rotationQueue.js    # Fila imutável de Piloto, Copiloto e Plateia
│   │   ├── calendarEvent.js    # URLs Google Calendar, geração de .ics e seleção de eventos
│   │   └── repoCatalog.js      # Filtro de repositórios de desafios e linguagens
│   ├── services/               # Adaptadores de I/O externo (GitHub API, Calendar API, Storage, Web Audio)
│   ├── ui/                     # Utilitários seguros de DOM e controladores de seção
│   └── pages/                  # Composition Roots (homePage.js, timerPage.js, wikiPage.js)
└── tests/                      # Testes unitários nativos com Node.js (zero dependências)
```

### Regra de dependência
- `src/domain/` **não importa** DOM, `window`, `fetch` ou `localStorage` — apenas JavaScript puro.
- `src/services/` encapsula chamadas externas e APIs do navegador.
- `src/ui/` renderiza interface de forma segura (sem `innerHTML`).
- `src/pages/` conecta configuração + serviços + domínio na página correspondente.

---

## 🛠️ Manutenção rápida

Para alterar **links oficiais** (YouTube, Formulário, Comunidade), **Google Calendar** ou padrões do **Timer**, edite apenas:

👉 [`src/config/site.config.js`](./src/config/site.config.js)

---

## 🧪 Rodar testes e servidor local

Não é necessário rodar `npm install` (o projeto tem zero dependências externas):

```bash
# Executar testes unitários da camada de domínio (Node 18+)
npm test

# Subir servidor local (ES Modules exigem HTTP)
python -m http.server 8080
# ou
npx serve .
```

Depois acesse `http://localhost:8080`, `http://localhost:8080/timer/` e `http://localhost:8080/wiki/`.
