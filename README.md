# 🥋 `{dojô de código}` — Site Oficial

Repositório do site oficial do **Dojô de Código**, publicado via GitHub Pages em:

👉 **Site principal:** https://dojo-de-codigo.github.io/  
⏱️ **Timer em tela cheia:** https://dojo-de-codigo.github.io/timer/

## ✨ Recursos do site
- Apresentação do formato de Coding Dojo (piloto, copiloto, rodadas e regras de ouro)
- **Agenda & Calendário interativo** com integração ao **Google Calendar** (`+ Google Calendar`, download `.ics`, assinatura da agenda pública e embed opcional)
- Listagem **automática** dos repositórios de katas criados na organização `dojo-de-codigo` via API pública do GitHub
- **Timer de Dojo ao vivo** com edição livre de tempo (`min`/`seg`), presets rápidos (`5`, `7`, `10 min`), controles `Start` / `Pause` / `Stop`, alerta sonoro e fila automática de rotação entre Piloto e Copiloto
- Zero etapa de build (HTML, CSS e JS puros) — fácil de manter e contribuir

## 📅 Como gerenciar eventos e conectar o Google Calendar
Edite apenas o arquivo [`js/config.js`](./js/config.js):

1. **Cadastrar ou agendar um encontro (`events`)**:
   - Preencha `start` no formato ISO com fuso horário (ex.: `"2026-12-10T19:30:00-03:00"`), `status: "confirmed"` e `durationMinutes`.
   - O dia aparecerá automaticamente destacado no calendário da página com botões **+ Google Calendar** e **Baixar .ics**.
2. **Conectar a agenda pública oficial no Google Calendar (`googleCalendar.calendarId`)**:
   - No Google Calendar, crie uma agenda chamada **Dojô de Código** e marque **Tornar disponível ao público**.
   - Em *Configurações > Integrar agenda*, copie o **ID da agenda** (`...@group.calendar.google.com`) e cole em `googleCalendar.calendarId`.
   - Isso libera automaticamente o botão **Assinar no Google Calendar** e a aba de visualização oficial do Google Calendar no site.

## 💻 Rodando localmente
Como o site é estático, basta abrir `index.html` ou subir um servidor local simples:

```bash
# Python
python -m http.server 8080

# ou Node.js
npx serve .
```

Depois acesse `http://localhost:8080`.
