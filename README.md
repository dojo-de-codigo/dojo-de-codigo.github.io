# 🥋 `{dojô de código}` — Site Oficial

Repositório do site oficial do **Dojô de Código**, publicado via GitHub Pages em:

👉 **Site principal:** https://dojo-de-codigo.github.io/  
📖 **Wiki & Guia completo:** https://dojo-de-codigo.github.io/wiki/  
⏱️ **Timer em tela cheia:** https://dojo-de-codigo.github.io/timer/  
📦 **Template de repositórios:** https://github.com/dojo-de-codigo/dojo-template

## ✨ Recursos do site
- Apresentação do formato de Coding Dojo (piloto, copiloto, rodadas e regras de ouro)
- **Agenda & Calendário interativo** com integração ao **Google Calendar** (`+ Google Calendar`, download `.ics`, assinatura da agenda pública e embed opcional)
- Listagem **automática** dos repositórios de katas criados na organização `dojo-de-codigo` via API pública do GitHub
- **Timer de Dojo ao vivo** com edição livre de tempo (`min`/`seg`), presets rápidos (`5`, `7`, `10 min`), controles `Start` / `Pause` / `Stop`, alerta sonoro e fila automática de rotação entre Piloto e Copiloto
- Zero etapa de build (HTML, CSS e JS puros) — fácil de manter e contribuir

## 📅 Como conectar ao Google Agenda (zero edição de código por evento!)
Edite apenas o arquivo [`js/config.js`](./js/config.js):

1. **Modo rápido (30 segundos — sem API key):**
   - No Google Agenda da conta do Dojô, abra **Configurações e compartilhamento** da agenda e marque **Disponibilizar ao público**.
   - Copie o **ID da agenda** (normalmente o e-mail da conta Gmail ou `...@group.calendar.google.com`) e cole em `googleCalendar.calendarId`.
   - Pronto! Todos os eventos criados lá aparecem automaticamente no site junto com o botão **+ Assinar no Google Calendar**.
2. **Modo visual nativo automático (opcional):**
   - Se quiser que o card de **Próximo Encontro** e o calendário roxo/limão também sejam preenchidos automaticamente direto do Google Agenda, adicione uma chave em `googleCalendar.apiKey` (Google Cloud Console > Calendar API, restrita ao domínio `https://dojo-de-codigo.github.io/*`).
3. **Formulário e redes (`links`)**:
   - Cole o link do Google Forms em `links.form` e o canal do YouTube em `links.youtube`.

## 💻 Rodando localmente
Como o site é estático, basta abrir `index.html` ou subir um servidor local simples:

```bash
# Python
python -m http.server 8080

# ou Node.js
npx serve .
```

Depois acesse `http://localhost:8080`.
