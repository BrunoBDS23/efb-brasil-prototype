# EFB Brasil — histórico de versões

## V1.5 — integração inicial AISWEB
- Interface para consulta online ROTAER, METAR/TAF e NOTAM por ICAO.
- Exibição dos campos presentes na resposta XML e acesso ao XML original.
- Identificação da fonte, serviço, ICAO e horário de recebimento.
- Requisições feitas ao Worker; nenhuma credencial AISWEB fica no código do PWA.
- Não inclui cache offline, atualização automática, validação de vigência aeronáutica ou interpretação operacional de NOTAM.

## V1.3 — Cadastro local de aeródromos (estrutura de importação)
- Nova seção de busca de aeródromos por identificador ICAO ou nome.
- Importação local de CSV com validação de cabeçalho, identificador, coordenadas e duplicidade.
- Cada registro exige fonte e data de validade (`valid_from`); esses metadados aparecem na lista e no popup do mapa.
- Marcadores de aeródromos importados podem ser selecionados para centralizar o mapa.
- Modelo CSV vazio para preparar dados conferidos em fonte oficial.
- Nenhuma coordenada ou característica de aeródromo foi inventada ou pré-carregada.

## V1.2 — Waypoint / Direct To (protótipo)
- Cadastro de waypoints por latitude/longitude em graus decimais.
- Persistência local dos pontos no navegador/dispositivo.
- Seleção e ativação de pontos previamente salvos.
- Linha magenta de grande círculo aproximado entre a última posição GPS e o destino.
- Cálculo de distância aproximada em milhas náuticas e BRG TRUE inicial.
- Ocultação dos valores de rota quando o último fix ultrapassa 10 segundos.
- Avisos explícitos de que os cálculos não consideram declinação, vento, obstáculos, espaço aéreo ou procedimentos.

## V1.1 — Qualidade do GPS
- Indicador heurístico de precisão e idade do último fix.
- Identificação de dado antigo/desatualizado.
- Campo TRK separado de rumo magnético.

## V1.0 — Primeiro protótipo publicado pelo usuário
- Mapa-base online, localização do navegador, painel GPS e rastro de posição.
- Testado pelo usuário em seu iPhone.

## Próximo marco
- Testar a importação com um arquivo derivado de conjunto oficial do DECEA, depois de confirmar formato, ciclo AIRAC, campos e condições de uso.
- Em seguida, planejar atualização/expiração da base e camadas de pistas e auxílios, sem apresentar dados desatualizados como vigentes.

## V1.6 — apresentação AISWEB aprimorada
- METAR: leitura resumida de vento, visibilidade, nuvens, temperatura, ponto de orvalho e pressão quando os grupos são reconhecidos; código original preservado.
- TAF: cartão próprio e código integral preservado, sem produzir interpretação meteorológica não validada.
- NOTAM: cartões individuais, identificação, status informado pela API, início/fim em UTC quando recebidos no formato compacto, descrição E e limites F/G; demais campos ficam recolhidos.
- ROTAER: agrupamento inicial de identificação, localização e demais dados disponíveis.
- Resposta XML original continua disponível para auditoria e conferência.
- Atualização do cache do Service Worker para V1.6.
- Não foram alteradas as rotas nem as credenciais do Cloudflare Worker.


## V1.6.1 — aprimoramento AISWEB
- METAR: detecção do grupo CAVOK, indicação de visibilidade mínima de 10 km e interpretação explícita dos critérios de nuvens, CB/TCU e fenômenos significativos. O código METAR original permanece disponível.
- NOTAM: pesquisa textual, ordenação pela validade inicial/final ou ordem recebida, contagem de resultados e apresentação de programação (D), local (A), limites verticais (F/G) e campos adicionais.
- Cada cartão mantém o XML individual original para conferência, além do XML completo da resposta.
- Não se infere automaticamente se um NOTAM está ativo; validade e situação são exibidas conforme recebidas e devem ser conferidas na fonte oficial.
- Mantidas as demais funcionalidades da V1.6.


## V1.7 — navegação principal e mapa em destaque
- Mapa ampliado para ocupar a maior parte da tela, com ajuste responsivo para celular e desktop.
- Nova barra de navegação rápida: Mapa, Rota, Aeródromos, METAR/TAF e NOTAM.
- Atalhos METAR/TAF e NOTAM levam à consulta AISWEB e acionam a consulta correspondente.
- Realce do módulo selecionado durante a navegação pela página.
- Mantidos GPS, rastro, precisão/idade do fix, waypoints, Direct-To, cadastro local de aeródromos, AISWEB e interpretação CAVOK/NOTAM da V1.6.1.
- Atualizado o cache do Service Worker para V1.7.
- Não foram alterados o Cloudflare Worker, suas credenciais ou suas rotas.
- O mapa continua sendo uma base cartográfica de referência online, não uma carta aeronáutica.


## V1.7.1 — Ajustes para iPhone
- Removida a barra fixa que encobria os instrumentos GPS. Os controles agora aparecem após o painel de instrumentos.
- Mapa com altura adaptada ao viewport de celulares.
- Ajustada a quebra de linha dos dados de precisão, qualidade e idade.


## V1.8 — instrumentos GPS e Direct-To
- Adicionado indicador circular de trajetória GPS (TRK) com rosa móvel.
- Adicionado resumo de navegação Direct-To com destino, distância e BRG TRUE no painel principal.
- Adicionada seta relativa entre trajetória GPS e bearing ao destino quando o TRK está disponível.
- Identificados explicitamente GS, altitude GNSS e TRK sobre o solo; reforçadas as limitações de altitude GPS e heading.
- Atualizada a versão do cache do Service Worker para V1.8.
