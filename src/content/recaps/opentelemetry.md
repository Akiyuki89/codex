## o-que-e-opentelemetry
- O OpenTelemetry padroniza como a aplicação gera, descreve e envia traces, métricas e logs.
- Ele não guarda nem desenha gráficos. Isso é trabalho do backend: Jaeger, Tempo, Prometheus, Loki ou um serviço pago.
- O caminho é sempre o mesmo: instrumentar, produzir, propagar, coletar, processar, exportar e consultar.

## historia-do-opentelemetry
- O OpenTelemetry nasceu em 2019 da fusão de dois projetos: OpenTracing e OpenCensus.
- Com um padrão só, trocar de backend muda a configuração de envio, e não o código instrumentado.
- Bibliotecas e frameworks podem vir instrumentados de fábrica, porque todos falam a mesma língua.
- O padrão não elimina todo o aprisionamento: painéis, alertas e linguagem de consulta ainda são de cada backend.

## componentes-do-opentelemetry
- API é o que o seu código chama. SDK é o motor que transforma as chamadas em dados.
- Instrumentações criam spans e métricas de bibliotecas conhecidas sem você escrever código.
- OTLP é o protocolo. O Collector recebe, trata e repassa. O exporter é a saída para um destino.
- O Collector é recomendado em produção, mas não é obrigatório para começar.

## quando-usar-opentelemetry
- Vale muito quando uma requisição passa por vários serviços, filas ou bancos.
- Em um monólito pequeno, comece pela instrumentação automática e por logs estruturados.
- Há custo: CPU, memória, rede e, principalmente, armazenamento. Meça e amostre.
- Comece por um fluxo importante de ponta a ponta, e não por todos os serviços pela metade.

## api-e-sdk-do-opentelemetry
- Quem escreve código de negócio ou biblioteca usa só a API.
- Sem SDK ligado, as chamadas da API não fazem nada e quase não custam.
- O SDK é ligado uma vez, na partida do processo: amostragem, lotes, exporters e recursos.
- O resource identifica quem emitiu: serviço, versão, ambiente e instância.

## protocolo-otlp
- OTLP é o protocolo do OpenTelemetry para traces, métricas e logs.
- Porta 4317 é OTLP por gRPC. Porta 4318 é OTLP por HTTP, com caminhos como /v1/traces.
- Jaeger, Tempo, Prometheus e Loki recebem OTLP diretamente, então raramente é preciso outro exporter.
- A variável com o endereço geral completa o caminho sozinha. A específica de traces precisa do endereço inteiro.

## pipelines-do-collector
- Receiver é a entrada, processor é o tratamento e exporter é a saída.
- Declarar um componente não basta: ele só funciona se aparecer em um pipeline dentro de service.
- Cada sinal tem o próprio pipeline, e a ordem dos processors é a ordem de execução.
- Um connector é a saída de um pipeline e a entrada de outro, como transformar traces em métricas.

## push-ou-pull-na-telemetria
- No push, a aplicação envia. No pull, o Prometheus visita cada alvo e lê os números.
- Traces e logs são sempre push. A escolha só existe para métricas.
- Pull revela na hora que um alvo sumiu. Push funciona com tarefas curtas e redes fechadas.
- O Collector converte: pode raspar no estilo Prometheus e enviar por OTLP.

## instrumentacao-com-opentelemetry
- A automática cobre HTTP, bancos, filas e frameworks sem mudar o código.
- A manual conta o que só você sabe: calcular frete, reservar estoque, aprovar crédito.
- A instrumentação precisa carregar antes da aplicação, por isso entra na linha de comando.
- Em projetos com import, falta também o hook de carregamento. Sem ele, os spans perdem a rota.
- Os pacotes atuais exigem Node 22.15 ou mais novo.

## opentelemetry-em-cada-linguagem
- As ideias são iguais em todas as linguagens. Muda o jeito de ligar.
- Java, Python, .NET, PHP e JavaScript têm instrumentação sem mudar código. Em Go, ela usa eBPF.
- Express, NestJS, Fastify, Spring, Django e ASP.NET têm instrumentação pronta.
- Confira o estado de cada sinal na sua linguagem antes de prometer logs ou métricas.

## spans-manuais
- Use startActiveSpan: ele deixa o span ativo, e os próximos nascem como filhos dele.
- Sempre encerre no finally. Um span sem end nunca é enviado.
- Registrar a exceção não marca erro sozinho: defina também o status.
- Atributos respondem quem e qual. Eventos marcam um instante dentro do span.

## contexto-e-baggage
- O contexto guarda qual é o span ativo naquele ponto do código.
- Dentro do processo ele segue sozinho pelo await. Entre processos, viaja em cabeçalhos.
- Baggage são pares de chave e valor que acompanham a requisição por todos os serviços.
- Baggage não vira atributo sozinho e segue até para terceiros: nunca coloque senha, CPF ou token.

## metricas-com-opentelemetry
- Counter só sobe. UpDownCounter sobe e desce. Histogram guarda a distribuição. Gauge é o valor de agora.
- Os instrumentos observáveis são lidos no momento da coleta, por uma função sua.
- Cada combinação de atributos vira uma série. Id de usuário em métrica é o erro clássico.
- O SDK junta o excesso em uma série de transbordo depois do limite, e você perde o detalhe.

## logs-com-opentelemetry
- Você não troca o Pino nem o Winston: a instrumentação acrescenta trace_id e span_id a cada linha.
- Há dois caminhos: enviar por OTLP direto do processo ou escrever na saída padrão e deixar o Collector ler.
- Em contêineres, a saída padrão é o caminho mais robusto: o log existe mesmo se o SDK falhar.
- A API de logs hoje faz parte de @opentelemetry/api. O pacote api-logs foi removido.

## opentelemetry-collector
- O Collector é um processo separado que recebe, trata e repassa traces, métricas e logs.
- Ele tira da aplicação as senhas de backend, as novas tentativas e a limpeza de dados.
- Trocar de backend passa a ser uma mudança de configuração, sem publicar as aplicações de novo.
- Ele não guarda dados por longo tempo e não substitui uma fila de mensagens.

## instalar-o-collector
- Para estudar, use Docker. Em um servidor, o pacote com systemd. No Kubernetes, Helm ou Operator.
- Valide o arquivo com o comando validate antes de reiniciar.
- Fixe a versão da imagem: nomes e opções mudam entre versões.
- Dentro de contêiner, escute em 0.0.0.0. Em localhost, ninguém de fora consegue chegar.

## receivers-do-collector
- O receiver otlp recebe dados das aplicações instrumentadas e atende quase todo mundo.
- Outros receivers vão buscar: prometheus raspa páginas, host_metrics lê a máquina, file_log lê arquivos.
- Um receiver pode alimentar vários pipelines ao mesmo tempo.
- O mesmo receiver pode aparecer duas vezes com apelidos, como otlp/interno e otlp/externo.

## processors-do-collector
- A ordem na lista é a ordem de execução.
- memory_limiter vem primeiro: ele recusa dados antes de a memória estourar.
- batch vem por último: junta tudo em pacotes maiores para enviar menos vezes.
- Filtre e limpe antes do lote, para não gastar com o que vai para o lixo.

## enviar-do-collector-aos-backends
- Um único Collector pode mandar traces para o Tempo e o Jaeger, métricas para o Prometheus e logs para o Loki.
- Cada exporter tem uma fila própria e tenta de novo sozinho, com esperas crescentes.
- A fila padrão fica na memória e some se o processo morrer. Com file_storage, ela vai para o disco.
- Depois de cinco minutos tentando, o padrão é desistir e descartar.

## agent-ou-gateway
- Agent roda ao lado da aplicação, um por máquina. Gateway é um serviço central com várias cópias.
- O agent enriquece com dados da máquina. O gateway concentra senhas, amostragem e regras.
- Em empresas médias e grandes, o comum é usar os dois em sequência.
- Comece com um só. Acrescente o segundo quando houver motivo.

## trace-span-log-e-metrica
- Métrica diz que há um problema. Trace diz onde. Log diz por quê.
- Um span é um trecho com começo e fim. Um trace é a árvore de spans de uma requisição.
- Métricas são baratas e podem ser guardadas inteiras. Traces costumam ser amostrados.
- Na investigação, comece pela métrica, vá ao trace e termine no log.

## rastreamento-distribuido
- Todos os spans de uma requisição dividem o mesmo trace_id, mesmo em serviços diferentes.
- Cada span aponta para o span pai. O primeiro, sem pai, é a raiz.
- No gráfico em cascata, procure a barra larga sem filhos: é ali que o tempo foi gasto.
- Um espaço vazio entre barras também é pista: trabalho que ninguém instrumentou.

## convencoes-semanticas
- Convenções semânticas são o dicionário comum de nomes e unidades.
- As métricas principais são http.server.request.duration e db.client.operation.duration, em segundos.
- http.route traz o modelo da rota. O endereço completo teria valores demais.
- Use o nome padrão quando ele existir. Invente só para o que é do seu negócio, com prefixo próprio.

## propagacao-entre-microsservicos
- Em HTTP e gRPC, a instrumentação injeta e lê o cabeçalho sozinha.
- Em filas e tarefas próprias, use inject ao publicar e extract ao consumir.
- Um lote com mensagens de vários traces não tem um pai só: use span links.
- Todos os serviços precisam concordar no formato. O padrão é o W3C, com traceparent.

## jaeger-com-opentelemetry
- O Jaeger recebe, guarda e mostra traces. Não cuida de métricas nem de logs.
- A versão 2 foi construída sobre o OpenTelemetry Collector e recebe OTLP direto.
- A tela fica na porta 16686. Procure por serviço, operação, duração e atributos.
- Sem configurar armazenamento, os traces ficam na memória e somem ao reiniciar.

## prometheus-e-grafana-com-opentelemetry
- O Prometheus recebe OTLP em /api/v1/otlp quando iniciado com a opção própria.
- Pontos viram sublinhado, a unidade entra no nome e contadores ganham _total.
- service.name vira o rótulo job. Outros atributos do recurso ficam em target_info ou são promovidos.
- Comece com três gráficos: quantidade, erros e duração.

## tempo-ou-jaeger
- Jaeger tem tela própria e é o mais fácil para começar e para times pequenos.
- Tempo guarda em armazenamento de objetos, como S3, e usa o Grafana como tela.
- Se você já vive no Grafana com Prometheus e Loki, o Tempo encaixa melhor.
- Os dois recebem OTLP, então testar um e depois o outro custa um endereço.

## loki-com-opentelemetry
- O Loki indexa só alguns rótulos, e não o texto inteiro. Por isso é barato.
- Ele recebe OTLP em /otlp. O nome do serviço vira o rótulo service_name.
- trace_id e outros atributos ficam como metadados: dá para filtrar sem criar um rótulo para cada um.
- No Grafana, um campo derivado transforma o trace_id em link para o trace.

## otlp-ou-exporter-especifico
- OTLP é a primeira escolha: um formato para os três sinais e quase todo backend entende.
- Use um exporter específico quando o destino não aceita OTLP ou perde recursos com ele.
- Deixe exporters específicos no Collector, e nunca dentro da aplicação.

## traces-no-pipeline
- Um pipeline é um trace: a execução é a raiz, cada job é um filho e cada passo é um neto.
- O otel-cli envolve qualquer comando e cria um span com a duração e o código de saída.
- A variável TRACEPARENT liga os passos na mesma árvore.
- Acompanhe duração, taxa de falha e testes instáveis. São as métricas que mudam a rotina do time.

## opentelemetry-no-github-actions
- De fora: o Collector recebe os eventos do GitHub e monta o trace sem mexer nos workflows.
- De dentro: o otel-cli mede comandos escolhidos e mostra o que o evento não conta.
- O endereço e a chave do backend são segredos. Em pull request de fork, eles não estarão lá.
- Telemetria não pode derrubar o build: trate a falha de envio como aviso.

## telemetria-em-homologacao-e-producao
- Marque sempre ambiente e versão. Sem isso, os dados se misturam.
- Em homologação, guarde tudo por pouco tempo. Em produção, amostre e guarde por mais tempo.
- Compare a versão nova com a anterior antes de liberar para todos.
- Só a configuração muda entre ambientes, nunca o código.

## validar-a-instrumentacao
- Telemetria quebra em silêncio: a aplicação segue funcionando e ninguém percebe.
- Teste os spans importantes em memória, junto com os testes do código.
- Depois do deploy, envie um span de teste e confirme que ele chegou ao backend.
- Crie um alerta para ausência de dados.

## operator-do-opentelemetry
- O chart do Collector instala um Collector com os valores que você define.
- O Operator acrescenta tipos novos ao cluster: OpenTelemetryCollector e Instrumentation.
- Só o Operator injeta sidecar e instrumentação automática nos pods.
- O webhook precisa de certificado: use o cert-manager ou o certificado gerado pelo chart.

## metricas-do-cluster-com-opentelemetry
- kubelet_stats mede pods e contêineres. host_metrics mede a máquina. k8s_cluster mede o estado do cluster.
- Os dois primeiros rodam em cada nó. O terceiro roda em uma cópia só, para não duplicar.
- k8s_attributes acrescenta nome do pod, do deployment e do namespace a todo sinal.
- Com o kube-prometheus-stack instalado, deixe as métricas do cluster com ele.

## sidecar-ou-daemonset
- DaemonSet é um Collector por nó: o padrão para logs e métricas da máquina.
- Sidecar é um Collector por pod: isola bem, mas multiplica o consumo.
- Deployment são cópias centrais: o lugar da amostragem e das senhas.
- O desenho mais comum é DaemonSet em cada nó e Deployment no centro.

## instrumentacao-automatica-no-kubernetes
- O recurso Instrumentation diz para onde enviar e quanto amostrar.
- A anotação inject-nodejs, inject-java ou inject-python pede a injeção no pod.
- O Operator coloca um init container com as bibliotecas e define as variáveis de ambiente.
- A injeção só acontece quando o pod é criado: depois de mudar algo, reinicie o Deployment.

## o-que-rastrear
- Rastreie fronteiras: rede, banco, fila, arquivo grande e regra de negócio demorada.
- Não crie span para função que dura microssegundos. Um atributo resolve.
- Em laços, um span para o laço inteiro com a quantidade em um atributo.
- Desligue a instrumentação que só faz barulho, como a de arquivos e a de middlewares.

## nomes-e-cardinalidade
- O nome do span é a categoria. O que varia vai para atributo.
- Bons nomes têm verbo e objeto, sem número, data ou id.
- Em métricas, cada valor novo de atributo cria séries. Mantenha poucos valores possíveis.
- Use nomes padrão quando existirem e um prefixo próprio para o seu negócio.

## correlacao-de-sinais
- O trace_id é o ID de correlação: está no trace, no log e, como exemplar, na métrica.
- Logs em JSON permitem buscar por campo, e não por pedaço de texto.
- Devolva o trace_id na resposta de erro. O cliente manda o número e você acha tudo.
- Todos os sinais precisam do mesmo service.name, ou a ligação se perde.

## amostragem-no-opentelemetry
- Head sampling decide no começo, sem saber se vai dar erro. É simples e barato.
- Tail sampling espera o trace terminar e decide sabendo tudo. É mais preciso e mais caro.
- Use parentbased para que todos os serviços sigam a mesma decisão.
- No tail sampling com várias cópias, todos os spans do trace precisam cair no mesmo Collector.
- Métricas não são amostradas. Calcule taxas com elas, e não contando traces.

## depurar-o-collector
- Siga o caminho: a aplicação emitiu, o Collector recebeu, tratou, enviou e o backend guardou?
- O Collector conta tudo em métricas próprias na porta 8888: aceitos, recusados, enviados e falhos.
- O exporter debug imprime o que passou. Use só para investigar, porque ele expõe os dados.
- Se aceitos sobem e enviados não, o problema está da metade para a frente.

## trace-quebrado
- Trace quebrado é quando um serviço começa um trace novo em vez de continuar o anterior.
- Verifique o cabeçalho traceparent na chegada. Se não veio, o problema está em quem enviou ou no meio.
- As causas comuns são fila sem inject, proxy que descarta cabeçalho e instrumentação carregada tarde.
- Span sem pai conhecido pode ser amostragem diferente entre serviços.

## testar-telemetria-na-mao
- Um span enviado à mão tira a aplicação da equação: se ele chega, o caminho está bom.
- O otel-cli envia por gRPC ou HTTP e serve para medir scripts.
- O curl consegue enviar OTLP em JSON para a porta 4318.
- O tcollector é uma ferramenta do OpenTSDB, para métricas, e não fala OTLP.

## erros-de-exportacao
- Conexão recusada é endereço ou porta. Not Found é caminho. Parse Error é protocolo trocado.
- Erros 429, 502, 503 e 504 são tentados de novo. 400, 401 e 404 não são: repetir não resolve.
- A aplicação continua respondendo mesmo sem Collector. O que se perde é a telemetria.
- Ligue OTEL_LOG_LEVEL para ver os erros do SDK. Por padrão, o NodeSDK não mostra.

## telemetria-com-tls-e-autenticacao
- Use TLS sempre que a telemetria sair da máquina ou da rede privada.
- TLS cifra e confirma o servidor. Ele não diz quem é o cliente: para isso, use token ou mTLS.
- O receiver pode exigir autenticação com extensões como bearertokenauth e oidc.
- A credencial do backend fica no Collector, vinda de variável de ambiente ou cofre.

## dados-sensiveis-na-telemetria
- A melhor proteção é não coletar. A limpeza no Collector é a segunda barreira.
- attributes apaga ou transforma em hash. redaction mascara por padrão de texto. transform reescreve trechos.
- filter descarta spans inteiros, como os de health check.
- Os detectores do SDK gravam a linha de comando e o usuário do sistema. Restrinja a lista.
- Hash de valor previsível, como CPF, pode ser revertido por tentativa. Prefira apagar.

## collector-seguro
- Exponha só as portas que usa e escute só na interface necessária.
- Rode sem root, com sistema de arquivos somente leitura e limites de memória.
- Leve só os componentes usados: cada peça a mais é mais código para vigiar.
- As extensões de diagnóstico zpages e pprof nunca devem ficar acessíveis de fora.

## escalar-o-collector
- Pipelines sem estado escalam com mais cópias atrás de um Service.
- Amostragem pela cauda e métricas de spans têm estado: o trace inteiro precisa ir à mesma cópia.
- A solução são duas camadas: a primeira distribui por trace_id, a segunda decide.
- Fila sempre cheia costuma ser backend lento. Mais Collectors só aumentariam a pressão.

## telemetria-multi-tenant
- Tenant é a divisão: um time, um cliente ou um ambiente com dados separados.
- Tempo, Loki e Mimir separam pelo cabeçalho X-Scope-OrgID.
- O tenant deve vir da autenticação, e nunca de um atributo que o cliente escreve.
- Particione por tempo e por tenant para apagar e consultar rápido.

## armazenamento-de-longa-duracao
- Nem todo dado merece o mesmo tempo: detalhe por dias, resumo por meses.
- Remote write envia métricas do Prometheus para um armazenamento maior, como Mimir ou Thanos.
- Tempo e Loki guardam no S3, que é barato e praticamente sem limite.
- O ClickHouse aceita consultas SQL sobre traces e logs e comprime muito bem.

## cheat-sheet-de-opentelemetry
- Portas: 4317 é gRPC, 4318 é HTTP, 8888 são as métricas do Collector e 13133 é a saúde.
- Variáveis mínimas: OTEL_SERVICE_NAME e OTEL_EXPORTER_OTLP_ENDPOINT.
- Antes de subir o Collector, valide o arquivo. Se algo sumir, siga: emitiu, recebeu, enviou, guardou.

## floricultura-com-opentelemetry
- Um pedido passa por quatro serviços por HTTP e por mais dois através de uma fila.
- Rastros, métricas e logs saem dos seis no mesmo formato e se ligam por um identificador.
- Um coletor guarda todo pedido com erro ou lento, e só 5% dos normais.
- O rastro mostrou dois problemas que nenhum log contava.

## floricultura-com-opentelemetry-arquitetura
- O núcleo decide o que fazer com o pedido e não importa nada do OpenTelemetry.
- `sinais.ts` conhece só a API, que não faz nada enquanto ninguém liga o SDK.
- `telemetria.ts` entra pelo `--import`, antes do programa.
- Tirar uma variável de ambiente desliga tudo, sem mudar o código.

## floricultura-com-opentelemetry-propagacao
- Por HTTP, a biblioteca escreve e lê o cabeçalho `traceparent` sozinha.
- Na fila, nós escrevemos o mesmo cabeçalho no envelope, com `inject`, e lemos com `extract`.
- O tempo de espera na fila vira um dado do trecho.
- O pedido que esperou vinte segundos na fila continua numa história só.

## floricultura-com-opentelemetry-coletor
- A decisão de guardar sai dez segundos depois do primeiro trecho.
- Erro, lentidão e pedido de teste ficam sempre. Do resto, ficam 5%.
- As métricas são contadas antes do sorteio, e por isso não mentem.
- Uma lista de decisões antigas acolhe os trechos que chegam atrasados.

## floricultura-com-opentelemetry-investigacao
- A métrica diz que está lento, o rastro diz onde, e o log diz o que o programa achou.
- Uma escada de doze perguntas iguais explicava os pedidos lentos.
- Uma pergunta só no lugar das doze levou o p95 de 300 para 74 ms.
- Um vazio de 40 ms entre dois trechos revelou um defeito que ninguém procurava.

## floricultura-com-opentelemetry-desempenho
- Medimos os seis serviços desligados, com tudo, e com um décimo dos rastros.
- O processador por pedido subiu uns 40%, e o tempo de resposta quase não mudou.
- Sortear 10% na entrada economizou pouco nos serviços e perdeu nove em cada dez erros.
- Decidir no fim guardou todos os erros com 8% dos trechos.

## floricultura-com-opentelemetry-testes-e-entrega
- A regra do pedido é testada sem rede e sem telemetria.
- A trilha é testada com o conjunto de verdade, porque ela se perde nas trocas.
- O teste para a montagem por vinte segundos e confere que a história continua inteira.
- Ele também procura o e-mail do cliente onde ele não deveria estar.
