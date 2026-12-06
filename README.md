# EFB Brasil — protótipo V1.8

Protótipo educacional para desenvolvimento de interface, mapa, GPS, waypoints e estrutura de cadastro aeronáutico. Não é certificado, aprovado nem destinado a conduzir voo.

## Publicação no GitHub Pages (Windows 11)
1. Faça backup do repositório.
2. Extraia este pacote e substitua os arquivos do site pelos arquivos desta pasta.
3. Envie também `aerodromes.js` e `aerodromos-modelo.csv`.
4. Faça commit na branch publicada pelo GitHub Pages e aguarde o deploy.
5. No iPhone, abra o endereço no Safari e recarregue. Se a PWA mantiver a versão anterior, feche-a e abra primeiro o endereço no Safari.

## Cadastro local de aeródromos
A V1.3 não inclui uma base aeronáutica inventada nem consulta uma API automaticamente. A API AISWEB exige credenciais solicitadas ao DECEA. Para começar, use o GeoAISWEB/AISWEB para obter os dados e confirmar o formato, o ciclo e as condições de utilização. Prepare um CSV com as colunas abaixo (a ordem pode variar):

`icao,name,latitude,longitude,elevation_ft,runways,frequencies,source,valid_from`

- `icao`: identificador de quatro caracteres.
- `name`: nome oficial do aeródromo.
- `latitude` e `longitude`: graus decimais WGS84; sul e oeste normalmente negativos no Brasil.
- `elevation_ft`: elevação em pés (opcional; deixe vazio se não confirmada).
- `runways` e `frequencies`: texto descritivo opcional, sem substituir a consulta à publicação vigente.
- `source`: identificação da publicação/conjunto oficial e, se possível, edição/ciclo.
- `valid_from`: data de início de validade no formato AAAA-MM-DD ou identificação clara do ciclo AIRAC.

O botão “IMPORTAR CSV” substitui o conjunto local inteiro após validação. Faça backup do arquivo de origem; armazenamento do navegador pode ser apagado. Não misture ciclos diferentes. O app exibe fonte e validade, mas não consegue confirmar sozinho se o dado continua vigente.

## Fontes oficiais para obtenção e conferência
- AISWEB: https://aisweb.decea.mil.br/
- GEOAISWEB: https://geoaisweb.decea.mil.br/
- Solicitação de acesso à API AISWEB: https://aisweb.decea.mil.br/?i=publicacoes&p=api

O DECEA informa que a API pode disponibilizar cartas, AIP, ROTAER, NOTAM, meteorologia e outros serviços; o acesso requer solicitação de chave. O GEOAISWEB informa disponibilização de dados vetoriais em formatos como KML/SHP e geosserviços. Não se deve presumir que o arquivo baixado tenha diretamente o cabeçalho CSV deste protótipo: a conversão deve preservar significado, unidades, datum, fonte e ciclo.

## Limitações de segurança
- O mapa de fundo é OpenStreetMap e não é carta aeronáutica.
- O cadastro importado é uma ferramenta local de consulta experimental, sem garantia de completude, integridade ou atualização automática.
- Não usar este protótipo para navegação operacional, separação, seleção de pista ou decisão de segurança.
- Consultar sempre AIP, ROTAER, cartas vigentes, NOTAM, METAR/TAF e briefing oficiais aplicáveis, além dos instrumentos aprovados e procedimentos do operador.
- Nenhuma certificação ou conformidade regulatória é alegada.


## V1.5 — consultas AISWEB via Worker
- Consultas ROTAER, METAR/TAF e NOTAM por código ICAO usando o Cloudflare Worker configurado pelo usuário.
- Credenciais permanecem no Worker; não são incluídas no PWA.
- Resposta XML é interpretada no navegador e exibida com campos disponíveis e opção de consultar o XML original.
- Fonte e horário de recebimento são exibidos. A hora apresentada é o horário local do dispositivo no momento do início da consulta.
- Consultas dependem de internet; não há cache offline nem sincronização automática.
- A estrutura XML pode variar por serviço/ciclo. A interface mostra os campos efetivamente recebidos, sem completar dados ausentes.

Worker configurado para o projeto:
`https://efb-brasil-api.brunoborghettidossantos231.workers.dev`

Origem GitHub Pages esperada:
`https://brunobds23.github.io`

## V1.6 — visualização AISWEB
Esta versão organiza a apresentação dos retornos ROTAER, METAR/TAF e NOTAM. O METAR possui leitura auxiliar de grupos comuns; o TAF e o texto NOTAM permanecem disponíveis no formato original. Datas NOTAM compactas são exibidas como UTC, sem inferir validade operacional. O XML completo pode ser aberto em “CONSULTAR RESPOSTA XML ORIGINAL”.

A interpretação resumida não substitui a publicação oficial, o briefing meteorológico ou a análise operacional do piloto. Se um grupo não for reconhecido, ele não deve ser presumido: consulte sempre o código original e a fonte oficial vigente.


## V1.7.1 — notas de apresentação AISWEB
A interpretação de CAVOK é auxiliar e não substitui a leitura do METAR original. Nos NOTAM, a pesquisa e a ordenação operam sobre os registros retornados pela AISWEB; a validade não é usada para declarar automaticamente um aviso ativo ou inativo. O cartão preserva os campos não reconhecidos e o XML individual, e a consulta mantém o XML completo.


## V1.7 — navegação principal
A V1.7 apresenta o mapa em maior destaque e inclui uma barra de navegação rápida para Mapa, Rota, Aeródromos, METAR/TAF e NOTAM. Os atalhos meteorológicos abrem a seção AISWEB e iniciam a consulta selecionada. As funcionalidades anteriores foram preservadas.

A barra de navegação organiza os módulos, mas não altera a natureza experimental do protótipo. O mapa-base não é carta aeronáutica e não deve ser utilizado como fonte única para navegação.


## V1.7.1
- Controles INICIAR/PARAR GPS e LIMPAR RASTRO posicionados logo após os instrumentos, sem sobrepor GS, ALT GPS, TRK e coordenadas.
- Altura do mapa ajustada para telas pequenas, melhorando a visualização conjunta do mapa e dos instrumentos.
- Campos de precisão, qualidade e idade com quebra de linha adaptável.


## V1.8 — instrumentos de trajetória e navegação compacta
- Indicador gráfico de TRK GPS: a rosa gira com o curso sobre o solo informado pelo navegador, com referência norte verdadeiro. Não representa heading/proa magnética.
- Cartão compacto de Direct-To junto aos instrumentos, com destino, distância geométrica e BRG TRUE.
- Seta auxiliar indica o ângulo relativo entre TRK GPS e BRG TRUE somente quando ambos estão disponíveis.
- GS, altitude GPS, TRK, coordenadas, precisão, qualidade e idade permanecem apresentados no painel de instrumentos.
- A seta e os valores são auxiliares e não fornecem orientação certificada, correção de vento, declinação magnética, obstáculos, terreno, espaço aéreo ou procedimentos.
