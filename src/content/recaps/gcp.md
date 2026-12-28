## o-que-e-google-cloud
- O Google Cloud aluga computadores, bancos e serviços pela internet, cobrados pelo uso.
- IaaS entrega a máquina, PaaS entrega a plataforma e serverless entrega só o lugar do seu código.
- Os pontos fortes são a rede global, o Kubernetes, o Cloud Run e o BigQuery.
- Quanto mais pronto o serviço, menos trabalho para o time e menos controle sobre os detalhes.
- Comece pelo mais pronto que resolve. Desça um degrau só quando faltar controle de verdade.

## responsabilidade-compartilhada-no-gcp
- O Google cuida da nuvem: prédio, energia, máquinas, rede física e serviços gerenciados.
- Você cuida do que põe nela: dados, contas, permissões e configuração, em qualquer modelo.
- Em uma VM, o sistema operacional também é seu, com correções e firewall.
- Destino compartilhado é o Google entregar padrões seguros e modelos prontos, e não só um contrato.
- Réplica não é backup: um DELETE errado é copiado para todas as cópias.

## regioes-e-zonas-do-gcp
- Região é a cidade. Zona é um conjunto de prédios independente dentro dela.
- Recurso zonal cai com a zona. Regional se espalha por zonas. Global não depende de uma região só.
- No Brasil, a região é southamerica-east1, em São Paulo, com as zonas a, b e c.
- VPC, imagens e balanceador global são recursos globais, o que é incomum em outras nuvens.
- Escolha a região por lei, latência, serviços disponíveis e preço, nessa ordem.

## cotas-do-gcp
- Cota é o teto de uso, quase sempre por projeto e muitas vezes por região.
- Cota pode subir a pedido. Limite de sistema é fixo e muda o desenho.
- QUOTA_EXCEEDED é o seu teto. ZONE_RESOURCE_POOL_EXHAUSTED é falta de máquina na zona.
- Peça o aumento semanas antes do lançamento, e conte com o dobro de máquinas durante a troca de versão.

## primeiros-passos-no-gcp
- A avaliação dá 300 dólares por 90 dias. O nível gratuito continua depois, com limites mensais.
- Crie o orçamento com alerta antes do primeiro recurso. Ele avisa, mas não desliga nada.
- Cada serviço usa uma API que nasce desligada no projeto e precisa ser ativada.
- O Cloud Shell é um terminal no navegador, com as ferramentas já instaladas.
- Terminou o estudo? Apague o projeto inteiro: é o jeito mais seguro de zerar a conta.

## gcloud-cli
- O formato é sempre gcloud, serviço, recurso, verbo e nome.
- gcloud auth login identifica você no terminal. O seu programa usa outra credencial, a ADC.
- Configurações guardam conta, projeto e região juntos, e trocam tudo de uma vez.
- --filter escolhe linhas no resultado e --format escolhe as colunas.
- Para infraestrutura que fica, use Terraform. O gcloud serve para olhar, testar e resolver.

## application-default-credentials
- ADC é a ordem em que as bibliotecas do Google procuram uma credencial.
- Primeiro a variável GOOGLE_APPLICATION_CREDENTIALS, depois o login local, por fim a conta de serviço anexada.
- No seu computador, use gcloud auth application-default login. Em produção, não configure nada.
- gcloud auth login vale para o terminal. A ADC vale para o código. São duas coisas.

## terraform-no-gcp
- O provider google cobre o que é estável. O google-beta traz os recursos em teste.
- O Terraform usa a mesma credencial padrão do código, a ADC. Não precisa de chave.
- Ligue as APIs com google_project_service antes de criar o resto.
- Vários recursos nascem com proteção contra exclusão. Para destruir, desligue a proteção antes.

## architecture-framework-do-gcp
- Os seis pilares são operação, segurança, confiabilidade, custo, desempenho e sustentabilidade.
- Pilares competem entre si. Arquitetura é escolher onde perder, e escrever o motivo.
- Domínio de falha é tudo o que cai junto. Desenhe sabendo o tamanho de cada um.
- Revise a cada mudança grande e a cada seis meses. Poucas perguntas bem respondidas bastam.

## hierarquia-do-gcp
- A ordem é organização, pastas, projetos e recursos. Cada um tem um único pai.
- Permissão e política descem pela árvore: o que vale em cima vale em tudo embaixo.
- A organização nasce ligada a um domínio do Google Workspace ou do Cloud Identity.
- Monte as pastas por ambiente ou por área que precisa de regra própria, não pelo organograma.
- A conta de faturamento fica ao lado da árvore, e se liga a cada projeto.

## projetos-no-gcp
- Projeto é a fronteira de permissão, cota, API e custo.
- Ele tem três nomes: o nome de exibição, o ID único no mundo e o número.
- O ID é permanente e nunca pode ser reaproveitado, nem depois de apagado.
- Separe um projeto por aplicação e por ambiente. Produção nunca divide projeto com teste.
- Projeto apagado fica 30 dias na lixeira.

## labels-e-tags-no-gcp
- Label é uma anotação livre, usada para filtrar e dividir a conta.
- Tag é um recurso controlado, com permissão própria, usada em condições e no firewall.
- Tag desce pela hierarquia. Label não desce.
- Network tag é uma terceira coisa: um texto na VM, sem controle de quem pode pôr.
- Quatro labels resolvem quase tudo: ambiente, time, sistema e centro de custo.

## iam-do-gcp
- Toda permissão tem três peças: o principal, o papel e o recurso.
- O papel é um pacote de permissões. Nunca se dá uma permissão solta.
- A concessão vale para o recurso e para tudo o que está abaixo dele.
- Dê papéis a grupos, e não a pessoas, no nível mais baixo que resolve.
- No Terraform, prefira os recursos com member no fim: eles acrescentam sem apagar os outros.

## papeis-do-iam-no-gcp
- Papéis básicos são Owner, Editor e Viewer. São amplos demais para produção.
- Papéis predefinidos são feitos pelo Google, um conjunto por serviço. São a escolha normal.
- Papéis personalizados têm só as permissões que você lista, e a manutenção é sua.
- Editor lê e altera quase tudo do projeto. Uma credencial vazada com ele é um projeto perdido.

## deny-e-conditions-no-gcp
- Deny policy ganha de qualquer papel, inclusive Owner.
- Condition faz a permissão valer só em certo horário, até certa data ou em certos recursos.
- Principal Access Boundary limita quais recursos uma identidade pode alcançar.
- Acesso administrativo permanente é risco permanente. Prefira o temporário, com pedido e prazo.

## investigar-permissoes-no-gcp
- A mensagem de erro já diz a permissão que falta e o recurso. Leia até o fim.
- Policy Troubleshooter responde por que esta pessoa pode ou não pode.
- Policy Analyzer responde quem pode, olhando a organização inteira.
- Confira primeiro qual identidade o programa está usando. É a causa mais comum.

## service-accounts
- Conta de serviço é a identidade de um programa. Ela não tem senha nem faz login na tela.
- Anexe a conta ao recurso, e o Google entrega credenciais curtas que se renovam sozinhas.
- Crie uma conta por aplicação, com só o que aquela aplicação usa.
- Não use a conta padrão do Compute Engine: ela é dividida por tudo que não escolheu a própria.
- Chave em arquivo é o último recurso. Quase sempre existe caminho sem ela.

## impersonation-no-gcp
- Impersonation é usar a identidade de uma conta de serviço sem ter a chave dela.
- Quem impersona precisa de Service Account Token Creator naquela conta, e só nela.
- O token vale uma hora por padrão. Depois, é preciso pedir outro.
- O registro mostra os dois nomes: quem pediu e qual conta foi usada.

## workload-identity-federation-no-gcp
- O programa de fora mostra o token do próprio provedor, e o Google troca por um token curto.
- O pool agrupa identidades de fora. O provider diz em qual emissor confiar e o que ler do token.
- A condição de atributo é obrigatória na prática: sem ela, qualquer repositório do GitHub passaria.
- Confie em números de identificação, e não em nomes, que podem ser reaproveitados.
- Workload é para programas. Workforce é para pessoas de outro provedor de login.

## organization-policy
- IAM diz quem pode agir. Organization Policy diz o que é aceitável, para todo mundo.
- A regra desce pela hierarquia e pode ser trocada em uma pasta ou projeto específico.
- Ela vale para mudanças novas. O que já existia fora da regra continua como estava.
- Use o modo de simulação antes de ligar uma regra em produção.
- Regras próprias, as custom constraints, cobrem o que a lista pronta não tem.

## vpc-do-gcp
- A VPC é global: uma só rede cobre todas as regiões, sem ligar uma à outra.
- A sub-rede é regional e cobre todas as zonas daquela região.
- Use sempre o modo personalizado. O automático cria faixas de IP que colidem com outras redes.
- Máquina sem IP externo não é alcançada pela internet, e isso é o que você quer.
- As rotas entre sub-redes são automáticas. Quem decide o que passa é o firewall.

## sub-redes-no-gcp
- A sub-rede é uma faixa de endereços em uma região, dividida por todas as zonas dela.
- Quatro endereços de cada faixa são reservados pelo Google.
- Dá para aumentar uma sub-rede sem parar nada. Diminuir não dá.
- Faixas secundárias servem para os Pods e os Services do GKE.
- Nenhuma faixa pode repetir em redes que um dia vão se conectar.

## firewall-do-gcp
- Sem regra nenhuma, toda entrada é negada e toda saída é permitida.
- O firewall tem memória: quem deixou o pedido sair deixa a resposta voltar.
- Menor número de prioridade vence. A primeira regra que combina decide.
- Aponte as regras para tags controladas ou contas de serviço, e não para IPs.
- Políticas hierárquicas valem para a empresa inteira, e o projeto não consegue desfazê-las.

## vpc-flow-logs-no-gcp
- O registro mostra origem, destino, porta e volume. Nunca o conteúdo.
- Ele é uma amostra, e não uma cópia de cada pacote.
- O custo vem do volume de registros. Ajuste amostragem, intervalo e campos.
- Para saber se o firewall barrou, use o registro da regra de firewall, e não o de fluxo.

## cloud-nat
- Cloud NAT dá saída para a internet a quem só tem IP interno.
- Ele não aceita conexão começada de fora. A porta só abre por dentro.
- Não é uma máquina no meio: é configuração na rede, então não vira gargalo.
- Reserve IPs manuais quando um parceiro precisa liberar o seu endereço.
- Falta de portas é o defeito clássico. Ligue a alocação dinâmica e acompanhe os descartes.

## private-google-access
- Sem ele, uma VM só com IP interno não alcança nem o Cloud Storage.
- É ligado por sub-rede, não custa nada e deveria estar sempre ligado.
- Ele serve para as APIs do Google, e não para bancos ou para a internet.
- Com VPC Service Controls, use os endereços restricted.googleapis.com.

## private-service-connect
- O PSC cria um IP interno, na sua sub-rede, que aponta para um serviço de fora.
- O caminho é de mão única: você chega ao serviço, e o serviço não chega à sua rede.
- As faixas de IP podem repetir, porque as redes não se juntam.
- Serve para APIs do Google, para serviços gerenciados e para o que você mesmo publica.

## shared-vpc
- O projeto host é dono da rede. Os projetos de serviço criam recursos dentro dela.
- O time de rede manda nas faixas, rotas e firewall. Os times de produto mandam nas aplicações.
- A permissão é dada por sub-rede: cada time só enxerga a fatia dele.
- Todos os projetos precisam estar na mesma organização.

## vpc-peering-no-gcp
- Peering junta duas redes: as máquinas se alcançam por IP interno.
- Cada lado precisa criar a sua metade da ligação.
- As faixas de IP não podem se repetir em nenhuma das pontas.
- Não é transitivo: A com B e B com C não faz A falar com C.

## cloud-vpn-e-interconnect
- VPN passa cifrada pela internet, fica pronta em horas e custa pouco.
- Interconnect é um circuito físico, com mais banda e atraso estável, e leva semanas.
- Use sempre a HA VPN, com dois túneis: a garantia sobe para 99,99 por cento.
- As rotas são trocadas por BGP, no Cloud Router. Se um túnel cai, o tráfego muda sozinho.
- Interconnect não é cifrado por padrão. Cifrar é decisão sua.

## network-connectivity-center
- O hub é o centro. Cada rede, VPN ou Interconnect se liga a ele como um spoke.
- Todos os spokes se enxergam pelo hub, o que o peering comum não faz.
- Na topologia em estrela, você separa quem é centro de quem é ponta.
- Compensa a partir de algumas redes. Para duas, o peering é mais simples.

## cloud-dns
- Zona pública responde para a internet. Zona privada só responde dentro das suas redes.
- Criar a zona não basta: é preciso apontar os servidores de nome no registrador do domínio.
- O mesmo nome pode ter uma resposta dentro e outra fora da empresa.
- Zona de encaminhamento pergunta ao DNS do escritório. Peering pergunta ao DNS de outra VPC.
- Diminua o TTL um dia antes de uma mudança de endereço.

## load-balancing-no-gcp
- Três perguntas resolvem: é HTTP? Vem da internet ou de dentro? Global ou de uma região?
- Application Load Balancer entende HTTP. Network Load Balancer entende TCP e UDP.
- O balanceador global usa um único IP no mundo todo e atende perto do usuário.
- Ele aguenta um pico sem aviso prévio nem aquecimento.
- Evite os modelos clássicos em projetos novos.

## application-load-balancer-do-gcp
- Ele separa o tráfego por domínio, caminho e cabeçalho.
- São cinco peças em fila: regra de encaminhamento, proxy, mapa de URL, serviço de back-end e destino.
- O HTTPS termina nele. O certificado é renovado sozinho.
- Cloud Run entra por um NEG serverless, sem verificação de saúde.
- Tranque o serviço de trás para aceitar só o balanceador.

## network-load-balancer-do-gcp
- Passthrough entrega o pacote intacto, com o IP real do cliente, e não fica no meio.
- Proxy termina a conexão e abre outra até o servidor. Ele aceita só TCP.
- UDP só funciona no passthrough.
- No passthrough interno, um banco próprio ganha um IP fixo na frente das réplicas.

## negs-e-health-checks
- NEG é uma lista de endereços de destino: Pods, serviços do Cloud Run ou até um site externo.
- Health check é a pergunta periódica que decide quem recebe tráfego.
- As perguntas vêm de 35.191.0.0/16 e 130.211.0.0/22. O firewall precisa deixar entrar.
- A rota de saúde responde rápido e não testa o banco.
- O tempo de drenagem deixa os pedidos em andamento terminarem.

## compute-engine
- Compute Engine aluga máquinas virtuais, cobradas por segundo, com mínimo de um minuto.
- Você cuida do sistema: correções, contas, monitoramento e cópias.
- A VM mora em uma zona e cai com ela. Produção pede pelo menos duas, em um grupo.
- Crie sem IP externo, com conta de serviço própria e com Shielded VM ligada.
- Antes de criar uma, pergunte se o Cloud Run não resolve.

## familias-de-maquina-no-gcp
- A letra diz a vocação, o número diz a geração e o sufixo diz o processador.
- E2 é a econômica, N4 é a equilibrada e C4 é a de desempenho constante.
- O final A em N4A e C4A indica Axion, o processador Arm do Google, em geral mais barato por trabalho feito.
- Tipo personalizado deixa escolher vCPU e memória fora do padrão.
- Escolha pela medição de uma semana, e não pelo palpite do primeiro dia.

## imagens-e-startup-script-no-gcp
- A imagem é o molde do disco. A família aponta sempre para a versão mais nova.
- O startup script roda a cada partida, e não só na primeira.
- Metadados são os recados que a VM lê de um endereço interno, inclusive o token dela.
- Segredo nunca vai em metadado nem em script: quem vê a VM lê os dois.
- Para subir rápido, ponha a instalação na imagem, e não no script.

## ssh-e-os-login
- O túnel do IAP leva o SSH até uma VM que só tem IP interno.
- O OS Login troca chaves guardadas na máquina por permissões do IAM.
- Saiu da empresa, perdeu o acesso: não há chave para caçar em cada servidor.
- São necessários dois papéis: um para o túnel e outro para entrar no sistema.
- Se todo dia alguém entra por SSH, falta automação.

## spot-vms-no-gcp
- Spot usa a sobra de capacidade e chega a custar 91 por cento menos.
- O Google pode retomar a máquina a qualquer momento, com até 30 segundos para encerrar.
- Dá para pedir um aviso de 120 segundos na criação da máquina.
- Serve para trabalho que pode parar e recomeçar. Nunca para o único banco.
- Misture tipos de máquina e zonas: quem é flexível é interrompido menos.

## discos-no-compute-engine
- Hyperdisk separa tamanho de velocidade: você escolhe cada um e muda sem parar.
- Persistent Disk é o modelo anterior, em que a velocidade cresce com o tamanho.
- Local SSD é muito rápido e some quando a VM para. Só serve para dado que dá para refazer.
- Disco aumenta com a máquina ligada, e nunca diminui.
- Todo disco já nasce cifrado. Chave própria é uma opção para quem precisa provar controle.

## snapshots-no-gcp
- O snapshot guarda só o que mudou desde o anterior. O primeiro é completo.
- Ele fica fora da zona e sobrevive à exclusão do disco.
- Agende por política e defina quantos dias guardar.
- Instant snapshot é quase imediato, mas mora na mesma zona. Não é backup.
- Cópia que nunca foi restaurada é só uma esperança.

## operacao-de-vms-no-gcp
- O VM Manager aplica correções por agenda e mostra quem está atrasado.
- O Google move a VM de máquina física sem desligar, na maioria dos casos.
- A métrica de memória só aparece depois de instalar o Ops Agent.
- Uma agenda que desliga o ambiente de teste à noite corta mais da metade do custo dele.

## managed-instance-groups
- O MIG cria VMs a partir de um modelo e mantém sempre a quantidade pedida.
- Prefira o regional: ele espalha as máquinas por três zonas.
- Autohealing recria a máquina que está ligada, mas não responde.
- Use uma verificação para o balanceador e outra, mais paciente, para o autohealing.
- O modelo não muda: para alterar, cria-se outro.

## autoscaling-de-migs
- O autoscaler mede um sinal e calcula quantas VMs deixam a média no alvo.
- Com vários sinais, ganha o que pede mais máquinas.
- O tempo de inicialização precisa ser o real, ou ele cria máquinas em excesso.
- A escala prevista aprende o ritmo do dia e se adianta ao pico.
- Para diminuir, ele espera dez minutos e respeita o limite que você puser.

## atualizacoes-de-migs
- Não se atualiza a VM: cria-se outra com o modelo novo e apaga-se a velha.
- max_surge é quantas a mais podem existir. max_unavailable é quantas podem faltar.
- Para não perder capacidade, use zero de falta e algumas a mais.
- Um canário põe a versão nova em poucas máquinas antes das outras.
- Voltar atrás é apontar para o modelo anterior.

## artifact-registry
- Guarda imagens de contêiner e pacotes de npm, Python, Maven, Go e sistemas Linux.
- O endereço diz tudo: região, projeto, repositório, imagem e versão.
- Um repositório remoto guarda cópia do Docker Hub e do npm. Um virtual junta vários em um endereço.
- Políticas de limpeza apagam o que é velho e protegem o que está em uso.
- Tags imutáveis garantem que a versão testada é a que vai para produção.

## seguranca-no-artifact-registry
- Só a esteira escreve. As aplicações apenas leem, e cada uma lê só o seu repositório.
- A varredura automática olha a imagem ao chegar e continua olhando depois.
- A análise contínua vale para imagens baixadas nos últimos 30 dias.
- Imagem menor tem menos peças e, portanto, menos falhas.

## gke
- O Google opera o plano de controle. Você entrega contêineres e regras.
- Um cluster regional tem o plano de controle em três zonas e continua de pé se uma cair.
- Zonal e regional não se convertem: a escolha é feita na criação.
- A gestão custa US$ 0,10 por hora por cluster, com crédito que cobre um cluster zonal ou Autopilot.
- Se o Cloud Run resolve, comece por ele.

## gke-autopilot-ou-standard
- No Autopilot você não vê os nós e paga pelo que os Pods pedem.
- No Standard você monta os node pools e paga pelas máquinas, cheias ou vazias.
- O Autopilot é a recomendação do Google para a maioria dos casos.
- Uma ComputeClass diz que tipo de máquina o Pod aceita, em ordem de preferência.
- Hoje um cluster Standard também pode rodar Pods em modo Autopilot.

## rede-no-gke
- Cada Pod recebe um IP de verdade da VPC, tirado de uma faixa secundária.
- Cada nó reserva um bloco inteiro de IPs, por padrão o dobro do que usa.
- Faixa de Pods pequena demais limita o número de nós. Faça a conta antes.
- O balanceador entrega direto no Pod, sem passar pelo nó.
- Por padrão, todo Pod fala com todo Pod. Feche com Network Policy.

## identidade-no-gke
- A ServiceAccount do Kubernetes vira uma identidade do IAM, sem chave.
- Você dá o papel direto a ela: não precisa mais criar uma conta de serviço do Google.
- Sem isso, todo Pod usa a permissão do nó, a mesma para todos.
- O nome da identidade inclui o namespace e a conta, e vale para todos os clusters do projeto.

## gateway-api-no-gke
- O Gateway descreve a porta, e o HTTPRoute, o caminho até cada serviço.
- O GKE lê os dois e cria um Application Load Balancer de verdade.
- A classe escolhida define o tipo: global, regional ou interno.
- A verificação de saúde do balanceador se configura à parte, na HealthCheckPolicy.
- Um Gateway pode servir vários times, cada um com as próprias rotas.

## escala-no-gke
- O HPA muda quantos Pods existem. O VPA muda o tamanho deles.
- O cluster autoscaler cria nós quando há Pod sem lugar.
- Tudo depende dos requests. Sem eles, ninguém consegue calcular.
- Pod novo pode esperar um ou dois minutos por um nó. Deixe folga para picos.
- HPA e VPA não devem mandar na mesma métrica ao mesmo tempo.

## atualizacoes-do-gke
- O canal define a velocidade: Rapid, Regular, Stable ou Extended.
- A janela define o horário, e a exclusão segura as mudanças em datas críticas.
- O plano de controle é atualizado antes dos nós.
- Nós trocados significam Pods mudando de lugar: réplicas e encerramento limpo são o que evita queda.
- Teste em um cluster que esteja um canal na frente da produção.

## operacao-do-gke
- Logs e métricas do cluster já chegam ao Cloud Logging e ao Cloud Monitoring.
- O Backup for GKE guarda manifestos e volumes juntos, mas não as imagens.
- Com a alocação de custos ligada, a fatura mostra quanto cada namespace gastou.
- O cluster deve ser o espelho do Git, e não o resultado de comandos soltos.

## cloud-run
- Entregue uma imagem que escute a porta da variável PORT. O resto é do Google.
- Escala de zero a centenas de cópias, conforme os pedidos.
- Serviço responde a pedidos, job faz e termina, worker pool fica consumindo uma fila.
- Dê uma conta de serviço própria a cada serviço, com o mínimo de papéis.
- Nada gravado no disco sobrevive: guarde fora.

## revisoes-no-cloud-run
- Cada mudança cria uma revisão, que não se altera mais.
- Publique sem tráfego, teste pelo endereço com tag e só então libere.
- O tráfego se divide em porcentagens entre as revisões.
- Voltar atrás é mudar a porcentagem: leva segundos e não reconstrói nada.

## escala-no-cloud-run
- Concorrência é quantos pedidos uma cópia atende ao mesmo tempo.
- O número de cópias é, por alto, os pedidos simultâneos divididos pela concorrência.
- Cópia nova demora para acordar. Um mínimo de 1 tira a espera do primeiro visitante.
- O máximo de cópias protege o banco e a fatura.
- Na cobrança por pedido, o processador quase para entre um pedido e outro.

## rede-no-cloud-run
- Ingress decide de onde o pedido pode vir. O IAM decide quem pode chamar.
- Entre serviços, quem chama manda um token de identidade.
- Direct VPC egress põe a saída do serviço dentro da sua rede, sem máquina extra.
- Para domínio próprio em produção, use um balanceador na frente.

## cloud-run-jobs
- Um job executa, termina e deixa de custar.
- Uma execução pode ser dividida em até dez mil tarefas, cada uma sabendo o seu número.
- Cada tarefa roda por até sete dias, e o padrão é dez minutos.
- Tarefa que falha é refeita: ela precisa poder rodar duas vezes sem estragar nada.
- Worker pool é para quem fica puxando mensagens sem parar.

## cloud-run-functions
- Você entrega só o código. O Google monta o contêiner e o põe no Cloud Run.
- Há dois tipos: a que responde a um pedido HTTP e a que reage a um evento.
- Eventos podem chegar repetidos. A função precisa dar o mesmo resultado na segunda vez.
- Quando o código cresce ou ganha rotas, um serviço comum do Cloud Run fica mais simples.

## api-gateway-do-gcp
- O arquivo OpenAPI descreve os caminhos, quem pode entrar e quanto cada um pode usar.
- O gateway confere o token ou a chave antes de o pedido chegar ao seu serviço.
- Chave de API identifica o programa que chama. Ela não prova quem é a pessoa.
- Para vender ou gerir muitas APIs, o produto é o Apigee.

## apigee
- É a plataforma do Google para tratar APIs como produto.
- Um proxy fica entre o cliente e o seu sistema, com regras montadas em etapas.
- Um API product junta caminhos e limites em um plano que se oferece ao cliente.
- Custa bem mais que o API Gateway. Só compensa com muitas APIs ou muitos parceiros.

## workflows-do-gcp
- Um workflow é uma lista de passos que chamam serviços, com condições, laços e espera.
- O estado fica guardado: uma execução pode durar até um ano.
- Use a política de repetição certa: uma para o que pode repetir, outra para o que não pode.
- Se um passo falha no meio, desfaça os anteriores com passos de compensação.
- Os dados carregados são pequenos: passe o endereço do arquivo, e não o arquivo.

## cloud-scheduler
- Ele chama um endereço HTTP ou publica no Pub/Sub, no horário do cron.
- Diga o fuso. Sem ele, o horário é UTC.
- A entrega é pelo menos uma vez: em casos raros, o despertador toca duas vezes.
- Ele só dispara. Quem faz o trabalho, e avisa se falhar, é o outro lado.

## batch-no-gcp
- Você descreve o trabalho e as máquinas. O Batch cria, distribui, repete e apaga.
- O serviço não tem preço próprio: paga-se pelas VMs, discos e rede.
- Com Spot, o desconto é grande, e a tarefa precisa aguentar ser interrompida.
- Se cabe no Cloud Run jobs, use ele. O Batch é para máquina grande, GPU ou cluster.

## cloud-storage
- Um bucket guarda objetos, e cada objeto tem nome, conteúdo e metadados.
- O nome do bucket é único no mundo inteiro.
- O local é escolhido na criação: uma região, duas, ou um continente.
- Use sempre acesso uniforme e bloqueio de acesso público.
- Objeto não se edita: grava-se outro por cima.

## classes-e-lifecycle-no-cloud-storage
- Quanto mais fria a classe, mais barato guardar e mais caro ler.
- Todas respondem em milissegundos, até a Archive.
- As frias têm tempo mínimo: apagou antes, paga o período inteiro.
- Regras de ciclo de vida movem e apagam sozinhas.
- Sem saber como os arquivos são lidos, ligue o Autoclass.

## protecao-no-cloud-storage
- Soft delete é a lixeira: vem ligado, por 7 dias, e vale até para o bucket inteiro.
- Versionamento guarda cada versão quando alguém grava por cima.
- Retenção proíbe apagar antes do prazo. Travada, nem o dono consegue.
- Travar uma política não tem volta: teste antes.

## signed-urls-no-cloud-storage
- O link carrega a permissão dentro dele, e vence sozinho.
- O arquivo vai direto do navegador para o bucket, sem passar pela sua API.
- Sem arquivo de chave: a conta de serviço assina pela API do IAM.
- Quem tem o link tem o acesso. Use prazos curtos.
- Arquivo grande pede envio retomável, que continua de onde parou.

## filestore
- É um servidor de arquivos NFS mantido pelo Google.
- Várias VMs e Pods montam a mesma pasta e enxergam as mudanças uns dos outros.
- Paga-se pela capacidade reservada, usada ou não.
- Se o programa puder falar com o Cloud Storage, ele sai muito mais barato.

## storage-transfer-e-backup-dr
- O Storage Transfer copia de outras nuvens, do seu escritório ou entre buckets.
- Ele confere cada arquivo e repete só o que falta.
- O Backup and DR junta as cópias de VMs, discos e bancos em um lugar só.
- No cofre, uma cópia não pode ser alterada nem apagada antes do prazo.

## cloud-cdn
- A CDN se liga no balanceador, com um campo: não há serviço separado para criar.
- O modo padrão guarda sozinho imagens, estilos e scripts.
- Nome de arquivo com hash dispensa limpar o cache.
- Nunca guarde uma página com dados de alguém.
- A taxa de acerto diz se está valendo a pena.

## certificate-manager
- O Google emite e renova o certificado de graça, enquanto a prova de posse existir.
- Prefira a prova por DNS: funciona antes de o site estar no ar e aceita curinga.
- O mapa liga cada domínio ao certificado certo no balanceador global.
- Certificado que não sai de PROVISIONING quase sempre é DNS errado.

## cloud-sql
- É o banco que você já conhece, com instalação, cópias e correções por conta do Google.
- A edição define a velocidade, o tempo de parada e quanto tempo dá para voltar atrás.
- Crie sem IP público e com exclusão protegida.
- O disco cresce sozinho e nunca diminui. Ponha um teto.
- Consulta lenta continua sendo problema seu: índices e SQL não são gerenciados.

## resiliencia-do-cloud-sql
- A alta disponibilidade mantém uma máquina reserva em outra zona, com os mesmos dados.
- Ela não protege de um DELETE errado: a reserva apaga junto.
- A recuperação a um ponto no tempo cria outra instância, como estava naquele segundo.
- A réplica de leitura fica alguns instantes atrás da principal.
- Uma réplica em outra região é o plano para o dia em que a região cair.

## conexoes-no-cloud-sql
- O conector cifra a conexão e confere a permissão no IAM.
- Com o login do IAM, não existe senha de banco para guardar.
- O proxy não cria caminho de rede: ele precisa conseguir alcançar o banco.
- Cada conexão gasta memória do banco. Junte-as em um pool pequeno.
- Cópias da aplicação vezes conexões de cada uma deve caber no limite.

## alloydb
- É compatível com PostgreSQL, com o armazenamento refeito pelo Google.
- As leituras se espalham por um grupo de até vinte nós, sem copiar o disco.
- O motor colunar acelera relatórios em cima dos dados vivos.
- Custa mais que o Cloud SQL. Mude quando o Cloud SQL não der mais conta.

## spanner
- Tem tabelas, SQL e transações, e cresce acrescentando nós.
- Os dados são divididos em fatias que mudam de máquina sozinhas.
- Relógios atômicos permitem dar uma ordem única a tudo, no mundo inteiro.
- Multirregião promete 99,999%, e cada gravação espera a confirmação de outros lugares.
- Transações podem ser refeitas: o código dentro delas não pode ter efeito fora do banco.

## chaves-no-spanner
- A tabela fica guardada na ordem da chave.
- Chave que só cresce, como data ou número sequencial, sobrecarrega uma máquina só.
- Use UUID versão 4, ou inverta os bits da sequência.
- Tabela intercalada guarda os filhos junto do pai, para ler tudo de uma vez.
- Um índice por data tem o mesmo problema da chave por data.

## firestore
- Guarda documentos parecidos com JSON, agrupados em coleções.
- A tela pode escutar uma consulta e ser avisada quando algo muda.
- Na edição Standard, a cobrança é por documento lido, gravado e apagado.
- Modele pela tela que vai ler, e não pela tabela que existiria.
- No aplicativo, quem protege os dados são as regras de segurança.

## bigtable
- Guarda bilhões de linhas e responde em milissegundos.
- Só há um índice, a chave da linha, em ordem alfabética.
- A chave se desenha a partir da pergunta que se vai fazer.
- Nunca comece a chave pela data.
- Entre clusters, a cópia chega com um pequeno atraso.

## memorystore
- É Valkey ou Redis gerenciado pelo Google, dentro da sua rede.
- Para projeto novo, escolha o Valkey.
- Cache é cópia: o sistema precisa funcionar, mais devagar, sem ele.
- Com réplica em outra zona, uma queda dura segundos.
- Quando a memória enche, a política de descarte decide o que sai.

## pub-sub
- Quem publica manda para um tópico e não conhece quem recebe.
- Cada assinatura recebe uma cópia de todas as mensagens.
- Dentro de uma assinatura, os consumidores dividem o trabalho.
- A mensagem só sai quando o consumidor confirma. Sem confirmação, ela volta.
- Uma mensagem pode chegar mais de uma vez. O consumidor precisa aguentar.

## entrega-no-pub-sub
- No pull, o consumidor busca. No push, o Google chama o seu endereço.
- Uma assinatura também pode gravar direto no BigQuery ou no Cloud Storage.
- Configure a espera crescente entre as tentativas.
- Depois de algumas falhas, a mensagem vai para um tópico separado.
- Esse tópico precisa de uma assinatura e de um alerta, ou as mensagens somem.

## ordem-e-repeticao-no-pub-sub
- O normal é entregar pelo menos uma vez, sem garantir a ordem.
- A chave de ordenação põe em ordem só as mensagens com a mesma chave.
- Exatamente uma vez vale para pull, na mesma região, e não cobre quem publica duas vezes.
- Seek volta a assinatura a um horário e entrega de novo.
- Consumidor idempotente resolve quase tudo isso sem configuração especial.

## eventarc
- Ele liga um acontecimento de um serviço do Google a um destino seu.
- O evento chega no formato aberto CloudEvents, por HTTP.
- O Standard faz ligações diretas. O Advanced é um barramento central, com regras.
- Por baixo há Pub/Sub: a entrega é pelo menos uma vez.

## cloud-tasks
- Você cria uma tarefa para um endereço específico, e a fila chama por você.
- A fila controla quantas chamadas saem por segundo e quantas ao mesmo tempo.
- Dá para marcar a hora, até 30 dias à frente.
- Uma tarefa com nome não é criada duas vezes.
- No Pub/Sub, quem publica não sabe quem ouve. Aqui, ele escolhe o destino.

## qual-mensageria-no-gcp
- Fato que interessa a muitos: Pub/Sub.
- Ordem para um destino, com ritmo: Cloud Tasks.
- Acontecimento de um serviço do Google: Eventarc.
- Sequência com começo e fim: Workflows.
- Kafka, só quando já existe Kafka ou se precisa do que é dele.

## padroes-de-eventos-no-gcp
- O outbox grava o evento junto com o dado, e só depois publica.
- O consumidor marca o que já viu, na mesma transação do trabalho.
- O esquema no tópico barra a mensagem com formato errado na entrada.
- Mude o evento só acrescentando campos. Quebra de contrato pede outro tópico.
- Entre projetos, o dono do tópico dá permissão a quem assina.

## cloud-kms
- Tudo no Google Cloud já é cifrado, mesmo sem você fazer nada.
- Com CMEK, a chave é sua: dá para ver quem usa, trocar e desligar.
- A chave não sai do serviço. O que sai é o dado cifrado ou decifrado.
- Destruir uma chave torna ilegível tudo o que ela protegia, para sempre.
- Separe quem administra a chave de quem a usa.

## secret-manager-do-gcp
- Um segredo tem nome, e cada valor guardado é uma versão numerada.
- Dê acesso segredo por segredo, e não ao projeto inteiro.
- Em produção, aponte para o número da versão, e não para latest.
- O serviço avisa que está na hora de trocar. Quem troca é o seu código.
- O melhor segredo é o que não existe: prefira identidade a senha.

## cloud-armor
- Funciona junto do balanceador, antes de o pedido chegar ao serviço.
- As regras são lidas por prioridade, do menor número para o maior.
- As regras prontas barram ataques conhecidos, como injeção de SQL.
- Teste em modo de observação antes de bloquear.
- Se o serviço aceita pedidos por outro caminho, nada disso adianta.

## identity-aware-proxy
- Ele pede login antes de deixar qualquer pedido chegar à aplicação.
- Quem entra é decidido no IAM, por pessoa, grupo e condição.
- Também abre túnel de SSH para VMs sem IP público.
- A aplicação deve conferir a assinatura do cabeçalho que ele manda.

## vpc-service-controls
- O IAM pergunta quem é. O perímetro pergunta de onde vem e para onde vai.
- Dentro da cerca, os serviços conversam. Atravessar exige uma regra.
- Uma credencial roubada não funciona do computador do ladrão.
- Comece sempre no modo de ensaio, por algumas semanas.

## security-command-center
- Ele procura configurações perigosas e comportamento estranho em toda a organização.
- Cada problema encontrado vira um achado, com gravidade e como resolver.
- O nível Standard cobre o básico. O Premium detecta ameaças em andamento.
- Mande os achados graves para onde o time olha, e não só para o painel.
- Achado que se repete pede uma regra que o impeça de nascer.

## cloud-audit-logs
- Mudanças administrativas são sempre gravadas, de graça, por 400 dias.
- Leituras de dados não são gravadas, a não ser que você ligue.
- O registro diz quem, o quê, quando, de onde e se foi permitido.
- Mande uma cópia para um projeto que a equipe do dia a dia não controla.

## sensitive-data-protection
- Ele procura dados pessoais em tabelas, arquivos e textos.
- Conhece mais de cem tipos, inclusive CPF.
- Pode mascarar, trocar por um código ou generalizar o que achar.
- Trocar por código com chave permite cruzar tabelas sem ver o valor.
- Examinar tudo sai caro: comece por amostras.

## binary-authorization
- É a conferência final, na hora em que a imagem vai rodar.
- A regra pode exigir origem, assinatura ou uma lista de permissões.
- A assinatura vale para o digest, a impressão digital da imagem.
- Comece só registrando e depois passe a bloquear.
- Existe uma saída de emergência, e o uso dela fica registrado.

## resposta-a-incidentes-no-gcp
- Primeiro, corte o acesso. Não apague nada ainda.
- Desative a chave em vez de excluir: o identificador ajuda a investigar.
- Fotografe os discos antes de desligar as máquinas.
- Procure o que o invasor criou para voltar depois.
- O roteiro se escreve e se ensaia em um dia calmo.

## cloud-monitoring
- As métricas dos serviços do Google chegam sozinhas, sem instalar nada.
- Memória e disco de uma VM só aparecem com o Ops Agent.
- As consultas podem ser escritas em PromQL, o mesmo do Prometheus.
- Uma verificação de disponibilidade testa o site de fora, de vários lugares.
- Um projeto central pode enxergar as métricas de todos os outros.

## alertas-no-gcp
- Alerte pelo que o cliente sente, e não por todo número que sobe.
- Todo alerta precisa de uma ação. Sem ação, é um relatório.
- Escreva no próprio alerta o que verificar primeiro.
- A falta de dados também é um sinal, e pede um alerta próprio.
- Separe o que acorda alguém do que espera a manhã.

## slo-no-gcp
- O SLI é a medida, o SLO é a meta e o orçamento de erro é o que sobra.
- 99,9% em 30 dias permite cerca de 43 minutos de falha.
- A velocidade de queima diz se o orçamento acaba em horas ou em semanas.
- Com orçamento sobrando, lance. Sem orçamento, conserte.

## cloud-logging
- O que o contêiner escreve na saída vira registro, sem biblioteca.
- Escreva em JSON, com gravidade e identificadores. Assim dá para filtrar.
- A linguagem de busca filtra por recurso, gravidade, horário e campo.
- Com o Log Analytics, os registros são consultados em SQL.
- O Error Reporting junta mil erros iguais em uma linha só.

## log-router
- Toda entrada passa pelo roteador antes de ser guardada.
- Um sink copia para um bucket de registros, BigQuery, Cloud Storage ou Pub/Sub.
- Uma exclusão evita guardar, e pagar, o que não serve.
- O sink tem uma conta própria, que precisa de permissão no destino.
- Ele só vê o que chega depois de criado.

## cloud-trace
- Um rastro mostra por onde o pedido passou e quanto ficou em cada lugar.
- Use OpenTelemetry e envie por OTLP: serve para qualquer fornecedor.
- O identificador do rastro viaja nos cabeçalhos entre os serviços.
- Amostre: guardar todos os pedidos raramente compensa.
- O Profiler mostra quais funções gastam mais processador e memória.

## diagnostico-no-gcp
- Comece perguntando o que mudou: quase sempre a resposta está ali.
- Se há um caminho de volta, volte primeiro e investigue depois.
- Permissão, cota, rede e saúde explicam a maioria dos erros.
- Confira o painel de saúde do Google antes de virar o sistema do avesso.
- Todo problema resolvido vira um roteiro para o próximo.

## rede-que-nao-fala-no-gcp
- Pergunte primeiro se o nome resolve, depois se a porta abre.
- Tempo esgotado sugere firewall ou rota. Recusa quer dizer que chegou, e ninguém escuta.
- O Connectivity Tests percorre o caminho inteiro e diz onde parou.
- Rede certa e programa parado parecem iguais do lado de fora.

## terraform-state-no-gcp
- Guarde o state em um bucket com versões, nunca no Git.
- O backend gcs trava sozinho: dois apply não rodam juntos.
- O state pode ter senhas em texto puro. Trate o bucket como um cofre.
- Separe por ambiente e por ritmo de mudança.
- O bloco import traz para o código o que foi criado à mão.

## modulos-terraform-no-gcp
- Um módulo esconde vinte recursos atrás de cinco perguntas.
- As decisões de segurança ficam dentro, e não na escolha de quem usa.
- O Google mantém módulos prontos para rede, projetos e GKE.
- Fixe a versão, sempre.
- Só crie um módulo na terceira vez que copiar.

## infrastructure-manager
- Você manda o código, e ele roda o plan e o apply em um ambiente do Google.
- O state fica guardado por ele, uma cópia por revisão.
- A execução usa uma conta de serviço que você escolhe.
- Ele não substitui revisão de código nem a esteira.

## cloud-build
- Cada passo é um contêiner, e todos dividem a mesma pasta de trabalho.
- Um gatilho começa o build a cada push ou pedido de mudança.
- Escolha uma conta de serviço própria, com poucos papéis.
- Um pool privado alcança a sua rede e usa máquinas maiores.
- Ele constrói e testa. Quem cuida da promoção entre ambientes é o Cloud Deploy.

## cloud-deploy
- Um pipeline descreve a ordem dos ambientes: teste, homologação, produção.
- Uma release é a versão congelada, a mesma imagem em todos eles.
- Um alvo pode exigir aprovação humana.
- No canary, uma parte do tráfego prova a versão antes do resto.
- Voltar atrás é um comando, e não uma nova construção.

## github-actions-no-gcp
- O GitHub prova quem é com um token curto, e nenhuma chave existe.
- O job precisa de id-token com permissão de escrita.
- Publique pelo digest, para subir exatamente o que foi testado.
- Suba sem tráfego, teste, e só então vire a chave.
- O plano do Terraform roda com uma identidade que só lê.

## landing-zone-no-gcp
- São as decisões comuns, tomadas uma vez: pessoas, pastas, rede, registros e custo.
- Tudo é código, desde o primeiro dia.
- Comece pequena. Um time só não precisa de quarenta projetos.
- O Google publica um modelo pronto, que serve de referência.
- As regras que impedem valem mais do que o documento que pede.

## platform-engineering-no-gcp
- Uma plataforma é um produto, e os clientes são os outros times.
- O caminho de ouro leva do zero à produção em minutos, já seguro.
- A fábrica cria projetos iguais a partir de um arquivo pequeno.
- Com GitOps, o Git diz como o cluster deve ser, e ele se corrige sozinho.
- Ninguém é obrigado a usar o asfalto, mas ele precisa ser melhor que a terra.

## bigquery
- É um banco para perguntas sobre muitos dados, e não para o carrinho da loja.
- Não há servidor para dimensionar: guarda-se de um lado e calcula-se do outro.
- Os dados ficam em colunas, e a consulta lê só as que você pediu.
- Projeto, conjunto de dados e tabela: o endereço tem três partes.
- A região do conjunto de dados não muda depois.

## particao-e-cluster-no-bigquery
- A partição separa a tabela em pedaços, quase sempre por dia.
- O cluster ordena dentro de cada pedaço, por até quatro colunas.
- Filtre pela coluna da partição, sem função em volta dela.
- Exija o filtro na tabela, para ninguém ler tudo sem querer.
- Uma visão materializada guarda a resposta pronta e a mantém em dia.

## custo-do-bigquery
- Sob demanda, paga-se pelos bytes lidos. O primeiro TiB do mês é de graça.
- Por capacidade, paga-se pelos slots usados, por segundo.
- Ponha um teto por consulta e uma cota por dia, desde o começo.
- Dado parado por 90 dias custa metade, sem fazer nada.
- O próprio BigQuery sabe quem gastou: basta perguntar.

## seguranca-no-bigquery
- Ler os dados e rodar consultas são duas permissões diferentes.
- A visão autorizada mostra um resultado sem dar acesso à tabela.
- A política de linha filtra sozinha, conforme quem pergunta.
- A etiqueta de coluna esconde ou mascara dados sensíveis.
- Compartilhar não copia: o outro lado consulta no lugar.

## dataflow
- É o serviço que roda programas escritos em Apache Beam.
- O mesmo código serve para um arquivo parado e para eventos sem fim.
- Janelas dizem de que intervalo é o total. A marca-d'água diz quando fechar.
- Ele aumenta e diminui as máquinas sozinho.
- Para só levar eventos ao BigQuery, uma assinatura do Pub/Sub basta.

## dataproc
- É Spark e Hadoop administrados, hoje chamado de Managed Service for Apache Spark.
- No modo sem servidor, você envia o programa e não vê cluster nenhum.
- Se criar um cluster, faça um por tarefa e mande apagar no fim.
- Os dados ficam no Cloud Storage, e não nos discos do cluster.
- Para um projeto novo sem Spark, comece pelo SQL do BigQuery.

## cloud-composer
- É o Apache Airflow administrado, hoje chamado de Managed Airflow.
- Um DAG descreve as tarefas e quem depende de quem.
- O maestro só chama os outros. O trabalho pesado fica fora dele.
- Toda tarefa precisa poder rodar duas vezes sem estragar nada.
- O ambiente custa o mês inteiro. Para três passos, use Workflows.

## datastream-e-dataform
- O Datastream lê o diário do banco e repete cada mudança no BigQuery.
- O banco de origem quase não sente, porque ninguém consulta as tabelas.
- O Dataform organiza as transformações em SQL, com ordem, teste e Git.
- Guarde o dado bruto intocado e construa as tabelas limpas a partir dele.

## governanca-de-dados-no-gcp
- O catálogo responde que tabela usar e quem é o dono dela.
- A linhagem mostra de onde um número veio e o que quebra se mudar.
- As regras de qualidade rodam sozinhas e avisam antes do relatório.
- Tabelas em formato aberto podem morar no Cloud Storage e ser lidas por vários motores.
- O Dataplex hoje se chama Knowledge Catalog.

## vertex-ai
- O nome mudou em 2026, mas as APIs e os comandos ainda dizem aiplatform.
- Comece pelo modelo pronto. Treinar o seu é o último passo.
- O Model Garden reúne modelos do Google, de parceiros e abertos.
- Modelo por API cobra por uso. Modelo em endpoint cobra por hora ligada.
- Para previsões simples sobre tabelas, o BigQuery treina com SQL.

## gemini-na-vertex-ai
- A chamada usa a identidade do programa, e não uma chave de API.
- Peça a resposta em um formato fixo e confira antes de usar.
- Cobra-se pelo que entra, pelo que sai e pelo que ele pensa.
- O começo repetido do pedido sai bem mais barato.
- O nome do modelo é configuração: versões são aposentadas.

## rag-no-gcp
- O RAG procura os trechos certos e os entrega ao modelo com a pergunta.
- Um embedding transforma o sentido de um texto em números.
- Comece com o PostgreSQL que você já tem, usando pgvector.
- Se a resposta está ruim, olhe primeiro os trechos encontrados.
- Filtre pela permissão de quem pergunta, antes de buscar.

## mlops-na-vertex-ai
- Um modelo piora com o tempo, porque o mundo muda e ele não.
- O pipeline repete o treino com os mesmos passos, do dado à publicação.
- O registro guarda cada versão com a origem dela.
- Publique a versão nova para uma parte do tráfego.
- Vigie os dados que entram, e não só o tempo de resposta.

## seguranca-de-ia-no-gcp
- Todo texto que o modelo lê pode conter ordens de um estranho.
- O filtro ajuda, mas o que protege é o que o agente não consegue fazer.
- Dê ao agente a permissão de quem está usando, e não uma maior.
- Ação que gasta, apaga ou envia pede a confirmação de uma pessoa.
- Limite tokens e chamadas: o abuso também chega pela fatura.

## alta-disponibilidade-no-gcp
- Uma peça de cada, em uma zona só, significa que a zona decide por você.
- Três zonas com folga continuam atendendo quando uma some.
- A corrente é tão forte quanto o elo mais fraco, e as chances se multiplicam.
- Muitos serviços já são regionais: basta não escolher a versão de uma zona.
- Alta disponibilidade cobre a queda de uma peça, e não o erro humano.

## recuperacao-de-desastre-no-gcp
- RPO é quanto dado se aceita perder. RTO é quanto tempo se aceita parar.
- Quem define os dois é o negócio, com o preço ao lado.
- Do backup guardado à região quente, cada degrau custa mais.
- Guarde uma cópia em outro projeto, que o invasor não alcance.
- Plano que nunca foi ensaiado é uma esperança.

## teste-de-falhas-no-gcp
- Falhar de propósito, em hora marcada, mostra o que o desenho esconde.
- Escreva o que espera que aconteça antes de começar.
- Comece no ambiente de teste, com um botão de parar.
- Restaurar um backup é o primeiro teste, e o mais útil.

## custos-no-gcp
- Um orçamento avisa, e não desliga nada.
- Exporte a cobrança para o BigQuery no primeiro dia: o passado quase todo não vem depois.
- Projeto e label respondem de quem é cada gasto.
- Acompanhe o custo por pedido, e não só o total.
- Quem cria o recurso precisa enxergar o preço dele.

## descontos-no-gcp
- Primeiro arrume o tamanho. Só depois assuma um compromisso.
- O compromisso de recurso é mais barato e mais preso.
- O flexível vale para Compute Engine, GKE e Cloud Run, em qualquer região.
- O desconto por uso contínuo é automático, e só nas famílias antigas.
- Compromisso não se cancela: comece cobrindo a base, e não o pico.

## otimizacao-de-custos-no-gcp
- Comece pelo que está ligado sem uso: é dinheiro sem nenhum risco.
- O Recommender aponta máquinas paradas e grandes demais.
- Olhe a memória também, e não só o processador.
- Ambiente de teste desligado à noite custa cerca de um terço.
- Automatize a limpeza, ou o lixo volta em três meses.

## tres-camadas-no-gcp
- São três partes: quem recebe, quem decide e quem guarda.
- Só o balanceador tem endereço público.
- Cada camada fala apenas com a vizinha.
- A camada do meio não guarda nada, e por isso pode crescer e sumir.
- Para um sistema novo, o Cloud Run faz o meio com menos trabalho.

## microsservicos-e-serverless-no-gcp
- Cada serviço tem um dono, um banco e uma publicação própria.
- O que o cliente espera é uma chamada. O resto é um evento.
- A identidade diz quem pode chamar quem, sem senha.
- Serverless combina com tráfego irregular e time pequeno.
- Comece com um sistema só, bem dividido por dentro.

## saas-multi-tenant-no-gcp
- Decida o que cada cliente divide: tudo, o banco ou nada.
- Dividir tudo é barato. Separar tudo é seguro e trabalhoso.
- O filtro por cliente mora no banco, e não na memória do programador.
- Limite cada cliente, para um não derrubar os outros.
- Saiba quanto custa cada cliente antes de dar desconto.

## dados-em-tempo-real-no-gcp
- O Pub/Sub recebe, e separa quem produz de quem consome.
- Quase todo tempo real é, na verdade, um minuto de atraso.
- Um caminho responde agora, e outro guarda tudo para depois.
- Guarde o evento bruto: é a única forma de refazer a conta.
- Evento tem formato combinado, versão e identificador.

## nuvem-hibrida-no-gcp
- Híbrido liga o seu datacenter à nuvem. Multicloud usa mais de uma nuvem.
- Tenha um motivo claro: lei, distância, investimento feito ou transição.
- Rede, nomes e identidade precisam funcionar dos dois lados antes do resto.
- Não ponha uma conversa de cem idas e voltas em cima da ponte.
- Uma migração precisa de data para acabar.

## servidores-de-jogos-no-gke
- Uma partida guarda estado na memória e não pode ser desligada no meio.
- O Agones ensina o Kubernetes a entender o que é uma partida.
- O jogador fala direto com o servidor, por UDP, sem balanceador.
- Mantenha partidas de sobra prontas, para ninguém esperar.
- A região perto do jogador vale mais que a máquina mais forte.

## lab-shared-vpc-no-gcp
- A rede mora em um projeto, e a máquina, em outro.
- O papel de uso é dado em uma sub-rede, e não na rede inteira.
- Sem IP público, a entrada é pelo IAP, e a saída, pelo NAT.
- Provar que algo está bloqueado vale tanto quanto provar que funciona.

## lab-mig-no-gcp
- As máquinas nascem de um molde, em zonas diferentes, sem IP público.
- O teste de saúde decide quem recebe tráfego e quem é refeita.
- Sob carga, o grupo cresce. Sem carga, ele espera antes de encolher.
- Trocar o molde troca as máquinas aos poucos.

## lab-cloud-run-no-gcp
- A API aceita e responde na hora. O trabalho pesado vai por mensagem.
- O Pub/Sub chama o trabalhador, e prova quem é com um token.
- O banco reconhece a conta de serviço, sem senha.
- A mesma mensagem duas vezes não pode gravar dois pedidos.
- O que sempre falha vai para uma fila separada.

## lab-gke-no-gcp
- No Autopilot, você descreve os Pods e não vê as máquinas.
- O Pod acessa um bucket pela própria identidade, sem chave.
- A Gateway API cria o balanceador a partir de um YAML.
- Mudar dois números na rota faz uma publicação aos poucos.
- Pedir recurso demais é o que encarece a conta.

## projeto-final-gcp
- Um sistema pequeno e completo vale mais que dez pela metade.
- Tudo em código: destruir e recriar precisa funcionar.
- Registre por que decidiu, e não só o que fez.
- Termine provocando falhas e mostrando os números.

## cheat-sheet-gcloud
- Confira a conta e o projeto antes de qualquer comando que muda algo.
- O filter escolhe as linhas, e o format escolhe as colunas.
- Os comandos list e describe são seguros. O delete pede calma.

## cheat-sheet-terraform-gcp
- plan antes de apply, sempre lendo o que será destruído.
- iam_member acrescenta. iam_binding e iam_policy substituem.
- Nome de projeto e de bucket é único no mundo inteiro.
- Ligue a API do serviço antes de criar o recurso.

## gcp-para-quem-vem-da-aws
- Quase todo serviço tem um par. O que muda é como tudo se organiza.
- Projeto é parecido com conta, só que mais leve: tenha muitos.
- A VPC é global, e a sub-rede é da região, e não da zona.
- Permissão se dá no recurso ou acima dele, e desce.
- A conta de serviço é a role, e também um usuário.

## lanche-no-estadio-com-gcp
- O intervalo do jogo dura quinze minutos, e quase todo o movimento do dia cabe nele.
- O pedido é anotado em poucos milésimos. Cobrar e avisar o balcão acontecem depois.
- Na mesma carga, a versão ingênua recusou mais de um quarto dos pedidos, e a do projeto, nenhum.
- Tudo roda no seu computador, sem conta no Google Cloud e sem gastar nada.

## lanche-no-estadio-com-gcp-arquitetura
- O domínio diz quais mudanças um pedido aceita, e não importa nada de fora.
- Cada mudança gera um evento numerado, e esse número resolve metade dos problemas.
- A mesma imagem vira API, trabalhador ou painel conforme uma variável.
- Um teste reprova quem trouxer o Google Cloud para dentro das regras.

## lanche-no-estadio-com-gcp-pedido-e-aviso
- O celular sorteia o número do pedido, e por isso pode repetir o envio sem medo.
- O pedido e o evento entram no banco juntos, ou não entra nenhum.
- O Eventarc percebe o evento novo e chama o trabalhador, sem ninguém ficar perguntando.
- Três índices desligados evitam um limite escondido de 500 gravações por segundo.

## lanche-no-estadio-com-gcp-painel
- A versão do pedido diz se a notícia é nova, repetida ou atrasada.
- Pedido entregue deixa uma marca, para não voltar à tela como fantasma.
- As novidades de meio segundo viram uma gravação só.
- A mensagem só é confirmada depois que o lote dela foi gravado.

## lanche-no-estadio-com-gcp-cobranca
- A fila guarda o acumulado e solta as cobranças no ritmo que o parceiro aceita.
- Cada cobrança leva o número do pedido como chave, e repetir não cobra de novo.
- Depois da última tentativa, o pedido fica em dúvida, e uma pessoa decide.
- O mesmo cliente do Google fala com a fila de verdade e com a do laboratório.

## lanche-no-estadio-com-gcp-medicao
- A versão ingênua recusou 27 em cada 100 pedidos. A do projeto aceitou todos.
- A resposta caiu de 129 para 3 a 5 milésimos, porque deixou de esperar a cobrança.
- Os lotes reduziram as gravações do painel a menos de um terço, e atrasaram a tela em 300 milésimos.
- Pela tabela de preços, um jogo inteiro custa poucos dólares, e a conta está aberta no texto.

## lanche-no-estadio-com-gcp-infraestrutura
- Um arquivo descreve os dois serviços e o painel, e outro, as permissões.
- Fora dos dias de jogo, nenhuma cópia fica ligada.
- Cada programa tem a própria conta, e só o trabalhador pode criar cobranças.
- Os testes usam um provedor simulado e não criam nada no Google Cloud.

## lanche-no-estadio-com-gcp-testes-e-entrega
- Doze testes de regra rodam em menos de um segundo, sem emulador.
- Dois testes usam os emuladores, e um deles mata o trabalhador e o painel no meio.
- Sessenta pedidos entraram durante a queda, e as cobranças foram sessenta.
- A versão nova recebe uma parte pequena do público antes de receber todo mundo.
