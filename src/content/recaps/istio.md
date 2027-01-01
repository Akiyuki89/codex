## servicos-que-conversam-demais
- Dentro de um programa só, uma função chama a outra e pronto.
- Entre serviços, a chamada passa pela rede, e a rede falha.
- Cada serviço precisa de prazo, senha, contagem e nova tentativa.
- Repetir isso em cada linguagem é o problema que o mesh resolve.

## o-que-e-um-service-mesh
- Mesh quer dizer malha: uma rede de ajudantes ligados entre si.
- Os ajudantes levam e trazem as mensagens dos serviços.
- Um cérebro central diz aos ajudantes o que fazer.
- O programa não sabe que nada disso existe.

## o-que-e-o-istio
- É gratuito, de código aberto e mantido pela CNCF.
- As peças são o istiod, que comanda, e os proxies, que trabalham.
- Funciona em dois modos: sidecar e ambient.
- Você conversa com ele por arquivos YAML do Kubernetes.

## o-que-o-istio-faz-e-nao-faz
- Ele cuida da mensagem no caminho, nunca do que ela significa.
- Protege, direciona, limita e mede sem mudar o programa.
- Não entende de regra de negócio nem de banco de dados.
- Rastro completo ainda pede uma pequena ajuda do código.

## preciso-de-um-service-mesh
- Mesh resolve problema de quem tem muitos serviços e equipes.
- Exigência de cifra entre serviços é o motivo mais comum.
- Com poucos serviços, há caminhos menores para cada necessidade.
- Dá para começar só com a parte de segurança.

## istio-linkerd-cilium-e-consul
- Istio tem o maior conjunto de recursos e a maior comunidade.
- Linkerd faz menos, com menos peças para entender.
- Cilium parte da rede do cluster e sobe até o mesh.
- Consul se destaca quando há muita coisa fora do Kubernetes.

## kubernetes-minimo-para-o-istio
- Pod é a caixa onde o programa roda.
- Deployment mantém a quantidade certa de caixas.
- Service é o nome fixo que leva até elas.
- Namespace separa grupos, e etiquetas marcam cada coisa.

## proxy-camada-4-e-camada-7
- Camada 4 vê endereço e porta: quem liga para quem.
- Camada 7 abre a mensagem e lê caminho, cabeçalho e resposta.
- Quanto mais se lê, mais dá para fazer e mais custa.
- O Istio usa as duas, e no ambient você escolhe.

## tls-e-mtls-em-cinco-minutos
- TLS embaralha a conversa e prova quem é o servidor.
- No mTLS, quem chama também prova quem é.
- O documento se chama certificado, e uma autoridade o assina.
- O Istio cria, entrega e troca esses documentos sozinho.

## gateway-api-para-o-istio
- É um conjunto de tipos novos para descrever entrada e rotas.
- GatewayClass, Gateway e HTTPRoute, cada um com um dono.
- No Istio, serve também para rotas entre serviços.
- As peças são instaladas à parte: não vêm no cluster.

## cluster-local-para-o-istio
- Você precisa do Docker, do kubectl e do kind.
- O kind cria um cluster inteiro dentro de um contêiner.
- Reserve uns 4 GB de memória para o Istio com o app de exemplo.
- Errou? Apague o cluster e crie outro.

## baixar-o-istioctl
- O pacote é uma pasta com o istioctl e os exemplos.
- Fixe a versão: curso e cluster iguais, sem surpresa.
- O comando precisa estar no PATH do terminal.
- Antes de instalar, ele confere se o cluster serve.

## instalar-o-istio
- O perfil demo serve para aprender, e não para produção.
- Tudo mora no namespace istio-system.
- Instalar não muda nada nos seus programas.
- O mesh só entra onde você colar a etiqueta.

## bookinfo
- A página chama detalhes e resenhas; as resenhas chamam notas.
- O serviço de resenhas tem três versões no ar ao mesmo tempo.
- Cada versão mostra as estrelas de um jeito, e dá para ver.
- É o laboratório do curso: quebre à vontade.

## abrir-o-bookinfo-para-fora
- Dentro do cluster, ninguém de fora alcança o app.
- O Gateway abre a porta; a HTTPRoute diz para onde ir.
- O Istio cria o proxy da portaria sozinho.
- No computador, um túnel leva até ela.

## ver-o-trafego-no-kiali
- O Kiali desenha o mapa a partir das medidas dos proxies.
- Quem guarda essas medidas é o Prometheus: instale os dois.
- Sem tráfego recente, o mapa aparece vazio.
- Os pacotes de exemplo servem só para estudo.

## desinstalar-o-istio
- Primeiro tire os proxies; só depois, o comando central.
- A limpeza total apaga também todas as regras escritas.
- Em um cluster de estudo, apagar o cluster resolve.
- Em produção, siga o plano de saída, sem pressa.

## plano-de-controle-e-plano-de-dados
- O plano de controle decide; o plano de dados executa.
- Nenhuma mensagem dos seus programas passa pelo istiod.
- Se o istiod cai, o tráfego continua com as últimas ordens.
- Sem ele, nada novo entra: nem regra, nem pod.

## istiod
- Observa o Kubernetes e as suas regras o tempo todo.
- Traduz tudo para a língua dos proxies e envia.
- É o cartório que assina os documentos de cada pod.
- Acrescenta o proxy aos pods e recusa regras com erro.

## envoy
- É o proxy de camada 7 usado em sidecars, waypoints e gateways.
- Recebe as regras pela rede e muda sem parar.
- Deixa marcas nas respostas, úteis para investigar.
- Existe fora do Istio: muitos produtos o usam por dentro.

## sidecar-do-istio
- Sidecar é o carrinho preso ao lado da moto.
- Ele divide o endereço de rede com o programa.
- Nasce antes do programa e sai depois dele.
- Custa memória em cada pod, usada ou não.

## modo-ambient
- Não acrescenta nada aos pods e não os reinicia.
- O ztunnel, um por máquina, cifra e identifica.
- O waypoint, opcional, lê HTTP e aplica as regras finas.
- Você paga pela camada 7 só onde a usa.

## sidecar-ou-ambient
- Mesh novo costuma começar melhor no ambient.
- Sidecar ainda ganha em recursos avançados e em isolamento.
- Os dois conversam entre si no mesmo cluster.
- A escolha é por namespace, e dá para mudar depois.

## xds
- xDS é uma família de canais entre istiod e proxies.
- Cada canal leva um assunto: portas, rotas, destinos, endereços.
- A ligação fica aberta, e só a novidade é enviada.
- `SYNCED` quer dizer que o proxy está em dia.

## desvio-do-trafego-para-o-proxy
- O desvio é feito no Linux, na rede de cada pod.
- Tudo que sai vai para a porta 15001 do proxy.
- Tudo que entra vai para a porta 15006.
- O proxy se reconhece por um número de usuário.

## listeners-rotas-clusters-e-endpoints
- Listener: em que porta chegou?
- Rota: o que diz a regra para este caminho?
- Cluster: qual grupo de destino, e com que cuidados?
- Endpoint: qual cópia, exatamente, vai atender?

## caminho-de-um-pedido-no-istio
- Um pedido passa por dois proxies: o de quem chama e o de quem atende.
- O primeiro escolhe a cópia e cifra a conversa.
- O segundo confere quem é, aplica permissões e entrega.
- Cada um escreve a sua linha, e juntas contam a história.

## spiffe-e-certificados-no-istio
- A identidade vem da conta de serviço, e não do endereço de rede.
- Ela é escrita como spiffe://domínio/ns/lugar/sa/conta.
- Vai dentro de um certificado que dura 24 horas.
- As permissões do Istio falam desse nome.

## descoberta-de-servicos-no-istio
- A lista vem do Kubernetes: Services e pods prontos.
- Pod que não está pronto sai da lista de destinos.
- O nome do serviço vira endereço pelo DNS do cluster.
- O que está fora do cluster você cadastra à mão.

## istioctl-helm-ou-sail-operator
- istioctl é um comando que confere e instala tudo de uma vez.
- Helm divide em pacotes e combina com GitOps.
- Sail Operator deixa um robô no cluster cuidando disso.
- Escolha um e fique nele: misturar dá dor de cabeça.

## perfis-de-instalacao-do-istio
- Perfil é um ponto de partida, e tudo nele pode ser mudado.
- default é o de produção com sidecar; ambient, o sem sidecar.
- demo gasta pouco e registra muito: só para estudo.
- Há também perfis por plataforma, para cada nuvem.

## personalizar-a-instalacao-do-istio
- Escreva as escolhas em um arquivo e guarde no Git.
- Instalar de novo com o arquivo mudado atualiza o mesh.
- Três blocos: peças, regras gerais e valores finos.
- Compare antes de aplicar em produção.

## agente-cni-do-istio
- CNI é o padrão que liga cada pod à rede.
- O agente do Istio acrescenta uma etapa no fim dessa ligação.
- Sem ele, cada pod precisa de permissão para mexer na rede.
- No ambient é obrigatório; no sidecar, recomendado.

## plano-de-controle-fora-do-cluster
- Separa quem cuida do mesh de quem o usa.
- Um defeito no cluster dos programas não derruba o comando.
- É assim que os meshes gerenciados funcionam por dentro.
- Para a maioria das equipes, é peça demais.

## requisitos-da-aplicacao-no-istio
- Todo pod precisa de um Service e de etiquetas app e version.
- A porta do Service diz a língua que se fala nela.
- Portas de 15000 a 15090 são do proxy.
- O programa não pode rodar com o usuário 1337.

## istio-no-kind-k3d-e-minikube
- kind aceita o Istio sem ajuste nenhum.
- k3d e Minikube pedem o nome da plataforma na instalação.
- No k3d, desligue o Traefik para não brigar pela entrada.
- Nenhum deles dá um IP público sozinho.

## istio-no-eks
- Não há Istio gerenciado pela AWS: você instala e cuida.
- O Gateway vira um NLB, pedido por anotação.
- O firewall precisa deixar passar as portas do webhook.
- Com pods em grupos de segurança próprios, há um ajuste.

## istio-no-gke
- Informe a plataforma gke, por causa das pastas de rede.
- Em cluster privado, abra a porta 15017 no firewall.
- O Autopilot não aceita o agente CNI do Istio.
- O Cloud Service Mesh é a versão gerenciada pelo Google.

## istio-no-aks
- O complemento instala e cuida do istiod por você.
- Ele só aceita sidecar: ambient ainda não.
- A etiqueta é a da revisão, e não istio-injection.
- Com Istio próprio, há uma anotação de saúde a acrescentar.

## istio-na-digitalocean
- Não há Istio gerenciado: a instalação é por sua conta.
- A rede do cluster é o Cilium, e isso pede atenção.
- O balanceador custa por mês, um por Gateway.
- Em máquinas pequenas, prefira o ambient.

## istio-no-openshift
- O OpenShift é mais rígido com permissões que o Kubernetes comum.
- O caminho com suporte é o OpenShift Service Mesh.
- O Istio puro usa os perfis openshift e openshift-ambient.
- As sondas de saúde no ambient pedem um ajuste na rede.

## meshconfig
- São as regras que valem para todos, salvo exceção.
- Ficam em um ConfigMap chamado istio, em istio-system.
- Mude pelo arquivo de instalação, e não na mão.
- Boa parte vale na hora; uma parte só em pods novos.

## proxyconfig
- Ajusta como o proxy nasce, e não para onde ele manda.
- Pode ser por pod, por namespace ou geral.
- Só vale em pods criados depois da mudança.
- Memória e processador ficam em outro lugar.

## injecao-de-sidecar
- A etiqueta no namespace liga para todos os pods novos.
- A etiqueta no pod faz a exceção, para sim ou para não.
- Tudo acontece na hora em que o pod nasce.
- Dá para ver o resultado antes, sem criar nada.

## nome-da-porta-e-protocolo-no-istio
- O nome da porta começa pela língua: http, grpc, tcp.
- Sem isso, o Istio tenta adivinhar.
- Se ele trata como tcp, nenhuma regra de HTTP funciona.
- Banco de dados pede tcp, para não haver engano.

## limitar-o-que-o-sidecar-enxerga
- Por padrão, todo proxy conhece o cluster inteiro.
- O recurso Sidecar diz quais destinos interessam.
- Menos destinos: menos memória e regras que chegam antes.
- Quem fica fora da lista deixa de ser alcançado como serviço do mesh.

## istioctl-analyze
- Compara as regras com o que existe no cluster.
- Acha destino inexistente, etiqueta errada e conflito.
- Lê arquivos ainda não aplicados, até sem cluster.
- Cada aviso tem um código com página própria.

## ztunnel
- Há um por máquina, e ele atende todos os pods dela.
- Cifra a conversa e prova quem é quem.
- Não lê HTTP, e por isso é leve.
- Usa a identidade de cada pod, nunca uma só para todos.

## waypoint
- É um Envoy que roda sozinho, fora dos seus pods.
- Fica na frente do destino, e não de quem chama.
- Costuma haver um por namespace.
- Cresce e atualiza sem tocar nos programas.

## hbone
- É um túnel feito com peças comuns: HTTP/2 e mTLS.
- Usa uma porta só, a 15008, para tudo.
- A ligação original viaja inteira lá dentro.
- O firewall precisa deixar essa porta passar.

## camadas-do-modo-ambient
- Cada recurso do Istio mora em uma das duas camadas.
- Se depende de ler HTTP, é do waypoint.
- O ztunnel recebe uma regra que não entende e se protege.
- A mesma regra pode mudar de lugar quando surge um waypoint.

## instalar-o-modo-ambient
- O perfil ambient traz istiod, agente CNI e ztunnel.
- Os tipos da Gateway API são necessários para waypoints.
- Informe a plataforma, se ela pedir.
- Instalar não muda nada até um namespace entrar.

## namespace-no-modo-ambient
- A etiqueta vai no namespace ou em um pod.
- Vale para os pods que já existem, na hora.
- Uma chamada pode falhar no instante da troca.
- Um pod pode ficar de fora com o valor none.

## criar-um-waypoint
- Primeiro cria-se o proxy; depois, a etiqueta que o usa.
- A etiqueta pode ir no namespace, no serviço ou no pod.
- Ele roda como um Deployment comum e pode crescer.
- A prova está nos cabeçalhos da resposta.

## regras-de-camada-4-no-ambient
- Funciona só com o ztunnel, sem peça a mais.
- Decide por conta, namespace, endereço ou porta.
- A primeira permissão fecha a porta para todos os outros.
- A recusa é uma ligação cortada, sem código de erro.

## regras-de-camada-7-no-ambient
- A regra aponta para o serviço, com targetRefs.
- A recusa é um 403 com explicação.
- Quem chama direto o pod não passa pelo waypoint.
- Uma segunda regra, no ztunnel, fecha esse atalho.

## trocar-de-waypoint-aos-poucos
- O serviço passa a ter um waypoint principal e um candidato.
- Um número diz quanto vai para o candidato.
- A divisão é por ligação, e é aproximada.
- Recurso Alpha, disponível desde o Istio 1.31.

## saida-controlada-no-ambient
- Um serviço de fora ganha nome dentro do mesh.
- Um waypoint pode cuidar dele, como de qualquer outro.
- Quem chama não muda nada no programa.
- Impedir atalhos é trabalho da NetworkPolicy.

## ambient-com-networkpolicy
- NetworkPolicy continua valendo, e o Istio não passa por cima dela.
- O tráfego do mesh chega pela porta 15008.
- As sondas do Kubernetes chegam de um endereço especial.
- Uma cuida de endereços, a outra de identidades.

## conferir-o-mtls-no-ambient
- A lista de pods mostra quem fala pelo túnel.
- O registro mostra a identidade dos dois lados.
- A métrica conta quantas ligações foram cifradas.
- Aceitar cifra não é o mesmo que exigir.

## diagnosticar-o-ztunnel
- Comece pelo que ele sabe: pods, serviços e regras.
- Depois, o que ele viu: uma linha por ligação.
- A mensagem de erro quase sempre aponta a causa.
- Olhe o ztunnel da máquina certa.

## diagnosticar-o-waypoint
- Primeiro, o pedido chega ao waypoint?
- Depois, a regra foi aceita?
- Então, o proxy a recebeu?
- Por fim, o que o registro dele diz?

## atualizar-o-ambient
- A ordem é istiod, agente CNI, ztunnel e waypoints.
- O istiod pode estar uma versão à frente, nunca atrás.
- A troca do ztunnel mexe com a máquina inteira.
- Ligações longas são as que mais sentem.

## migrar-de-sidecar-para-ambient
- Os dois modos convivem no mesmo mesh.
- Sem regras de HTTP, a migração é quase só etiqueta.
- Com regras de HTTP, há um intervalo sem elas.
- Cada passo tem volta.

## gateway-e-httproute-no-istio
- O Gateway diz em que porta escutar e quem pode pregar rotas nele.
- A HTTPRoute diz a que porta se liga e para qual serviço cada caminho vai.
- Os dois podem morar em namespaces diferentes.
- O estado da rota conta se ela foi aceita, e por quê.

## gateway-e-virtualservice
- Aqui, o Gateway só configura um proxy que já existe.
- O proxy é seu: você cria o Deployment e o Service.
- O VirtualService se liga ao Gateway pelo nome.
- Existem dois tipos chamados Gateway, de grupos diferentes.

## gateway-api-ou-apis-classicas-do-istio
- Para começar agora, use a Gateway API.
- No modo ambient, ela é o caminho estável.
- As clássicas seguem com suporte e fazem algumas coisas a mais.
- Não use as duas para o mesmo serviço.

## publicar-servico-com-dominio-no-istio
- O DNS leva o nome até o endereço IP do gateway.
- O gateway separa os pedidos pelo cabeçalho Host.
- Sem nuvem, o endereço fica pendente até alguém entregá-lo.
- Teste antes de mexer no DNS, com o curl.

## https-no-gateway-do-istio
- O certificado e a chave ficam em um Secret do tipo TLS.
- O Gateway abre a porta 443 e aponta para o Secret.
- A cifra de fora termina no gateway; dali em diante, vale a do mesh.
- A porta 80 fica só para mandar todos para a 443.

## cert-manager-com-istio
- Uma anotação no Gateway basta para o certificado aparecer.
- Quem assina é um Issuer: Let's Encrypt, a sua empresa ou um de treino.
- A renovação acontece sozinha, antes do vencimento.
- Isto cuida do certificado de fora; o do mesh é outro assunto.

## mtls-com-o-cliente-de-fora
- No HTTPS comum, só o servidor mostra documento.
- Aqui, o cliente também mostra, e quem não tem fica fora.
- Serve para parceiros e máquinas, e quase nunca para pessoas.
- O nome do cliente chega ao app em um cabeçalho.

## rotas-tcp-tls-e-grpc-no-istio
- GRPCRoute escolhe pelo serviço e pelo método do gRPC.
- TLSRoute passa a conversa fechada, olhando só o nome.
- TCPRoute só sabe o número da porta.
- Quanto menos o gateway lê, menos regras você tem.

## varios-dominios-e-gateways-no-istio
- Um gateway atende centenas de domínios na mesma porta.
- O listener mais específico ganha do que tem asterisco.
- O ListenerSet deixa cada equipe trazer o próprio domínio.
- Público e interno pedem gateways separados.

## ip-verdadeiro-do-visitante-no-istio
- Cada intermediário aparece como se fosse o visitante.
- O X-Forwarded-For guarda a lista de quem passou.
- O visitante pode mentir nesse cabeçalho; conte de trás para a frente.
- numTrustedProxies diz quantos intermediários são seus.

## migrar-do-ingress-para-o-gateway
- O ingress-nginx, o mais usado, foi aposentado em março de 2026.
- O ingress2gateway lê os Ingress e escreve Gateway e HTTPRoute.
- Anotação que ele não entende vira aviso: leia todos.
- Os dois ficam de pé juntos até o DNS virar.

## saida-para-a-internet-no-istio
- Sem configurar nada, o serviço alcança qualquer endereço de fora.
- A chamada passa pelo proxy, que não conhece o destino.
- Nos registros, ela aparece como PassthroughCluster.
- Para o mTLS e as rotas valerem, o destino precisa ser cadastrado.

## serviceentry
- Acrescenta um destino de fora à lista do mesh.
- Depois disso, as regras de sempre valem para ele.
- O campo resolution diz como achar o endereço.
- O nome da porta e o protocolo decidem o que o proxy lê.

## bloquear-destinos-desconhecidos-no-istio
- Em REGISTRY_ONLY, destino sem cadastro não passa.
- Dá para ligar por namespace, antes do mesh inteiro.
- HTTP bloqueado devolve 502; HTTPS tem a conexão cortada.
- É uma cerca contra enganos: segurança pede também a rede.

## egress-gateway
- Os serviços falam com o portão, e só ele fala com fora.
- O parceiro vê sempre o mesmo endereço de origem.
- O portão pode decidir por identidade quem sai para onde.
- Sozinho, ele não obriga ninguém: a rede precisa ajudar.

## tls-na-saida-do-istio
- O programa chama http; o proxy fecha a cifra e sai por https.
- Assim, o proxy lê o pedido e pode medir e tentar de novo.
- O certificado do parceiro é conferido pelo proxy.
- Se o parceiro exige certificado do cliente, ele fica no proxy, e não no app.

## banco-de-dados-fora-do-cluster-com-istio
- Cadastre o banco como TCP: o proxy só vê conexões e bytes.
- O TLS do banco continua entre o programa e o banco.
- Limite de conexões vale; nova tentativa por consulta, não.
- Escreva o protocolo, e nunca deixe o Istio adivinhar.

## virtualservice
- Ela responde: este pedido vai para onde?
- As regras são lidas em ordem, e a primeira que serve ganha.
- O endereço que o programa chama continua o mesmo.
- Uma regra sem condição, no fim, pega o resto.

## destinationrule
- Ela age depois que o caminho foi escolhido.
- Define balanceamento, limites e cifra.
- É onde se dá nome às versões de um serviço.
- Fica no namespace de quem é dono do serviço.

## subsets-no-istio
- Um serviço pode ter cópias de versões diferentes.
- O subset dá nome a cada grupo.
- A escolha é pelas etiquetas dos pods.
- Na Gateway API, cada versão tem o próprio Service.

## rota-por-caminho-cabecalho-e-metodo
- Dá para perguntar caminho, método, cabeçalho e parâmetro.
- Dentro de um item, todas precisam ser verdade.
- Entre itens, basta uma.
- Comparar pode ser exato, por começo ou por padrão.

## redirecionar-e-reescrever-no-istio
- Redirecionar responde ao cliente com o endereço novo.
- Reescrever troca o caminho e segue adiante.
- No primeiro, a barra do navegador muda.
- No segundo, ninguém do lado de fora percebe.

## mexer-nos-cabecalhos-no-istio
- Há a ida (request) e a volta (response).
- Três verbos: set, add e remove.
- Serve para marcar, esconder e proteger.
- O destino nunca deve confiar em cabeçalho vindo de fora.

## cors-no-istio
- CORS é uma regra do navegador, e não do servidor.
- O proxy pode responder à pergunta prévia sozinho.
- Declare origens, métodos e cabeçalhos permitidos.
- Faça em um lugar só; no proxy ou no programa.

## dividir-o-trafego-por-peso
- Cada destino ganha um peso, e a soma dá 100.
- O número de cópias de cada versão não importa.
- É um sorteio por pedido, e não um rodízio.
- A mesma pessoa pode cair em versões diferentes.

## canario-no-istio
- Um pouco de tráfego de verdade testa a versão nova.
- Entre um passo e outro, olham-se os números.
- Voltar é mudar um peso, em segundos.
- Escreva antes o que faz você desistir.

## azul-e-verde-no-istio
- As duas versões ficam prontas, com todas as cópias.
- Só uma recebe o público.
- A equipe testa a outra no mesmo endereço.
- Virar e voltar levam segundos.

## teste-a-b-no-istio
- Canário pergunta se funciona; A/B pergunta se é melhor.
- A mesma pessoa precisa ver sempre a mesma versão.
- O grupo é marcado por cabeçalho ou cookie.
- O cabeçalho precisa viajar até o serviço certo.

## espelhar-o-trafego
- O cliente recebe a resposta da versão antiga.
- Uma cópia vai para a nova, e a resposta é jogada fora.
- Mostra erros e lentidão com pedidos reais.
- Cuidado com o que grava, cobra ou manda e-mail.

## canario-com-argo-rollouts-e-istio
- O Rollout substitui o Deployment.
- Ele muda os pesos do VirtualService a cada passo.
- Uma consulta ao Prometheus decide se continua.
- Se a consulta reprova, tudo volta sozinho.

## canario-com-flagger
- O Deployment continua sendo um Deployment.
- Um objeto Canary descreve os passos e os limites.
- Ele cria os Services, o VirtualService e a cópia estável.
- Taxa de sucesso e tempo de resposta já vêm prontos.

## algoritmos-de-balanceamento-no-istio
- O padrão escolhe a menos ocupada entre duas sorteadas.
- Rodízio é justo no número, e não no peso do trabalho.
- Aleatório é bom com muitas cópias iguais.
- A decisão é por pedido, e não por ligação.

## sessao-presa-no-istio
- A escolha sai de uma conta sobre um dado do pedido.
- O dado pode ser um cookie, um cabeçalho ou o endereço.
- Serve para aproveitar memória, e não para guardar dados.
- Quando as cópias mudam, parte das pessoas muda junto.

## preferir-a-mesma-regiao-no-istio
- O proxy sabe em que região e zona cada cópia está.
- Com cópias saudáveis por perto, usa só elas.
- Se elas falham, passa para as próximas.
- É preciso dizer como reconhecer uma cópia doente.

## balanceamento-por-zona-no-istio
- Preferir a zona pode afogar uma zona pequena.
- Este modo calcula quanto cabe em cada uma.
- O que passa disso transborda para as vizinhas.
- Só funciona com sidecar e pede um ajuste no proxy.

## aquecer-copias-novas-no-istio
- Um programa novo é lento nos primeiros instantes.
- O warmup aumenta a parte dele aos poucos.
- Ajuda quando poucas cópias entram de cada vez.
- Não ajuda quando todas são novas.

## statefulset-no-istio
- Nessas aplicações, as cópias não são iguais.
- Cada uma é chamada pelo próprio nome.
- O mesh cifra e autoriza, e não balanceia.
- Protocolos de banco são tratados como TCP.

## prazo-no-istio
- Sem regra, o Istio espera a resposta para sempre.
- Com prazo, quem chama recebe 504 e segue a vida.
- Quem estoura o prazo é o proxy de quem chama.
- O serviço chamado pode continuar trabalhando depois do 504.

## novas-tentativas-no-istio
- O Istio já repete até duas vezes quando nem chegou a conectar.
- Erro 500 do programa não é repetido, a não ser que você peça.
- Cada tentativa pode ter um prazo próprio.
- Só repita o que pode ser feito duas vezes sem estrago.

## tempestade-de-tentativas
- Tentativas multiplicam a cada serviço da corrente.
- Quem já está lento recebe ainda mais trabalho.
- Repita em um andar só, o mais perto do problema.
- Um orçamento limita as repetições a uma fatia do tráfego.

## circuit-breaker-no-istio
- O limite é de chamadas ao mesmo tempo, e não por segundo.
- Passou do limite, a resposta é 503 imediato.
- Cada proxy conta sozinho; não há contagem geral.
- No Istio ele se junta à retirada de cópias doentes.

## outlier-detection
- O proxy observa as respostas e tira do rodízio quem falha seguido.
- A cópia volta sozinha depois de um tempo de castigo.
- Cada proxy decide pelo que ele mesmo viu.
- Um limite impede que todas saiam ao mesmo tempo.

## limite-de-conexoes-e-filas-no-istio
- Em HTTP/1.1, cada chamada em andamento ocupa uma conexão.
- Em HTTP/2, muitas chamadas dividem a mesma conexão.
- A fila de espera deve ser curta.
- Chamadas ao mesmo tempo é chamadas por segundo vezes a demora.

## regra-padrao-para-o-mesh
- As repetições padrão ficam no MeshConfig.
- Um DestinationRule no istio-system vale para o mesh todo.
- A regra mais próxima vence, e as duas não se somam.
- Prazo não tem padrão geral: escreva nas rotas.

## limite-de-pedidos-local-no-istio
- O limite é por tempo: tantos pedidos por minuto.
- Cada cópia conta sozinha, sem falar com ninguém.
- Quem passa do limite recebe 429, e o programa nem fica sabendo.
- No Istio ele é feito com um EnvoyFilter.

## limite-de-pedidos-global-no-istio
- Um serviço de contagem é consultado a cada pedido.
- A contagem fica em um Redis, comum a todas as cópias.
- Dá para contar por cliente, caminho ou cabeçalho.
- Se o contador cair, você escolhe: deixar passar ou barrar.

## injetar-atraso-no-istio
- O atraso é posto pelo proxy; o programa não muda.
- Dá para atrasar só uma parte ou só quem tem um cabeçalho.
- O atraso injetado não conta para o prazo da mesma rota.
- Lentidão derruba mais sistemas do que erro.

## injetar-erro-no-istio
- A chamada nem chega ao serviço.
- Escolha o código e a porcentagem.
- O erro injetado pelo proxy não dispara as repetições da mesma rota.
- A marca FI, no log, mostra que o erro foi de propósito.

## dia-de-falhas-ensaiadas-no-istio
- Escreva o que você espera antes de estragar.
- Comece com o menor estrago possível.
- Meça o que o usuário sente, e não o que o pod sente.
- Termine com uma lista de consertos e donos.

## resiliencia-no-app-ou-no-mesh
- Prazo, repetição e limite cabem bem no mesh.
- O plano B é sempre do programa.
- Só o programa sabe se uma ação pode ser repetida.
- Repetição em dois lugares se multiplica.

## mtls-automatico-no-istio
- Se o destino tem proxy, a conversa vai cifrada e com documento.
- Se o destino não tem, ela vai aberta, para não quebrar nada.
- A escolha é feita cópia por cópia, sem regra nenhuma.
- Ligado de fábrica não quer dizer obrigatório: quem está fora ainda entra.

## peerauthentication
- PERMISSIVE aceita conversa cifrada e conversa aberta.
- STRICT só aceita quem mostra o documento do mesh.
- Vale para quem recebe, e não para quem chama.
- A regra mais perto do serviço ganha da mais geral.

## ligar-o-mtls-estrito-sem-derrubar
- A métrica istio_requests_total diz se cada chamada veio com mTLS.
- Conte as chamadas abertas durante uma semana, e não durante um minuto.
- Ligue o estrito em um namespace de cada vez.
- Tenha a volta pronta: uma regra PERMISSIVE com o mesmo nome.

## autoridade-certificadora-do-istio
- Na instalação, o istiod cria uma raiz própria, válida por dez anos.
- A chave dela mora no Secret istio-ca-secret, no istio-system.
- A parte pública é copiada para todos os namespaces.
- Quem lê aquele Secret pode se passar por qualquer serviço.

## usar-a-sua-propria-autoridade-no-istio
- O istiod procura um Secret chamado cacerts no istio-system.
- São quatro arquivos, com nomes fixos.
- A raiz nunca entra no cluster, só a parte pública dela.
- Vários clusters com a mesma raiz confiam uns nos outros.

## rotacao-de-certificados-no-istio
- O documento de cada pod vale 24 horas e troca na metade do tempo.
- A troca não derruba conexão nem reinicia o pod.
- A filial que você criou vence na data que você escolheu.
- Trocar a raiz pede um período com as duas valendo.

## trust-domain
- É a primeira parte da identidade: spiffe://domínio/...
- O nome de fábrica é cluster.local.
- Nas regras, cluster.local quer dizer "o domínio deste mesh".
- Mudar depois exige aceitar o nome velho por um tempo.

## spire-com-istio
- O SPIRE é o projeto que implementa o padrão SPIFFE por inteiro.
- Ele confere a máquina e o programa antes de dar a identidade.
- O Envoy recebe o documento por um soquete, no lugar do istiod.
- Vale quando há serviços também fora do Kubernetes.

## authorizationpolicy
- Uma regra responde a três perguntas: de quem, para onde, em que condição.
- O nome de quem chama vem do certificado, e não de senha.
- Sem regra nenhuma, todo mundo pode tudo.
- A primeira regra ALLOW de um serviço fecha a porta para o resto.

## negar-tudo-e-liberar-o-necessario
- A regra com spec vazio nega tudo naquele lugar.
- Cada serviço ganha uma regra própria com quem precisa dele.
- O que você esquecer aparece como erro, e não como invasão.
- Desenhe quem fala com quem antes de fechar.

## permitir-negar-auditar-e-delegar
- CUSTOM pergunta a um serviço de fora.
- DENY barra, mesmo que outra regra permita.
- ALLOW libera, e só é lida depois das outras duas.
- AUDIT só marca, e não muda a resposta.

## regras-por-metodo-caminho-e-cabecalho
- Método e caminho ficam em to; cabeçalho fica em when.
- O asterisco só vale no começo ou no fim do valor.
- Para um pedaço no meio do caminho existe um curinga próprio, entre chaves.
- Cabeçalho pode ser escrito por qualquer um: não é identidade.

## regras-para-tcp-no-istio
- Em TCP só valem identidade, namespace, endereço de rede e porta.
- Quem é barrado tem a conexão cortada, sem código 403.
- Um campo de HTTP em porta TCP faz a regra ALLOW não valer.
- A porta da regra é a do pod, e não a do Service.

## testar-regra-em-modo-de-ensaio
- Uma anotação liga o ensaio: istio.io/dry-run.
- O proxy escreve no registro o que teria feito.
- Os clientes não percebem nada.
- O recurso está em fase alfa em dezembro de 2026.

## requestauthentication
- O token diz quem é a pessoa; o certificado diz quem é o serviço.
- Token ruim recebe 401 já no proxy.
- Pedido sem token nenhum passa: faltou uma segunda regra.
- As chaves públicas vêm de um endereço, e o istiod as renova.

## regras-a-partir-do-jwt-no-istio
- Cada campo do token vira uma condição: request.auth.claims[...].
- requestPrincipals junta o emissor e a pessoa.
- Uma regra pode pedir o serviço certo e a pessoa certa.
- Regra de negócio com conta e consulta não cabe aqui.

## oauth2-proxy-com-istio
- O proxy pergunta ao OAuth2 Proxy se há uma sessão aberta.
- Sem sessão, a pessoa é mandada para a tela de login.
- Com sessão, o pedido segue, e o programa recebe quem é.
- O programa protegido não muda uma linha.

## opa-com-istio
- O OPA é um motor de decisões: entra um pedido, sai sim ou não.
- As regras são escritas em Rego, com teste automático.
- O Envoy pergunta por gRPC antes de entregar cada pedido.
- Cada pergunta soma tempo; deixe o OPA por perto.

## pod-security-e-o-cni-do-istio
- O sidecar precisa mexer na rede do pod antes de o programa subir.
- Do jeito antigo, um contêiner do próprio pod faz isso com NET_ADMIN.
- Os níveis baseline e restricted do Kubernetes proíbem esse poder.
- Com o agente CNI, quem mexe na rede é a máquina, e o pod nasce sem poder.

## imagens-distroless-do-istio
- Distroless é a imagem só com o programa, sem shell.
- Quem invadir o contêiner não encontra ferramenta para usar.
- Para investigar, use kubectl debug, que traz as ferramentas por fora.
- As imagens oficiais são assinadas, e dá para conferir.

## proteger-o-plano-de-controle-do-istio
- O istiod assina identidades e escreve as rotas de todos.
- Cada porta dele tem um público, e uma delas é sem cifra.
- Quem edita o istio-system edita o mesh.
- Uma NetworkPolicy fecha o que os proxies não usam.

## fips-no-istio
- FIPS é a norma dos Estados Unidos para módulos de criptografia.
- COMPLIANCE_POLICY limita versões e cifras em todo o mesh.
- Restringir as cifras não é o mesmo que ter um módulo certificado.
- O valor pqc liga a troca de chaves resistente a computador quântico.

## zero-trust-com-istio
- Rede interna não é prova de nada.
- Cada chamada responde: que serviço, que pessoa, para fazer o quê.
- O Istio cobre identidade, cifra, permissão e registro.
- Ele não cobre o programa, a imagem, nem as pessoas.

## checklist-de-seguranca-do-istio
- Cada item é um comando, e não uma opinião.
- Primeiro identidade, depois permissão, depois o plano de controle.
- Um item vermelho com data e dono vale mais que uma lista verde sem prova.
- Rode de novo a cada mudança grande.

## metricas-prontas-do-istio
- Uma conta de pedidos, uma de duração e duas de tamanho para HTTP.
- Quatro contas para TCP.
- Os dois lados contam o mesmo pedido: escolha um deles.
- A versão, a conta e a resposta vêm como rótulos.

## sinais-de-ouro-no-mesh
- Tráfego, erros, demora e aperto.
- As três primeiras saem prontas do Istio, para todos os serviços.
- A demora se mede em p95 ou p99, e não em média.
- O aperto precisa de outra fonte: CPU, memória e filas.

## prometheus-com-istio
- A injeção já escreve no pod onde o Prometheus deve coletar.
- A porta 15020 entrega as métricas do proxy e do programa juntas.
- O addon do pacote serve para estudo, sem disco e sem senha.
- Em produção, some antes e guarde só a soma.

## paineis-do-grafana-para-o-istio
- O projeto publica painéis prontos, um para cada pergunta.
- Mesh é a visão geral; Service e Workload são a lupa.
- Cada versão do Istio tem a sua revisão do painel.
- Copie as consultas: elas são o melhor curso de PromQL do Istio.

## rotulos-das-metricas-do-istio
- Cada rótulo é uma coluna: mais colunas, mais linhas.
- tagOverrides com value cria ou troca; com REMOVE tira.
- O valor é uma expressão em CEL, como request.method.
- Nunca use um campo com muitos valores: nome de pessoa, número de pedido.

## metricas-do-envoy
- As métricas do Istio falam de pedidos; as do Envoy falam do proxy por dentro.
- De fábrica, quase todas as do Envoy ficam desligadas.
- proxyStatsMatcher liga por prefixo, sufixo ou expressão.
- Ligue no serviço investigado, e não no mesh inteiro.

## metricas-do-istiod-e-do-ztunnel
- pilot_proxy_convergence_time diz quanto uma regra demora a chegar.
- pilot_total_xds_rejects acima de zero é configuração recusada.
- O ztunnel conta conexões e bytes de cada máquina.
- Vigie estes antes dos seus: eles afetam todos os serviços.

## cardinalidade-no-istio
- Uma série é uma combinação única de rótulos.
- Histograma multiplica por vinte ou mais, uma para cada gaveta.
- O número de pods multiplica tudo.
- Meça antes de cortar: duas ou três métricas costumam ser quase tudo.

## slo-por-servico-no-istio
- O SLO é uma meta: 99,9% dos pedidos bons em 30 dias.
- O que sobra é a cota de erro, que pode ser gasta.
- As métricas do Istio dão a medida pronta para todos.
- O alerta olha a velocidade do gasto, e não cada erro.

## tracing-no-mesh
- Métrica fala de todos os pedidos; rastro fala de um.
- Um rastro é uma árvore de trechos, e cada trecho tem começo e fim.
- Cada passagem por um proxy vira dois trechos: um de quem chama, outro de quem atende.
- O programa precisa ajudar com uma coisa: repassar os cabeçalhos.

## repassar-os-cabecalhos-de-rastro
- O proxy não sabe que pedido de saída nasceu de qual pedido de entrada.
- O programa sabe: ele copia os cabeçalhos de um para o outro.
- No padrão atual o cabeçalho se chama traceparent.
- As bibliotecas do OpenTelemetry fazem a cópia sozinhas.

## opentelemetry-com-istio
- Um provedor no meshConfig diz para onde mandar.
- Um Telemetry diz quem manda e quanto.
- O coletor no meio desacopla o mesh da ferramenta de rastros.
- A porta é a 4317, com gRPC, ou a 4318, com HTTP.

## jaeger-zipkin-e-tempo-com-istio
- Os três fazem o mesmo trabalho: guardar, procurar e desenhar.
- Os três aceitam o formato do OpenTelemetry.
- O que muda é onde guardam e como se procura.
- Com o coletor no meio, trocar de um para outro é uma linha.

## amostragem-de-rastros-no-istio
- O padrão do Istio é 1%.
- A decisão é tomada no primeiro proxy e viaja com o pedido.
- Quem decide no começo não sabe se vai dar erro.
- Decidir no fim é trabalho do coletor.

## logs-de-acesso-do-envoy
- O log de acesso vem desligado; um Telemetry liga.
- A linha tem o pedido, a resposta, o motivo e os tempos.
- Existe uma linha de cada lado: quem chama e quem atende.
- O pedaço mais valioso é o que vem logo depois do código.

## logs-de-acesso-so-onde-precisa
- O filtro é uma expressão: só grava se for verdadeira.
- Dá para filtrar por código, tempo e cabeçalho.
- Cada namespace pode ter a sua regra.
- Mil pedidos por segundo são uns 40 GB de log por dia.

## campos-do-log-de-acesso-do-istio
- Em JSON, a ferramenta de log acha o campo pelo nome.
- Os campos vêm de comandos como %RESPONSE_CODE%.
- Qualquer cabeçalho pode virar campo.
- Ponha o número do rastro: ele liga o log à árvore.

## logs-do-istio-por-opentelemetry
- O provedor se chama envoyOtelAls.
- O mesmo coletor dos rastros recebe os logs.
- Cada linha já leva o número do rastro.
- Se o coletor cair, as linhas daquele tempo se perdem.

## response-flags
- Um traço quer dizer que ESTE proxy não interferiu; confira o do outro lado.
- U é de upstream, o destino; D é de downstream, quem chamou.
- O mesmo 503 pode ter cinco causas, e a flag diz qual.
- A flag também está nas métricas.

## kiali-mapa-do-trafego
- O mapa mostra o que se moveu no período escolhido, e não o que existe.
- Há quatro desenhos: app, versão, workload e serviço.
- Seta cinza, sem tráfego; vermelha, erro acima do limite.
- Os números vêm do Prometheus: sem ele, não há mapa.

## kiali-conferir-configuracoes
- O Kubernetes aceita regras que não fazem sentido juntas.
- O Kiali lê todas e aponta as contradições, com um código KIA.
- Ele vê o tráfego e a regra na mesma tela.
- Em produção, deixe-o só para leitura.

## telemetry-api
- Três partes: accessLogging, tracing e metrics.
- O provedor é o endereço; o Telemetry é a vontade.
- Vale a regra mais próxima, e ela substitui a de cima parte por parte.
- Só pode haver um sem selector em cada namespace.

## alertas-para-o-istio
- Acorde alguém só quando o usuário está sentindo.
- O resto vira tarefa para o horário comercial.
- Três alertas para os serviços, três para o próprio mesh.
- Alerta sem teste costuma ser descoberto mudo no incidente.

## por-que-ter-varios-clusters
- Vários clusters limitam o estrago de um erro.
- Também servem para ficar perto do cliente e obedecer a leis de cada país.
- Cada cluster a mais é outra atualização, outra conta e outro alarme.
- O mesh faz um serviço de lá parecer um serviço daqui.

## modelos-de-multicluster-no-istio
- Multi-primary: um istiod em cada cluster, todos lendo todos.
- Primary-remote: um istiod cuida dos outros clusters.
- Plano externo: o istiod mora fora de onde o app roda.
- No modo ambient, só o multi-primary é aceito hoje.

## mesma-rede-e-redes-diferentes
- Mesma rede: o pod daqui fala direto com o IP do pod de lá.
- Redes diferentes: o tráfego passa por um gateway leste-oeste.
- As faixas de IP não podem se repetir na mesma rede.
- A etiqueta de rede é você quem escreve: o Istio não descobre sozinho.

## confianca-entre-clusters
- Cada Istio nasce com uma raiz própria, e um não acredita no outro.
- A solução é uma raiz comum e um certificado intermediário por cluster.
- A chave da raiz fica fora dos clusters.
- Faça isso antes de instalar: trocar depois dá trabalho.

## instalar-o-istio-em-dois-clusters
- A ordem importa: rede, raiz comum, instalação, segredos.
- Cada cluster ganha um nome, e os dois dividem o mesmo ID de mesh.
- O segredo remoto deixa um istiod ler a API do outro cluster.
- O teste final é ver respostas dos dois lados.

## multicluster-no-modo-ambient
- Está em fase beta e só aceita o desenho multi-primary.
- Cada cluster ganha um gateway leste-oeste de classe própria.
- Um serviço só atravessa se tiver a etiqueta istio.io/global.
- A conexão entre clusters vai cifrada duas vezes.

## falha-de-regiao-no-istio
- O Istio já prefere a mesma região quando sabe onde cada pod está.
- Sem outlier detection, ele não percebe a falha e não troca.
- Dá para dizer para qual região ir primeiro.
- O destino precisa aguentar o tráfego em dobro.

## observar-varios-clusters-com-istio
- As métricas do Istio já trazem o cluster de origem e o de destino.
- Um Prometheus em cada cluster, e outro que junta os dois.
- O alerta mais útil é o de tráfego atravessando sem motivo.
- Rastros precisam ir todos para o mesmo lugar.

## diagnosticar-multicluster-no-istio
- Comece pela lista de endereços que o proxy tem.
- Um endereço só: o istiod não vê o outro cluster ou o serviço.
- Dois endereços com erro: rede ou certificado.
- Teste sempre dos dois lados: um pode estar bom, e o outro, não.

## maquinas-virtuais-no-mesh
- O mesmo proxy do sidecar roda como serviço do Linux.
- A máquina ganha uma identidade, presa a uma ServiceAccount.
- Ela precisa alcançar o istiod, quase sempre por um gateway.
- Muitas vezes, um registro sem proxy já basta.

## workloadentry-e-workloadgroup
- WorkloadEntry é a ficha de um servidor fora do Kubernetes.
- Um Service comum passa a escolher pods e fichas pelo rótulo.
- WorkloadGroup é o molde de muitas fichas.
- Serve para levar um sistema antigo ao cluster aos poucos.

## varios-meshes-que-conversam
- Um mesh só divide tudo; meshes separados dividem o que foi combinado.
- A conversa passa por um gateway, com contrato escrito.
- Cada lado mantém a sua raiz de certificados e os seus nomes.
- Serve para empresas, times ou níveis de segurança diferentes.

## ipv6-e-dual-stack-no-istio
- Dual-stack é ter um endereço IPv4 e um IPv6 ao mesmo tempo.
- O cluster precisa nascer assim: não se liga depois com uma opção do Istio.
- No Istio, são duas opções, uma no istiod e outra nos proxies.
- O programa também precisa escutar nos dois.

## estender-o-istio
- Antes de estender, procure se já existe API pronta.
- Lua serve para poucas linhas; Wasm, para um programa de verdade.
- EnvoyFilter mexe na configuração crua e fica por último.
- As duas primeiras usam o mesmo recurso: TrafficExtension.

## lua-no-proxy-do-istio
- O código vai dentro do próprio YAML, sem compilar nada.
- Uma função roda na ida do pedido, outra na volta da resposta.
- Se o código falhar, o pedido segue: não use para barrar.
- Passou de umas vinte linhas, é hora de outro caminho.

## webassembly-no-proxy
- O módulo é um arquivo `.wasm`, compilado da linguagem que você escolher.
- Roda em uma caixa fechada: se quebrar, o proxy continua vivo.
- O agente do Istio baixa o arquivo, de um registro de imagens ou por HTTP.
- Quando o módulo falha, o pedido é barrado, a menos que você peça o contrário.

## envoyfilter
- Ele altera a configuração que o istiod gerou, sem conferir o sentido.
- Um nome errado não dá erro: a regra só não faz nada.
- Não vale em waypoint, então não acompanha o modo ambient.
- Deixe escrito por que existe e quando pode sair.

## mesh-para-modelos-de-ia
- Um pedido a um modelo dura segundos ou minutos, e o tamanho varia muito.
- Prazo curto e tentativa automática viram problema.
- Identidade, cifra, rota por cabeçalho e regra de acesso valem como sempre.
- Contar tokens não é com o Istio: é com um gateway de IA.

## agentgateway
- É um proxy escrito em Rust, feito para IA desde o começo.
- Entende MCP, a língua das ferramentas, e as APIs dos modelos.
- No Istio 1.32, serve de gateway e de waypoint, em fase experimental.
- Só obedece à Gateway API: as regras clássicas do Istio não valem nele.

## inferencia-com-a-gateway-api
- InferencePool é um grupo de cópias do mesmo modelo.
- Um escolhedor olha a fila e a memória de cada cópia.
- O gateway pergunta a ele antes de cada pedido.
- No Istio, precisa ser ligado na instalação.

## controlar-o-acesso-aos-modelos-no-mesh
- Um agente é um programa: dê a ele uma ServiceAccount só dele.
- A regra do mesh vale mesmo que o texto do agente seja enganado.
- O MCP atual repete o nome da ferramenta em um cabeçalho.
- Sem saída liberada, o agente não fala com o provedor que quiser.

## observar-agentes-e-mcp-no-mesh
- O mesh já conta pedidos, erros e tempo de cada agente.
- Um rótulo a mais mostra o nome da ferramenta.
- O agentgateway conta tokens e sabe o nome de cada ferramenta.
- Um erro de ferramenta pode vir com o código 200.

## istioctl-na-pratica
- Uma ferramenta só para instalar, conferir e investigar.
- A versão dela deve andar junto com a do istiod.
- Todo alvo se escreve tipo/nome.namespace.
- Quase tudo aceita -o json, para filtrar com jq.

## proxy-status
- Uma linha para cada proxy ligado ao istiod.
- Não está na lista? Ele não recebe nada.
- SYNCED: confirmou. NOT SENT: não havia o que mandar. STALE: não confirmou.
- Com o nome de um pod, mostra a diferença entre o mandado e o recebido.

## proxy-config
- Pergunte ao proxy de quem CHAMA, e não ao de quem responde.
- Quatro peças na ordem: listener, route, cluster, endpoint.
- Se uma peça falta ou está errada, você achou o ponto.
- secret e log completam o conjunto.

## istioctl-describe-e-bug-report
- describe junta as regras que valem para um pod ou serviço.
- Ele também avisa quando algo no pod atrapalha o Istio.
- bug-report recolhe registros e configurações em um arquivo.
- Olhe o pacote antes de mandar para fora da empresa.

## logs-do-proxy-do-istio
- O contêiner se chama istio-proxy.
- Nele escrevem dois programas: o pilot-agent e o Envoy.
- O nível de detalhe muda ao vivo, assunto por assunto.
- Volte ao normal depois: debug é muito texto.

## interface-de-administracao-do-envoy
- Atende na porta 15000, só dentro do próprio pod.
- Mostra configuração, contadores, cópias e memória.
- O istioctl é um jeito arrumado de ler esta página.
- Tem botões que mexem: não a exponha.

## erro-503-no-istio
- Leia o texto da resposta: ele já separa os casos.
- Depois leia as flags no log de quem chamou.
- Sem cópia, sem porta, sem subset, sem mTLS: cada um tem um conserto.
- O 503 que vem do programa não é assunto do Istio.

## erro-404-no-gateway-do-istio
- 404 do gateway tem corpo vazio e server istio-envoy.
- A causa quase sempre é o domínio, que não bate.
- O estado do HTTPRoute diz se o gateway o aceitou.
- 404 do programa traz a página dele.

## regra-do-istio-que-nao-funciona
- Aceita pelo Kubernetes não quer dizer entendida pelo Istio.
- O nome do destino errado é a causa número um.
- Quem aplica a regra é o proxy de quem chama.
- Em cinco comandos você acha o ponto em que ela se perdeu.

## sidecar-que-nao-apareceu
- A injeção só acontece quando o pod nasce.
- Uma etiqueta no namespace ou no pod decide.
- check-inject diz sim ou não, com o motivo.
- hostNetwork, kube-system e a etiqueta "false" ficam de fora.

## pod-que-nao-fica-pronto-no-istio
- Primeiro descubra qual dos dois não está pronto.
- O proxy espera a configuração do istiod para dizer que está pronto.
- Programa que escuta só em 127.0.0.1 confunde a sonda.
- Programa que chama a rede ao nascer pode chegar antes do proxy.

## jobs-que-nunca-terminam-no-istio
- Um Job só termina quando todos os contêineres comuns terminam.
- O proxy não sabe que o trabalho acabou.
- Com sidecar nativo, o Kubernetes encerra o proxy sozinho.
- Em clusters antigos, o programa avisa o proxy no fim.

## falha-de-mtls-no-istio
- Há dois lados: o que quem chama envia e o que quem recebe aceita.
- PeerAuthentication manda em quem recebe; DestinationRule, em quem chama.
- Os sintomas são conexão cortada e 503, nunca um 403.
- Raízes diferentes dão erro de certificado.

## rbac-access-denied-no-istio
- O texto é sempre o mesmo; o motivo está no proxy de quem recebeu.
- Ou um DENY bateu, ou nenhum ALLOW bateu.
- matched_policy com nome: foi aquela regra. none: faltou liberação.
- O nome de quem chama no log quase sempre explica.

## falhas-de-dns-no-istio
- Sem endereço, o programa nem abre conexão: o proxy não vê nada.
- Uma ServiceEntry não cria nome no DNS do cluster.
- Com a captura ligada, o proxy responde pelos nomes do mesh.
- No modo ambient, a captura já vem ligada.

## lentidao-depois-do-mesh
- Um proxy saudável soma poucos milissegundos.
- Se somou centenas, há outra causa: CPU, repetição ou conexão nova.
- O log de acesso separa o tempo do proxy e o do serviço.
- Compare com e sem, no mesmo cluster, no mesmo minuto.

## quanto-o-mesh-acrescenta-de-tempo
- Cada proxy no caminho soma uma fração de milissegundo.
- Ambient só com cifra é o que menos soma.
- Sidecar e waypoint custam mais porque leem o HTTP.
- O custo se multiplica pelo número de chamadas em fila.

## cpu-e-memoria-do-sidecar
- Cada pod ganha um Envoy com a própria memória.
- A memória cresce com o tamanho do cluster, e não com o tráfego.
- A CPU cresce com os pedidos por segundo.
- O reservado costuma custar mais que o usado.

## cpu-e-memoria-do-ambient
- O ztunnel gasta pouca memória e atende a máquina inteira.
- Pod novo não acrescenta proxy.
- O waypoint é um Envoy, com preço de Envoy.
- A economia aparece quando há muitos pods e pouca camada 7.

## teste-de-carga-com-fortio
- O Fortio manda pedidos em ritmo constante e mede cada um.
- Meça de dentro do cluster, para não medir a sua internet.
- Olhe p50, p90 e p99, e desconfie da média.
- Só teste o que é seu, e avise antes.

## recursos-e-replicas-do-istiod
- A memória dele cresce com serviços, pods e proxies ligados.
- A CPU sobe nas mudanças, e não no tráfego.
- Mais cópias dividem os proxies entre si.
- O sinal de aperto é o tempo até a regra chegar.

## recursos-do-proxy-do-istio
- O padrão pede 100m de CPU e 128 MB por sidecar.
- Dá para mudar no mesh inteiro ou em um só pod.
- O pedido define quantas máquinas você paga.
- O limite de CPU, apertado, vira lentidão no app.

## diminuir-a-configuracao-enviada
- Sem ajuste, todo proxy conhece todos os serviços.
- O recurso Sidecar diz com quem cada namespace fala.
- O exportTo esconde um serviço de quem não o usa.
- O discoverySelectors tira namespaces inteiros da conta.

## conexoes-http-2-e-keep-alive-no-istio
- Abrir uma conexão nova custa várias idas e voltas.
- O proxy reaproveita as conexões abertas.
- HTTP/2 leva muitos pedidos ao mesmo tempo em uma só.
- Conexão parada demais é cortada por alguém no caminho.

## economizar-trafego-entre-zonas
- Muitas nuvens cobram por dado que cruza de zona.
- Com três zonas e sorteio, dois terços das chamadas cruzam.
- O mesh pode preferir a cópia da mesma zona.
- Sem cópias em todas as zonas, a economia vira sobrecarga.

## mesh-em-clusters-grandes
- O trabalho do istiod cresce com serviços vezes proxies.
- O primeiro remédio é mandar menos, e não mais máquina.
- Mudanças demais por minuto cansam mais que tamanho.
- Há um ponto em que dois clusters são melhores que um.

## alta-disponibilidade-do-istiod
- Os proxies seguem com a última configuração que receberam.
- Sem istiod não entra regra nova nem pod novo.
- Depois de algumas horas, os certificados começam a vencer.
- Duas cópias, em máquinas diferentes, resolvem quase tudo.

## revisoes-e-tags-do-istio
- Revisão é um istiod com nome próprio, como 1-32-2.
- O namespace escolhe a revisão pela etiqueta istio.io/rev.
- Tag é um apelido que aponta para uma revisão, e pode mudar.
- istio-injection e istio.io/rev não se misturam no mesmo namespace.

## atualizar-o-istio-com-canario
- É o jeito que a documentação recomenda.
- A versão nova sobe sem ninguém usar.
- Migre um namespace pequeno, observe, e siga com os outros.
- Para voltar, aponte a tag para a antiga e reinicie.

## atualizar-o-istio-no-lugar
- Um comando troca o istiod; os proxies continuam na versão antiga.
- Cada pod só troca de proxy quando renasce.
- Use as mesmas opções da instalação, ou elas voltam ao padrão.
- Suba uma versão menor de cada vez.

## versoes-e-suporte-do-istio
- Sai uma versão menor por trimestre.
- O suporte termina seis semanas depois da segunda versão seguinte.
- Fora do suporte, falhas conhecidas ficam sem correção.
- Atualizar duas vezes por ano é o mínimo para não sair da janela.

## backup-das-configuracoes-do-istio
- O Istio não tem banco de dados: a configuração mora no Kubernetes.
- São as suas regras, as rotas da Gateway API, a instalação e a autoridade.
- istioctl uninstall --purge apaga as regras junto com o programa.
- Uma cópia que nunca foi restaurada é uma esperança.

## istio-com-argo-cd
- Uma pasta no Git, um programa que compara e aplica.
- O Istio se instala em duas partes, e a ordem importa.
- O istiod altera a própria instalação, e isso aparece como diferença.
- Diga ao Argo CD quais campos ignorar, e nada além deles.

## istio-com-terraform-e-helm
- São até quatro pacotes, e a ordem é base, istiod, cni e ztunnel.
- Trave a versão: sem ela, cada máquina instala uma coisa.
- O Terraform chama o Helm e lembra do que instalou.
- Rotas do dia a dia ficam fora do Terraform.

## quem-pode-mexer-nas-regras-do-istio
- São duas permissões diferentes: a do Kubernetes e a do Istio.
- Por padrão, um VirtualService vale para o mesh inteiro.
- Os times mexem em rotas; a plataforma, no que vale para todos.
- Uma regra de admissão barra o que o RBAC não enxerga.

## testar-configuracoes-do-istio-no-ci
- Validar pega campo errado; analisar, com -A, pega regra que aponta para o nada.
- As duas rodam sem cluster nenhum, em segundos.
- O código de saída é o que reprova o pull request.
- O teste mais honesto sobe um cluster pequeno e faz um pedido.

## adotar-o-istio-aos-poucos
- Comece por um problema, e não pela ferramenta.
- Um namespace por vez, começando por um que ninguém chora se cair.
- Cada passo entrega algo sozinho: dá para parar em qualquer um.
- Só avance com o gráfico igual ou melhor que o de antes.

## sair-do-istio
- Primeiro afrouxe a segurança, depois tire os proxies.
- Liste o que o mesh faz hoje: alguém terá que fazer no lugar.
- A Gateway API é o que você leva para outra ferramenta.
- O istiod sai por último, quando ninguém mais o usa.

## checklist-de-producao-do-istio
- Um script confere o que dá para conferir sozinho.
- Duas cópias do istiod e uma versão só nos proxies vêm primeiro.
- Limite de memória no proxy e registro de acesso evitam noites ruins.
- O resto é gente: quem atende, e quem já treinou a volta.

## glossario-do-istio
- Mesh é o conjunto dos seus serviços com os proxies.
- Istiod manda; os proxies cumprem.
- Upstream é quem recebe; downstream, quem chama.
- L4 é a ligação; L7 é o pedido.

## cheat-sheet-do-istioctl
- analyze antes de aplicar, e quando algo não funciona.
- proxy-status diz se todos receberam as regras.
- proxy-config mostra o que um proxy sabe.
- Um pod se escreve como nome.namespace ou deploy/nome.

## cheat-sheet-de-trafego-do-istio
- À esquerda, o jeito clássico; à direita, a Gateway API.
- DestinationRule serve aos dois.
- Nunca use os dois para o mesmo serviço.
- No ambient, é preciso um waypoint.

## cheat-sheet-de-seguranca-do-istio
- PeerAuthentication cuida da cifra; AuthorizationPolicy, da permissão.
- Uma regra ALLOW fecha a porta para o resto.
- DENY sempre ganha de ALLOW.
- Validar o JWT e exigir o JWT são duas regras.

## cheat-sheet-do-modo-ambient
- Uma etiqueta põe o namespace no mesh.
- Outra manda passar pelo waypoint.
- selector vale no ztunnel; targetRefs, no waypoint.
- Libere a porta 15008 nas políticas de rede.

## tabela-das-response-flags
- A sigla aparece logo depois do código no registro.
- U é de quem recebe; D, de quem chama.
- Um traço quer dizer que o erro veio do programa.
- A mesma sigla está nas métricas.

## erros-mais-comuns-do-istio
- Comece por istioctl analyze.
- Procure a mensagem exata nesta página.
- Confirme a causa antes de mudar a regra.
- Um erro por vez, com um teste para cada.

## loja-no-mesh
- Cinco serviços pequenos, um arquivo de programa.
- Você acrescenta uma defesa por vez e vê o efeito.
- Tudo roda em um cluster na sua máquina.
- Cada artigo parte do que o anterior deixou.

## loja-no-mesh-arquitetura
- Um namespace por equipe, um waypoint por namespace.
- A regra mora com quem é dono do serviço.
- O programa decide o que é essencial.
- O mapa de quem fala com quem vem antes das regras.

## loja-no-mesh-entrada
- Um gateway em um namespace próprio.
- HTTP só serve para mandar ao HTTPS.
- Só a vitrine aparece para fora.
- O pedido da rua também passa pelo waypoint.

## loja-no-mesh-canario
- Duas versões do frete, uma rota com pesos.
- O roteiro sobe em passos e mede entre eles.
- Os erros são contados pelo próprio waypoint.
- Reprovou uma vez, o peso volta a zero.

## loja-no-mesh-falhas
- O frete é opcional, e por isso tem prazo curto.
- O catálogo é só leitura, e por isso pode ser repetido.
- O pagamento nunca é repetido pelo mesh.
- Uma cópia doente é posta para descansar.

## loja-no-mesh-zero-trust
- Começa negando tudo.
- Cada linha do mapa vira uma permissão.
- O waypoint confere o pedido; o ztunnel tranca os fundos.
- Quem não está no mapa não entra.

## loja-no-mesh-desempenho
- Uma compra passa por quatro serviços, e cada salto conta.
- Mede-se com carga constante, e não com carga máxima.
- Olha-se o p99, e não só a média.
- Memória também é custo.

## loja-no-mesh-testes-e-entrega
- Primeiro, os arquivos são lidos sem cluster.
- Depois, um cluster nasce só para o teste.
- Testa-se o que deve passar e o que deve ser barrado.
- O que passou vai para o Git, e do Git para o cluster.
