# Backend AISWEB — EFB Brasil (Cloudflare Workers)

Este Worker é um proxy mínimo para manter `apiKey` e `apiPass` fora do PWA/GitHub. Ele disponibiliza:

- `GET /api/rotaer?icao=SBXX` — detalhes ROTAER por ICAO (`icaoCode` no AISWEB)
- `GET /api/met?icao=SBXX` — METAR/TAF (`icaoCode` no AISWEB)
- `GET /api/notam?icao=SBXX` — NOTAM por localidade (`icaocode` no AISWEB)

As respostas XML são encaminhadas sem cache. O Worker valida o formato básico do XML e não grava credenciais em logs.

## Configuração pelo Windows 11

1. Crie uma conta em Cloudflare e abra **Workers & Pages**.
2. Crie um Worker chamado `efb-brasil-aisweb`.
3. Copie o conteúdo de `worker.js` para o editor do Worker e publique.
4. Em **Settings → Variables and Secrets**, adicione:
   - Secret `AISWEB_API_KEY`: sua chave AISWEB.
   - Secret `AISWEB_API_PASS`: sua senha AISWEB.
   - Variable `AISWEB_BASE_URL`: endpoint HTTPS confirmado com o DECEA.
   - Variable `ALLOWED_ORIGIN`: origem exata do GitHub Pages, por exemplo `https://usuario.github.io` ou `https://usuario.github.io/repositorio` conforme a URL real publicada.
5. Salve e faça deploy novamente.
6. Teste no navegador: `https://NOME-DO-WORKER.SUA-CONTA.workers.dev/api/met?icao=SBSP`.

## Atenção ao endereço AISWEB

A coleção Postman fornecida usa exemplos com `http://aisweb.decea.gov.br/api/`, enquanto a introdução da documentação aponta `https://api.decea.mil.br/aisweb/`. O Worker exige HTTPS e não deve ser considerado pronto até que o endpoint e os parâmetros de autenticação sejam validados com o DECEA. Não coloque credenciais em URL pública, GitHub, prints ou mensagens.

## Limitações desta etapa

- Não converte XML para JSON nem implementa interface no PWA ainda.
- Não faz cache, sincronização offline ou atualização automática.
- O ROTAER por ICAO retorna detalhes; a consulta de listagem/paginação será uma etapa separada.
- A resposta de NOTAM precisa ser interpretada quanto a status e período de validade antes de qualquer indicação visual.
- Não usar como fonte única para decisões operacionais; conferir publicações e serviços oficiais vigentes.
