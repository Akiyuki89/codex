## o-que-e-kubernetes
- O Kubernetes é um orquestrador: distribui containers entre máquinas e cuida deles.
- Cluster é o conjunto de máquinas. Node é cada uma delas. Pod é onde o container vive.
- Ele repõe o que cai, escala, distribui o tráfego e troca a versão aos poucos.
- Ele não constrói imagens, não conserta código e não faz backup do seu banco.

## estado-desejado
- Declarativo é dizer o resultado. Imperativo é dizer os passos.
- Um controller compara o desejado com o real e corrige a diferença, sem parar.
- spec é o que você pediu. status é o que existe agora.
- Por isso, apagar um pod não adianta: outro nasce no lugar.

## kubernetes-ou-compose-ou-ecs
- O Compose cuida de uma máquina. O Kubernetes cuida de várias.
- O ECS orquestra dentro da AWS, com menos peças e sem a API do Kubernetes.
- O EKS é Kubernetes de verdade, com o control plane cuidado pela AWS.
- Poucos serviços e time pequeno raramente pagam o custo de um cluster.

## ecossistema-cloud-native
- A CNCF é a fundação que abriga o Kubernetes e dezenas de projetos em volta dele.
- CRI é o encaixe do runtime, CNI o da rede e CSI o do armazenamento.
- A imagem segue o padrão OCI: a que você faz com Docker roda igual.
- Configuração fora da imagem, sem estado local e logs na saída padrão deixam a aplicação pronta.

## cluster-local-com-kind
- O kind cria um cluster em que cada máquina é um container Docker.
- kubectl é o controle remoto: serve para qualquer cluster, local ou na nuvem.
- Imagem feita na sua máquina precisa ser enviada com kind load.
- O kubectl deve estar no máximo uma versão antes ou depois do cluster.

## kubeconfig-e-contextos
- O kubeconfig guarda clusters, usuários e contextos.
- Um contexto junta cluster, usuário e namespace.
- Antes de apagar ou aplicar, rode kubectl config current-context.
- O arquivo pode ter credenciais. Nunca vai para o Git.

## primeiro-deploy-no-kubernetes
- O Deployment mantém as cópias. O Service dá um endereço a elas.
- As labels do Service precisam ser iguais às dos pods.
- kubectl port-forward abre um caminho temporário até o cluster.
- Apague um pod e veja outro nascer: é a autocorreção.

## control-plane
- O API server é a única porta de entrada. Tudo passa por ele.
- O etcd guarda o estado. Só o API server fala com ele.
- O scheduler escolhe o node. O controller manager roda os loops de correção.
- Se o control plane cai, o que já está no ar continua no ar. Só não muda.

## worker-nodes
- O kubelet é o agente do node: sobe os containers e avisa como estão.
- O container runtime, quase sempre o containerd, é quem roda de verdade.
- O kube-proxy, ou o plugin de rede, faz os Services funcionarem.
- Allocatable é o que sobra para os pods, depois do que o sistema reserva.

## etcd
- O etcd guarda todos os objetos do cluster. As suas tabelas e arquivos, não.
- Ele só grava com a maioria de acordo: isso é o quórum.
- 3 membros aguentam perder 1. 5 aguentam perder 2. Número par não ajuda.
- O snapshot contém todos os Secrets. Proteja como protege uma senha.

## o-caminho-de-um-pod
- A API confere quem é você, se pode e se o pedido respeita as regras. Só então grava.
- O Deployment cria o ReplicaSet, e o ReplicaSet cria os pods.
- O scheduler escolhe o node. O kubelet baixa a imagem, liga a rede e inicia.
- Pending é antes do kubelet. ContainerCreating já é dentro do node.

## objetos-do-kubernetes
- Todo objeto tem apiVersion, kind, metadata, spec e, quase sempre, status.
- Você escreve o spec. O cluster escreve o status.
- apiVersion diz o grupo e a maturidade: v1 é estável, v1beta1 ainda pode mudar.
- Annotations guardam informação extra. Labels servem para encontrar.

## labels-e-selectors
- Label é um par chave e valor colado no objeto. Selector é a busca por ele.
- Service, Deployment e NetworkPolicy encontram os pods só pelas labels.
- Label errada não dá erro: o Service existe, e ninguém atende.
- O selector do Deployment não pode ser mudado depois de criado.

## donos-e-finalizers
- Cada pod sabe quem é o dono. Apagou o dono, os filhos vão junto.
- Finalizer é uma pendência: o objeto só some quando ela for resolvida.
- Preso em Terminating quer dizer que alguém ainda não fez a limpeza.
- Arrancar o finalizer à força pode deixar disco e load balancer pagos e sem dono.

## manifests-yaml
- Todo manifest começa com apiVersion, kind, metadata e spec.
- Três traços separam vários objetos no mesmo arquivo.
- Valor de variável é sempre texto: porta e booleano precisam de aspas.
- 500m é meio processador. Mi é memória em base 1024.

## kubectl-apply
- kubectl diff antes, kubectl apply depois. Sempre nessa ordem.
- dry-run no servidor passa pelas regras do cluster, sem gravar nada.
- No server-side apply, cada campo tem dono, e o conflito aparece.
- Mudança feita à mão some no próximo apply ou no próximo GitOps.

## comandos-do-kubectl
- A forma é kubectl, verbo, tipo, nome e namespace.
- get lista, describe explica, logs conta e apply muda.
- get all não mostra tudo: ConfigMap, Secret e Ingress ficam de fora.
- Sem -n, vale o namespace do contexto. Com -A, todos.

## kubectl-para-investigar
- describe primeiro: os eventos no fim costumam ter a resposta.
- logs com --previous mostra o container que morreu, e não o novo.
- port-forward abre um túnel para testar sem publicar nada.
- auth can-i responde se você, ou uma conta, pode fazer algo.

## saidas-do-kubectl
- -o wide mostra mais colunas. -o yaml mostra o objeto inteiro.
- jsonpath tira um valor. custom-columns monta uma tabela.
- field-selector filtra no servidor. sort-by ordena.
- Em script, use saída estruturada, e nunca grep na tabela.

## pods
- O pod embrulha um ou mais containers que dividem rede e volumes.
- Quase sempre é um container por pod. O segundo é ajudante.
- Dentro do pod, os containers se falam por localhost.
- Pod é descartável: ninguém o conserta, troca-se por outro.

## ciclo-de-vida-do-pod
- As fases são Pending, Running, Succeeded, Failed e Unknown.
- CrashLoopBackOff não é fase: é o motivo de um container estar esperando.
- Running diz que o processo existe. Ready diz que ele atende.
- Quem reinicia o container é o kubelet, na mesma máquina e no mesmo pod.

## encerramento-do-pod
- Ao encerrar, o Kubernetes manda SIGTERM e espera 30 segundos por padrão. Depois, mata.
- A retirada do pod da lista do Service acontece em paralelo, e leva um instante.
- Um preStop com sleep de poucos segundos evita o erro 502 no deploy.
- A aplicação precisa tratar o SIGTERM: parar de aceitar, terminar e sair.

## init-containers
- Rodam em ordem, um por vez. A aplicação só começa quando todos terminarem.
- Se um falhar, o pod fica em Init e tenta de novo.
- Servem para preparar arquivo, baixar algo ou ajustar permissão.
- Migration em init container roda uma vez por réplica. Prefira um Job.

## sidecars
- Sidecar é um container ajudante: proxy, coletor de logs, renovador de credencial.
- O sidecar nativo é um init container com restartPolicy Always.
- Ele começa antes da aplicação e termina depois dela.
- Com o nativo, um Job termina mesmo com o ajudante rodando.

## pods-e-deployments
- O Deployment cria um ReplicaSet por versão, e o ReplicaSet mantém os pods.
- É a escolha para tudo que não guarda estado: APIs, sites e workers.
- Mudou o molde do pod, nasce um ReplicaSet novo, e a troca é gradual.
- Você nunca mexe no ReplicaSet: mexe no Deployment.

## rolling-update
- maxSurge é quantos pods a mais podem existir. maxUnavailable é quantos podem faltar.
- 1 e 0 é o par mais seguro: só sai um antigo quando um novo estiver pronto.
- Sem readinessProbe, o Kubernetes acha que tudo está pronto e troca às cegas.
- Travou? Ele para e avisa. Não volta sozinho.

## rollback-no-kubernetes
- kubectl rollout undo volta para o ReplicaSet anterior.
- Ele só desfaz o molde do pod: não volta banco, ConfigMap nem Secret.
- O Kubernetes não volta sozinho. Quem decide é você, ou uma ferramenta.
- Com GitOps, voltar é reverter o commit.

## statefulsets
- Cada réplica tem nome fixo, disco próprio e endereço próprio.
- Sobem em ordem, do 0 em diante, e descem ao contrário.
- Precisa de um Service sem IP, o headless, para dar nome a cada uma.
- Ele não faz replicação, backup nem failover do banco.

## daemonsets
- O DaemonSet põe um pod em cada node que se encaixe na regra.
- Entrou uma máquina, o pod aparece nela. Saiu, vai junto.
- Serve para agentes: logs, métricas, rede e armazenamento.
- Para rodar também nos nodes com taint, precisa da toleration.

## qual-workload-usar
- Roda sem parar e qualquer cópia serve: Deployment.
- Cada cópia precisa do próprio disco e nome: StatefulSet.
- Uma cópia por máquina: DaemonSet.
- Tem começo e fim: Job. Com hora marcada: CronJob.

## jobs-no-kubernetes
- O Job cria pods até que a quantidade pedida termine com sucesso.
- backoffLimit limita as tentativas. activeDeadlineSeconds limita o tempo.
- ttlSecondsAfterFinished apaga o Job depois de pronto.
- A tarefa pode rodar mais de uma vez: ela precisa ser idempotente.

## cronjobs-no-kubernetes
- O CronJob cria um Job a cada horário da agenda.
- Sem timeZone, vale o fuso do control plane, que costuma ser UTC.
- concurrencyPolicy Forbid não deixa um começar com o anterior rodando.
- Pode falhar ou duplicar um horário: a tarefa precisa aguentar.

## namespaces-do-kubernetes
- Namespace separa nomes, permissões e cotas dentro do mesmo cluster.
- Por padrão, um pod de um namespace alcança os pods dos outros.
- Nodes, volumes e classes não pertencem a namespace nenhum.
- Apagar o namespace apaga tudo o que está dentro.

## quotas-e-limites-por-namespace
- ResourceQuota limita a soma do namespace.
- LimitRange dá valores padrão e um máximo para cada container.
- Com cota de CPU ou memória, pod sem esses valores é recusado.
- Estourou a cota? O Deployment existe, mas os pods não nascem.

## configmaps
- ConfigMap guarda configuração que não é segredo, até 1 MB.
- Entra no container como variável de ambiente ou como arquivo.
- A mesma imagem roda em todo ambiente: só o ConfigMap muda.
- Precisa existir no mesmo namespace, ou o pod não começa.

## atualizar-configuracao
- Variável de ambiente é lida só quando o container começa.
- Arquivo montado muda sozinho em até um ou dois minutos, menos com subPath.
- O jeito mais seguro é um nome novo a cada mudança: força o rollout e permite voltar.
- O kustomize faz isso com o hash no nome. No Helm, use uma annotation.

## secrets-no-kubernetes
- Base64 é só um jeito de escrever. Qualquer um desfaz.
- Quem pode ler Secrets no namespace, ou criar pods nele, lê as suas senhas.
- Prefira montar como arquivo: variável aparece em log e em relatório de erro.
- Secret em YAML não vai para o Git, nem em base64.

## configuracao-de-aplicacoes-no-kubernetes
- command troca o ENTRYPOINT da imagem. args troca o CMD.
- A Downward API entrega ao container o nome, o IP e os limites do próprio pod.
- Valide a configuração ao iniciar e pare com uma mensagem clara.
- Uma imagem só para todos os ambientes: o que muda vem de fora.

## rede-do-kubernetes
- Cada pod tem o próprio IP e fala com qualquer outro, sem publicar porta.
- São três endereços: o do node, o do pod e o do Service.
- O IP do pod muda a cada recriação. O do Service, não.
- Quem faz os pacotes atravessarem as máquinas é o plugin CNI.

## services-no-kubernetes
- O Service dá nome e IP fixos a um grupo de pods, escolhidos por etiquetas.
- Só entram na lista os pods que estão prontos.
- port é a porta do Service. targetPort é a do container.
- A divisão é por conexão: com HTTP/2 e gRPC, um pod pode receber quase tudo.

## tipos-de-service
- ClusterIP é o padrão e só atende dentro do cluster.
- NodePort abre a mesma porta em todas as máquinas, de 30000 a 32767.
- LoadBalancer pede um balanceador à nuvem. Cada um tem custo.
- Headless não tem IP: o DNS devolve o endereço de cada pod.

## endpointslices
- O EndpointSlice é a lista de IPs que atendem por um Service.
- Só entra quem tem a etiqueta certa e passou na readiness.
- Lista vazia é a causa mais comum de Service que não responde.
- Dá para preferir pods da mesma zona e gastar menos com tráfego.

## dns-no-kubernetes
- No mesmo namespace, basta o nome: http://api.
- De outro namespace, nome e namespace: http://api.loja.
- Resolver o nome não prova que há alguém atendendo.
- Com ndots 5, um endereço externo gera várias consultas inúteis.

## cni-e-plugins-de-rede
- O cluster não tem rede de pods até você instalar um plugin CNI.
- Ele dá o IP a cada pod e leva os pacotes entre as máquinas.
- Nem todo plugin aplica NetworkPolicy. O Flannel, sozinho, não aplica.
- Na nuvem, comece pelo que o provedor recomenda.

## kube-proxy-e-ebpf
- O kube-proxy escreve as regras que levam o Service até o pod, em cada node.
- O padrão no Linux ainda é iptables. O sucessor é o nftables.
- O modo IPVS está em desuso e será removido: planeje a troca.
- Plugins com eBPF, como o Cilium, dispensam o kube-proxy.

## networkpolicy
- Por padrão, todo pod fala com todo pod.
- A primeira policy que escolhe um pod fecha aquele sentido. As outras só abrem.
- Comece negando tudo e libere um caminho de cada vez. O DNS é o primeiro.
- Só funciona se o plugin de rede aplicar. Teste.

## ingress-no-kubernetes
- O Ingress leva cada domínio e caminho até um Service.
- O objeto sozinho não faz nada: precisa de um controller instalado.
- A API está congelada: funciona e não vai ganhar recursos novos.
- Para projeto novo, use a Gateway API.

## gateway-api
- GatewayClass diz quem atende. Gateway é a porta. HTTPRoute é o caminho.
- O time de plataforma cuida da porta, e cada aplicação cuida das suas rotas.
- Dividir tráfego por peso, testar cabeçalho e reescrever já fazem parte.
- Precisa instalar os CRDs e um controller, como Envoy Gateway, Cilium ou Istio.

## migrar-do-ingress-nginx
- O ingress-nginx não recebe correções de segurança desde março de 2026.
- O que está instalado continua funcionando, e por isso passa despercebido.
- O ingress2gateway converte os objetos. As annotations você confere uma a uma.
- Rode o novo ao lado, teste, e mude o DNS por último.

## load-balancer-no-kubernetes
- L4 olha IP e porta. L7 lê o HTTP e decide por endereço.
- O caminho comum é balanceador, gateway, Service e pod.
- O IP do cliente some no meio: recupere pelo cabeçalho ou com externalTrafficPolicy Local.
- O ExternalDNS cria o registro de DNS a partir dos objetos do cluster.

## cert-manager
- O Issuer diz de onde vem o certificado. O Certificate diz para qual domínio.
- O resultado fica em um Secret, que o Gateway usa.
- HTTP-01 prova o domínio pela porta 80. DNS-01, por um registro, e serve para curinga.
- Teste no ambiente staging do Let's Encrypt: produção tem limite de pedidos.

## diagnosticar-trafego-no-kubernetes
- Teste de dentro para fora: pod, Service, DNS, gateway, balanceador.
- Recusou a conexão: chegou lá e ninguém escuta. Demorou e caiu: algo bloqueia.
- 503 costuma ser lista de destinos vazia. 502, o pod respondeu errado ou caiu.
- Mude uma coisa por vez, e anote.

## volumes-no-kubernetes
- O que o container grava nele mesmo se perde quando ele reinicia.
- emptyDir dura enquanto o pod existir: serve para cache e para dividir arquivos.
- hostPath usa o disco da máquina e é perigoso. Fuja dele.
- Para guardar de verdade, use um PersistentVolumeClaim.

## persistentvolume-e-pvc
- O PVC é o pedido: tamanho e modo de acesso. O PV é o disco de verdade.
- Você cria o PVC. O PV nasce sozinho, pela StorageClass.
- ReadWriteOnce é uma máquina por vez, e não um pod por vez.
- Com reclaimPolicy Delete, apagar o PVC apaga o disco e os dados.

## storageclass
- A StorageClass diz como criar o disco: tipo, velocidade e o que fazer ao apagar.
- WaitForFirstConsumer cria o disco na zona onde o pod vai rodar.
- Dá para aumentar um volume, se a classe permitir. Diminuir, nunca.
- Banco usa bloco, arquivos divididos usam file, e uploads vão para objeto.

## csi-e-snapshots
- CSI é a tomada padrão: cada fabricante de disco escreve o seu driver.
- VolumeSnapshot é a foto do disco. Restaurar é criar um PVC a partir dela.
- Foto de um banco em uso pode sair no meio de uma gravação.
- Snapshot na mesma conta e região não protege de tudo: tenha cópia fora.

## banco-de-dados-no-kubernetes
- O StatefulSet dá nome e disco. Replicação, failover e backup não vêm junto.
- Um operator, como o CloudNativePG, é quem sabe cuidar do banco.
- Para a maioria dos times, o banco gerenciado sai mais barato que o cuidado.
- Backup que nunca foi restaurado não é backup.

## requests-e-limits
- O scheduler decide só pelo request: ele reserva o lugar.
- Passou do limite de CPU, fica lento. Passou do de memória, morre.
- Request de memória igual ao limit evita surpresa. Limit de CPU é opcional.
- Meça antes de escolher o número: chute vira conta alta ou queda.

## classes-de-qos
- Guaranteed: requests e limits iguais, em CPU e memória. O último a sair.
- Burstable: declarou alguma coisa, mas não tudo igual.
- BestEffort: não declarou nada. O primeiro a sair.
- A classe é calculada pelo Kubernetes, a partir dos recursos.

## scheduler
- O scheduler filtra as máquinas que servem e depois dá nota.
- Ele olha as reservas, e não o uso real.
- Ninguém passou no filtro? O pod fica em Pending, e o evento diz por quê.
- Ele decide uma vez: depois que o pod está rodando, não muda de lugar.

## afinidade-no-kubernetes
- nodeAffinity escolhe máquina. podAffinity e podAntiAffinity olham os outros pods.
- required é exigência: sem lugar, fica em Pending. preferred é preferência.
- topologyKey diz o que é perto: mesma máquina ou mesma zona.
- Para espalhar réplicas, topology spread costuma ser melhor.

## taints-e-tolerations
- Taint fica no node e repele. Toleration fica no pod e permite.
- Tolerar não é preferir: o pod pode ir para lá, mas não é obrigado.
- Para dedicar máquinas, use taint e afinidade juntos.
- NoExecute expulsa até quem já está rodando.

## topology-spread
- maxSkew é a diferença máxima de cópias entre um lugar e outro.
- Espalhe por zona e por máquina.
- ScheduleAnyway tenta e não trava. DoNotSchedule exige.
- A regra vale na criação do pod: ele não muda de lugar depois.

## prioridade-e-preempcao
- PriorityClass é um número: quem tem mais passa na frente.
- Sem lugar, o scheduler derruba pods menos importantes para abrir espaço.
- Poucas classes bastam: crítico, normal e lote.
- Pods de reserva, com prioridade negativa, dão folga para picos.

## manutencao-de-nodes
- cordon fecha a entrada. drain esvazia. uncordon reabre.
- O drain respeita o PodDisruptionBudget e o encerramento dos pods.
- Drain que não termina quase sempre é um PDB apertado demais.
- Uma máquina de cada vez, conferindo entre uma e outra.

## poddisruptionbudget
- O PDB limita quantos pods podem sair ao mesmo tempo, de propósito.
- Ele não protege de queda de máquina, OOM nem deploy.
- Com uma réplica e minAvailable 1, trava toda manutenção.
- maxUnavailable 1 é um bom começo para quase todo mundo.

## probes
- Startup: já terminou de ligar? Segura as outras duas até lá.
- Readiness: posso mandar tráfego? Se não, sai da lista, sem reiniciar.
- Liveness: está travado sem volta? Se sim, reinicia.
- Nunca teste o banco na liveness: ele cai, e todos os pods reiniciam juntos.

## configurar-probes
- Tempo até agir é periodSeconds vezes failureThreshold.
- O padrão do timeout é 1 segundo: costuma ser pouco para uma aplicação ocupada.
- Use startupProbe no lugar de um initialDelaySeconds chutado.
- Separe os endereços: um para vivo e outro para pronto.

## hpa
- O HPA ajusta réplicas para manter a métrica perto do alvo.
- A porcentagem de CPU é sobre o request. Sem request, ele não calcula.
- Precisa do metrics-server, que não vem em todo cluster.
- Tire o campo replicas do manifest: agora quem manda é o HPA.

## configurar-o-hpa
- Suba depressa e desça devagar: o padrão espera 5 minutos para reduzir.
- Com várias métricas, vale a que pedir mais réplicas.
- CPU serve para quem calcula. Para quem espera, use requisições ou fila.
- minReplicas é o que aguenta o pico até as novas ficarem prontas.

## vpa
- O VPA ajusta o tamanho de cada pod. O HPA ajusta a quantidade.
- No modo Off, ele só recomenda: é o melhor começo.
- Não use VPA e HPA na mesma métrica: um desfaz o que o outro faz.
- Não vem instalado: é um projeto à parte.

## autoscaling-de-nodes
- Ele cria máquina quando há pod em Pending por falta de lugar.
- E remove quando os pods cabem em menos máquinas.
- Cluster Autoscaler trabalha com grupos fixos. Karpenter escolhe a máquina na hora.
- Request errado engana o autoscaler: ele só vê as reservas.

## keda
- O KEDA escala pelo tamanho da fila, por agenda ou por uma consulta.
- Vai de zero a muitos, e volta a zero.
- Por baixo, ele cria e alimenta um HPA. Não crie outro para o mesmo alvo.
- Do zero, a primeira mensagem espera o pod subir.

## planejamento-de-capacidade
- Descubra quanto um pod aguenta, e o resto é divisão.
- Some a folga de uma zona a menos e a do rolling update.
- Teste com carga até quebrar, e anote o que quebrou primeiro.
- Quase sempre quem quebra primeiro é o banco.

## autenticacao-no-kubernetes
- O Kubernetes não guarda usuários: ele confia em um login externo ou certificado.
- Service account é a identidade de um pod diante da API.
- O token do pod dura pouco e é renovado sozinho.
- Se a aplicação não fala com a API, desligue a montagem do token.

## rbac-no-kubernetes
- Role é a lista de permissões. RoleBinding entrega a lista a alguém.
- Role vale em um namespace. ClusterRole vale no cluster, ou é reaproveitada.
- Só existe permitir: não há regra de negar.
- Criar pods, ler secrets e usar curinga valem quase como ser administrador.

## admission-control
- Admission roda depois da permissão e antes de gravar.
- Primeiro os que alteram, depois os que validam.
- Regras simples cabem em uma ValidatingAdmissionPolicy, sem servidor nenhum.
- Webhook fora do ar pode travar o cluster inteiro: defina prazo e escopo.

## pod-security-standards
- São três níveis: privileged, baseline e restricted.
- Liga-se com etiquetas no namespace, sem instalar nada.
- enforce recusa, warn avisa e audit registra.
- Olhe os avisos primeiro e só depois passe a recusar.

## politicas-como-codigo
- Kyverno escreve regras em YAML e CEL. Gatekeeper usa Rego.
- Além de recusar, dá para completar, gerar e verificar assinatura de imagem.
- Regra simples não precisa de ferramenta: use a política nativa.
- Toda regra precisa de um caminho para exceção, com prazo.

## securitycontext
- Rode com um usuário comum e sem poder ganhar privilégio.
- Largue todas as capabilities e deixe o disco só para leitura.
- fsGroup acerta a permissão do volume para o usuário do container.
- hostUsers false faz o root do pod ser ninguém na máquina.

## secrets-externos
- Com GitOps, tudo vai para o Git, menos a senha. Vai a referência a ela.
- External Secrets copia do cofre para um Secret, e renova.
- Sealed Secrets e SOPS guardam a senha cifrada no próprio Git.
- Trocou a senha no cofre? O pod só vê se reler, ou se for recriado.

## criptografia-de-secrets
- Sem configurar, o etcd guarda o Secret só em base64.
- O melhor caminho é um KMS: a chave mestra fica fora do cluster.
- Ligar só vale para o que for gravado depois: é preciso regravar o resto.
- Em cluster gerenciado, veja o que já vem ligado.

## imagens-confiaveis-no-kubernetes
- Aceite imagens só do seu registry.
- Use o digest: a tag pode ser trocada por baixo.
- Assine no CI e verifique na entrada do cluster.
- Varra o que está rodando: a falha é descoberta depois do deploy.

## seguranca-do-cluster
- Os ataques comuns são API exposta, credencial vazada e aplicação vulnerável.
- Pense em camadas: nuvem, cluster, container e código.
- Bloqueie o acesso dos pods ao serviço de metadados da nuvem.
- Atualizar o cluster é a correção de segurança que mais importa.

## auditoria-e-incidentes-no-kubernetes
- O audit log da API responde quem fez o quê e quando.
- Detecção em execução avisa quando um container faz algo fora do comum.
- Em incidente, isole antes de apagar: o pod é a prova.
- Troque todas as credenciais que aquele pod podia ler.

## helm
- Chart é o pacote. Release é uma instalação dele. Values são as opções.
- upgrade --install serve para a primeira vez e para todas as outras.
- rollback volta os manifests, e não o banco.
- No Helm 4, várias opções mudaram de nome: --atomic virou --rollback-on-failure.

## primeiro-chart
- Um chart é Chart.yaml, values.yaml e a pasta templates.
- helm template mostra o resultado sem tocar no cluster.
- values.schema.json recusa opção errada antes de instalar.
- Comece pequeno: só vira opção o que muda de verdade.

## templates-do-helm
- .Values são as opções, .Release a instalação e .Chart o pacote.
- toYaml com nindent resolve quase todo problema de espaço.
- O traço dentro das chaves come a linha em branco.
- quote em todo texto: evita que o YAML transforme no em falso.

## dependencias-e-hooks-do-helm
- Dependência é um chart dentro do outro, com versão travada no Chart.lock.
- Hook roda um Job em um momento certo, como antes do upgrade.
- helm push publica o chart em um registry comum, junto das imagens.
- Banco de produção não deve ser dependência da aplicação.

## kustomize
- A base tem o comum. Cada overlay tem só a diferença.
- Não há template: todo arquivo é um YAML válido sozinho.
- Já vem no kubectl: kubectl apply -k.
- O gerador de ConfigMap põe um hash no nome, e isso dispara o rollout.

## ambientes-no-kubernetes
- A imagem é construída uma vez e promovida, nunca refeita por ambiente.
- Muda só o que precisa: réplicas, recursos, endereços e segredos.
- Promover é levar o mesmo digest de um ambiente para o outro.
- Quanto mais staging se afasta de produção, menos ele serve.

## pipeline-para-kubernetes
- O CI testa, constrói, varre, assina e publica a imagem.
- No modelo push, o CI aplica. No pull, o cluster busca do Git.
- No pull, o CI não precisa de chave do cluster: é mais seguro.
- Confira o rollout: apply com sucesso não quer dizer no ar.

## validar-manifests
- Gere o YAML final e valide o resultado, e não o template.
- kubeconform confere os campos sem precisar de cluster.
- dry-run no servidor passa pelas regras do cluster de verdade.
- Mostre o diff no pull request: é o que o revisor precisa ver.

## argo-cd-e-flux
- Os dois comparam o Git com o cluster e corrigem a diferença.
- Argo CD tem uma tela que mostra tudo. Flux é mais enxuto e fica no terminal.
- prune apaga o que saiu do Git. selfHeal desfaz mudança feita à mão.
- Voltar uma versão é reverter o commit.

## canary-no-kubernetes
- O Deployment só sabe fazer rolling update e recreate.
- Para canary de verdade, use o Gateway, ou Argo Rollouts e Flagger.
- A máquina decide pela métrica: taxa de erro e latência.
- Blue-green troca tudo de uma vez, e custa o dobro durante a troca.

## migrations-no-kubernetes
- Rode a migration em um Job, uma vez, antes de trocar os pods.
- A versão antiga continua no ar: o banco precisa servir às duas.
- Expandir, migrar, contrair: em deploys separados.
- Voltar o código é fácil. Voltar o banco, quase nunca.

## deploy-sem-queda-no-kubernetes
- Precisa de duas réplicas ou mais, readiness honesta e maxUnavailable 0.
- A pausa no preStop cobre o tempo de a notícia se espalhar.
- A aplicação trata o SIGTERM e termina o que começou.
- Prove com carga: contar erros durante um deploy vale mais que a teoria.

## operacao-de-releases
- Marque cada deploy nos gráficos: a pergunta é sempre o que mudou.
- Combine antes o número que faz voltar.
- Voltar primeiro, investigar depois.
- Feature flag separa publicar o código de lançar a novidade.

## metricas-no-kubernetes
- metrics-server mostra o agora, para o kubectl top e o HPA. Não guarda histórico.
- kube-state-metrics conta o estado: réplicas desejadas, reinícios, pendentes.
- cAdvisor mede o consumo de cada container. node exporter mede a máquina.
- Olhe a aplicação primeiro: erro e latência. Depois, os recursos.

## prometheus-operator
- O chart kube-prometheus-stack instala Prometheus, Grafana, Alertmanager e os exporters.
- ServiceMonitor diz de onde coletar. PrometheusRule diz quando avisar.
- O monitor aponta para o nome da porta, e não para o número.
- Não apareceu? Quase sempre é a label que o Prometheus exige no monitor.

## logs-no-kubernetes
- A aplicação escreve no stdout. Nada de arquivo dentro do container.
- O kubelet guarda no disco da máquina, com rotação: não é arquivo histórico.
- Um agente em DaemonSet lê e manda para um lugar central.
- O pod foi apagado? O log local foi junto.

## eventos-do-kubernetes
- Evento é o que o cluster fez. Log é o que a aplicação disse.
- Por padrão, os eventos somem depois de uma hora.
- describe já mostra os eventos do objeto, no fim.
- Exporte para o sistema de logs, se quiser investigar o dia anterior.

## tracing-no-kubernetes
- Trace é a viagem inteira. Span é cada trecho.
- O identificador passa de um serviço ao outro em um cabeçalho.
- O Collector recebe, enriquece com o nome do pod e envia.
- Guarde todos os erros e só uma amostra dos sucessos.

## alertas-e-runbooks
- Alerte pelo sintoma: erro e lentidão. CPU alta sozinha não é problema.
- Todo alerta precisa de uma ação. Sem ação, vire gráfico.
- Runbook é a página que diz os primeiros cinco minutos.
- Alerta ignorado três vezes deve ser corrigido ou apagado.

## pod-que-nao-sobe
- Leia o status: ele aponta a etapa, e a etapa aponta a causa.
- get, describe, logs, logs previous e events, nessa ordem.
- Pergunte o que mudou: quase sempre foi um deploy ou uma configuração.
- Mude uma coisa por vez.

## pod-pending
- Pending é antes de tudo: não há log nem container ainda.
- A mensagem conta as máquinas, uma por uma. Leia inteira.
- Insufficient cpu fala da reserva, e não do uso.
- Sem evento nenhum? O scheduler pode estar parado.

## crashloopbackoff
- Não é a causa, é o sintoma: algo faz o processo terminar.
- logs --previous e o código de saída resolvem a maioria.
- Código 1 é erro da aplicação, 137 é morto à força, 127 e 128 são comando inexistente.
- Uma liveness apressada causa o mesmo loop, com a aplicação saudável.

## imagepullbackoff
- Leia a mensagem no describe: nome, login, rede, limite ou processador.
- O Secret do registry precisa estar no mesmo namespace do pod.
- Teste o docker pull da mesma imagem no seu computador.
- Tag refeita não baixa de novo com IfNotPresent.

## oomkilled-e-evicted
- OOMKilled: o container passou do limite de memória dele. Código 137.
- Evicted: a máquina ficou sem memória ou disco e escolheu quem sai.
- Memória que só sobe é vazamento: aumentar o limite só adia.
- Log e arquivo temporário também enchem o disco da máquina.

## falhas-do-cluster
- Um pod com problema é da aplicação. Todos em uma máquina, é da máquina.
- Sem API, os pods continuam rodando: você só não consegue mudar nada.
- Node NotReady: olhe kubelet, disco, memória e rede da máquina.
- DNS fora parece que tudo caiu. Teste por IP para separar.

## kubectl-debug
- Ele põe um container temporário ao lado do seu, no mesmo pod.
- Serve para imagem sem shell, que não aceita exec.
- Com copy-to, você mexe em uma cópia, sem tocar no original.
- debug em um node abre um terminal na máquina.

## ferramentas-do-node
- crictl é o docker ps das máquinas do Kubernetes.
- journalctl mostra o que o kubelet e o runtime disseram.
- nsenter entra na rede de um pod usando as ferramentas da máquina.
- tcpdump prova se o pacote saiu, chegou e voltou.

## performance-no-kubernetes
- Meça antes: o trace diz se o tempo está na aplicação, no banco ou no caminho.
- Freio de CPU aparece no p99, com o uso médio baixo.
- Reaproveite conexões: abrir uma nova a cada pedido custa caro.
- Pod que demora para subir quase sempre tem imagem grande ou início lento.

## kubeadm
- kubeadm init cria o control plane. kubeadm join põe as máquinas.
- O cluster só fica pronto depois de instalar um CNI.
- Alta disponibilidade pede 3 control planes e um balanceador na frente.
- Depois de montar, começa o trabalho: versão, certificado, backup e máquina.

## upgrades-do-kubernetes
- Saem 3 versões por ano, e cada uma tem cerca de 14 meses de correções.
- Uma versão menor por vez no control plane, sem pular.
- Primeiro o control plane, depois as máquinas. Nunca o contrário.
- Procure antes as APIs removidas: é o que mais quebra.

## backup-do-cluster
- São três coisas diferentes: os objetos, os volumes e o banco.
- RPO é quanto dado você aceita perder. RTO é quanto tempo fora.
- Com GitOps, o cluster se refaz do Git. Os dados, não.
- Ensaie a volta em um cluster vazio, com relógio na mão.

## governanca-de-clusters
- Namespace, com RBAC, cota, rede e política, serve para times que confiam uns nos outros.
- Cliente que você não conhece pede separação mais forte.
- Todo recurso precisa de um dono, em uma label.
- Crie os namespaces de um molde, e não à mão.

## crds
- CRD acrescenta um tipo à API. Funciona com kubectl, RBAC e GitOps.
- Sozinho, é só uma ficha guardada. Quem age é o controller.
- O esquema valida o que as pessoas escrevem, com mensagem boa.
- Apagar um CRD apaga todos os objetos daquele tipo, no cluster inteiro.

## operators
- Operator é um controller com conhecimento de um assunto, como operar um banco.
- O laço é sempre o mesmo: olhar, comparar, agir e repetir.
- A mesma ação pode rodar várias vezes: precisa ser idempotente.
- Antes de escrever um, procure um pronto e bem cuidado.

## api-do-kubernetes-por-codigo
- A API é HTTP com JSON. O kubectl é só um cliente dela.
- Dentro do cluster, a biblioteca usa a service account do pod sozinha.
- Para acompanhar mudanças, use watch ou informer, e nunca um laço perguntando.
- Dê a essa service account só os verbos que o programa usa.

## extensoes-do-cluster
- O núcleo é pequeno: o resto entra por interfaces padrão.
- CNI é a rede, CSI o disco e CRI o runtime.
- CRDs e webhooks estendem a API. Plugins estendem o kubectl.
- RuntimeClass escolhe um isolamento mais forte para um pod.

## service-mesh
- A malha cuida da conversa entre serviços sem mudar o código.
- Entrega três coisas: criptografia com identidade, medição e controle do tráfego.
- Funciona com um proxy por pod ou, no modo ambient, um por máquina.
- Se você tem poucos serviços, ela custa mais do que resolve.

## istio-e-linkerd
- Istio tem mais recursos e mais o que aprender. Linkerd é menor e direto.
- Ligue a criptografia primeiro no modo permissivo, e só depois exija.
- AuthorizationPolicy libera por identidade do serviço, e não por IP.
- Prefira a Gateway API para as rotas: as malhas já entendem.

## resiliencia-com-service-mesh
- Todo pedido entre serviços precisa de prazo. O infinito derruba quem espera.
- Nova tentativa só para o que pode repetir, poucas vezes e com espera.
- Tentativas se multiplicam em cadeia: 3 em 3 níveis são 27.
- O disjuntor para de chamar quem está caindo, para ele respirar.

## amazon-eks
- A AWS opera API e etcd, em três zonas. As aplicações são suas.
- São três jeitos de ter máquina: grupos gerenciados, Auto Mode e Fargate.
- Cada versão tem 14 meses de suporte padrão e mais 12 estendidos, que custam mais.
- Atualizar os complementos também é seu trabalho, salvo no Auto Mode.

## identidade-no-eks
- Pessoas entram por access entries, ligadas ao IAM.
- Pods ganham permissão da AWS por Pod Identity, ligada à service account.
- O aws-auth ficou para trás: use access entries.
- Nunca ponha chave de acesso da AWS em um Secret.

## rede-no-eks
- O pod tem um IP de verdade da VPC, sem túnel.
- O limite de pods por máquina depende dos IPs, e não só da CPU.
- Sub-rede pequena é o erro que mais dói depois: planeje grande.
- O AWS Load Balancer Controller cria ALB e NLB a partir do YAML.

## storage-e-integracoes-no-eks
- EBS é um disco para uma máquina, em uma zona. EFS é uma pasta para várias.
- O driver do EBS não vem instalado, a não ser no Auto Mode.
- Banco no RDS e uploads no S3 deixam o cluster descartável.
- Pod com EBS só sobe em máquina da mesma zona do disco.

## provisionar-o-eks
- Separe em camadas: rede, cluster, complementos e aplicações.
- O Terraform cria o cluster. O GitOps cuida do que vai dentro.
- Não crie objetos do Kubernetes no mesmo estado que cria o cluster.
- Para apagar: primeiro os balanceadores e discos criados pelo cluster.

## karpenter
- NodePool diz o que pode ser comprado. EC2NodeClass diz como configurar.
- Dê muitas opções de máquina: é o que faz o spot funcionar.
- A consolidação junta pods e desliga o que sobra.
- limits é o freio de gastos: sem ele, um erro escala a conta.

## outros-kubernetes
- Os manifests são os mesmos. O que muda está nas bordas: disco, rede e identidade.
- Entre as nuvens, escolha aquela onde o resto já está.
- K3s é o Kubernetes em um binário só: ótimo para VPS e borda.
- OpenShift é uma plataforma pronta, com regras mais rígidas.

## custos-do-kubernetes
- O custo segue os requests, e não o uso.
- Reserva inflada, ambiente de teste ligado à noite e tráfego entre zonas são os três clássicos.
- Mostre a cada time quanto ele gasta, por namespace e label.
- Economia que derruba a disponibilidade sai cara.

## arquitetura-de-clusters
- Pense em círculos: máquina, zona, cluster e região. Cada um custa mais.
- Três zonas em um cluster resolvem para quase todo mundo.
- Duas regiões só valem se o dado também estiver nas duas.
- Pergunte de cada peça: e se ela sumir agora?

## plataforma-no-kubernetes
- Plataforma é um produto, e os clientes são os outros times.
- O caminho pavimentado já vem com probe, limite, alerta e deploy.
- Deve ser o jeito mais fácil, e não o único permitido.
- Meça: quanto tempo leva do repositório novo até produção?

## workloads-especializados
- GPU é pedida inteira em limits, e a máquina precisa do driver.
- Treino em lote pede fila: o Kueue decide quem começa.
- Servidor de jogo não pode ser derrubado no meio da partida: use Agones.
- Conexão longa muda tudo: escala, deploy e balanceamento.

## laboratorios-de-kubernetes
- Preveja o resultado antes de apertar Enter: é aí que se aprende.
- Quebrar de propósito em casa ensina o que olhar em produção.
- Um cluster kind sobe em um minuto e pode ser apagado sem dó.
- CKAD é para quem publica aplicações, CKA para quem cuida do cluster e CKS para segurança.

## projeto-full-stack-no-kubernetes
- Comece com um serviço no ar e acrescente uma peça por vez.
- Cada etapa termina com um teste que prova que ela funciona.
- API e worker são a mesma imagem, com comandos diferentes.
- Só avance quando conseguir explicar cada linha do YAML.

## projetos-avancados-de-kubernetes
- Cada projeto termina com uma prova, e não com um YAML aplicado.
- Escreva o que deu errado: é a parte que interessa em uma entrevista.
- Escolha pelo seu objetivo: aplicação, plataforma ou nuvem.
- Projeto na nuvem precisa de alerta de gasto antes de começar.

## projeto-final-de-kubernetes
- Pronto quer dizer aguentar falha, ataque, pico e uma pessoa nova no time.
- Cada item precisa de prova: um comando, um gráfico ou um ensaio.
- O que não couber agora vira decisão escrita, com prazo.
- Repita a lista a cada seis meses.

## cheat-sheet-de-kubernetes
- Antes de qualquer comando que muda algo: kubectl config current-context.
- get lista, describe explica, logs conta e apply muda.
- Problema em um pod: describe, logs e logs --previous.
- diff antes do apply, e rollout status depois.

## glossario-do-kubernetes
- Pod é a menor unidade. Node é a máquina. Cluster é o conjunto.
- Deployment mantém as cópias, e Service dá o endereço.
- Controller é quem compara o desejado com o real.
- Na dúvida, kubectl explain traz a definição oficial.

## promocao-com-kubernetes
- A loja Pião vende brinquedos, e às dez da manhã a promoção multiplica o público por dez.
- Cinco perigos guiam o desenho: o pico, o estoque disputado, a atualização, as quedas e a fila dos bastidores.
- O mesmo programa foi medido com o manifesto comum e com o deste projeto.
- Tudo roda em quatro máquinas de mentira, em um computador só, e o texto diz o que isso não prova.

## promocao-com-kubernetes-arquitetura
- A plataforma, a loja e o ambiente ficam em pastas separadas, porque mudam por motivos diferentes.
- A base não sabe em que ambiente está; o ambiente só diz o que é diferente nele.
- O programa não sabe que existe Kubernetes, e o banco é só um nome.
- Tudo começa proibido, e cada caminho entre as peças é aberto por escrito.

## promocao-com-kubernetes-loja
- A regra da sacola é uma função pura: entram volumes, sai o frete mais barato.
- Com dez contas na fila, a loja responde volte já na hora, em vez de ficar lenta para todos.
- Pronto quer dizer que já li o catálogo, e não que o banco está de pé neste instante.
- A compra usa PUT com a chave no endereço, e por isso pode ser repetida sem medo.

## promocao-com-kubernetes-pico
- Limite de CPU igual ao pedido esconde o tamanho da multidão, e a escala cresce de pouquinho em pouquinho.
- Sem limite de CPU, a primeira medida já mostra quanto falta, e a loja salta de 3 para 10 cópias.
- Pico com hora marcada pede equipe antes da hora, com o gatilho de relógio do KEDA.
- O embalador escala pela fila, chega a zero sem trabalho e cede o lugar à loja.

## promocao-com-kubernetes-atualizacao
- O banco é preparado por um Job, antes de qualquer cópia nova ligar.
- Nenhuma cópia antiga sai antes de uma nova provar que atende.
- Cinco segundos de espera antes do desligamento dão tempo de a notícia correr pelo cluster.
- Uma versão que não fica pronta em um minuto é desfeita pelo próprio script.

## promocao-com-kubernetes-quedas
- O cluster leva quase um minuto para notar que uma máquina sumiu, e nesse tempo quem protege o cliente é o porteiro.
- Prazo curto e nova tentativa em outra cópia transformam uma queda em um pequeno atraso.
- Só se repete sozinho o pedido que pode ser repetido, e a compra foi desenhada para isso.
- Sem o banco, a vitrine e o cálculo da sacola continuam funcionando.

## promocao-com-kubernetes-desempenho
- O público salta de 120 para 1.200 pedidos por segundo em cinco segundos, e continua assim por dois minutos.
- Os clientes chegam no ritmo deles, mesmo com a loja lenta, como na vida real.
- No primeiro minuto do pico, o jeito comum errou metade das respostas, e o projeto errou de 1% a 14%.
- Com oito cópias chamadas antes da hora, o mesmo salto passou com 20 erros em 69 mil pedidos.

## promocao-com-kubernetes-testes-e-entrega
- Cada muro é testado com uma tentativa real, e ao lado dela vai um caminho que precisa funcionar.
- Trezentas pessoas disputam cinquenta brinquedos, e saem exatamente cinquenta compras.
- O banco e o embalador são derrubados no meio do trabalho, e nada se perde nem se repete.
- A lista final separa o que o laboratório provou do que só a sua nuvem pode provar.
