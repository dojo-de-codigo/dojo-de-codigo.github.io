# 🥋 `{dojô de código}` — Site Oficial

Repositório do site oficial do **Dojô de Código**, publicado via GitHub Pages em:

👉 **https://dojo-de-codigo.github.io/**

## ✨ O que existe no site
- Apresentação do formato de Coding Dojo (piloto, copiloto, rodadas e regras de ouro)
- Cartão de **Próximo Encontro** configurável
- Listagem **automática** dos repositórios de katas criados na organização `dojo-de-codigo` via API pública do GitHub
- **Timer de Dojo ao vivo** com controle de rodadas (5, 7 e 10 min), alerta sonoro e fila automática de rotação entre Piloto e Copiloto
- Zero etapa de build (HTML, CSS e JS puros) — fácil de manter e contribuir

## 🛠️ Como atualizar o próximo encontro ou links
Edite apenas o arquivo [`js/config.js`](./js/config.js):

- **`nextEvent`**: altere `scheduled` para `true` e preencha título, data, horário e link de inscrição.
- **`links`**: adicione os links do canal do YouTube, formulário de inscrição ou comunidade (Discord/WhatsApp).
- **`starterKatas`**: katas sugeridos exibidos enquanto ainda não há repositórios `dojo-*` publicados.

## 💻 Rodando localmente
Como o site é estático, basta abrir `index.html` ou subir um servidor local simples:

```bash
# Python
python -m http.server 8080

# ou Node.js
npx serve .
```

Depois acesse `http://localhost:8080`.
