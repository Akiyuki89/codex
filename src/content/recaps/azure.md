## o-que-e-azure
- O Azure aluga infraestrutura pela internet: você cria em minutos, paga pelo uso e apaga quando quiser.
- IaaS entrega a máquina, PaaS entrega a plataforma pronta e SaaS entrega o programa pronto.
- Serverless é PaaS que some quando ninguém usa: sem uso, sem cobrança de computação.
- Quanto mais pronto o serviço, menos trabalho para o time e menos controle sobre os detalhes.
- Comece pelo mais pronto que resolve o problema. Desça um degrau só quando faltar controle.

## responsabilidade-compartilhada-no-azure
- A Microsoft cuida da nuvem: prédio, energia, rede física e máquinas.
- Você cuida do que coloca nela: dados, contas, permissões e configuração, em qualquer modelo.
- Em VMs, o sistema operacional também é seu, com atualizações e firewall.
- Redundância não é backup: um DELETE errado é copiado para todas as réplicas.

## regioes-e-zonas-do-azure
- Região é uma cidade com datacenters. Zona é um grupo de datacenters com energia e rede próprias dentro dela.
- Recurso zonal fica em uma zona que você escolhe. Recurso com redundância de zona se espalha sozinho.
- Brazil South tem três zonas e faz par com South Central US, nos Estados Unidos.
- Escolha a região por lei, latência, serviços disponíveis e preço, nessa ordem.

## cotas-do-azure
- Cota é o teto que a sua assinatura pode usar em cada região. O aumento é pedido pelo portal.
- Cota de vCPU vale por família de VM e por região, além de um total regional.
- Ter cota não garante que haja máquina livre: isso é capacidade, e quem garante é a reserva.
- Peça o aumento semanas antes do lançamento, não durante.

## primeiros-passos-no-azure
- A conta gratuita dá 200 dólares por 30 dias, um conjunto de serviços por 12 meses e alguns sempre gratuitos.
- Antes de criar qualquer coisa, ligue o MFA e crie um orçamento com alerta por e-mail.
- Orçamento avisa, mas não corta. Quem para o gasto é você, apagando o que não usa.
- Coloque os estudos em um resource group só e apague o grupo inteiro no fim.

## azure-cli-e-powershell
- Portal, CLI, PowerShell, SDK e Terraform falam com a mesma API, o Azure Resource Manager.
- Todo recurso tem um Resource ID, que é o endereço completo dele, da assinatura até o nome.
- A opção query filtra a resposta com JMESPath, e output muda o formato.
- Confira a assinatura ativa antes de qualquer comando que cria ou apaga.

## terraform-no-azure
- O provider azurerm traduz o seu código em chamadas à API do Azure.
- O bloco features é obrigatório, mesmo vazio, e a assinatura precisa ser informada.
- A partir da versão 5, o provider não registra serviços sozinho: liste os que você usa.
- Leia o plan inteiro. Sinal de menos em verde não existe: menos quer dizer apagar.
- Fixe a versão do provider e versione o arquivo de lock.

## azure-service-health
- A página pública de status mostra os grandes incidentes. O Service Health mostra o que afeta a sua assinatura.
- Ele avisa sobre quatro coisas: incidentes, manutenções, recomendações de saúde e segurança.
- Aposentadorias de serviço chegam por ele, com meses de antecedência.
- Crie um alerta por código: ninguém abre essa tela por hábito.

## azure-well-architected
- São cinco pilares: confiabilidade, segurança, custo, excelência operacional e desempenho.
- Melhorar um pilar costuma pesar em outro. O trabalho é escolher de propósito.
- A decisão boa vem com o motivo escrito, para ser revista quando o cenário mudar.
- O Architecture Center traz desenhos prontos para comparar com o seu.

## cloud-adoption-framework
- O Well-Architected avalia um sistema. O Cloud Adoption Framework organiza a empresa.
- Ele vai da estratégia à operação, passando por plano, preparação, adoção, governança e segurança.
- Landing zone é o terreno preparado: rede, identidade, políticas e custo prontos antes da obra.
- Defina o padrão de nomes no começo: quase nenhum recurso pode ser renomeado.

## hierarquia-do-azure
- Do maior para o menor: tenant, grupo de gerenciamento, assinatura, resource group e recurso.
- Permissões e políticas descem: o que vale em cima vale em tudo embaixo.
- A assinatura é a fronteira de cobrança, de cotas e de isolamento.
- Separe produção e desenvolvimento em assinaturas diferentes desde o começo.

## resource-groups
- Um recurso fica em exatamente um resource group. Grupos não têm grupos dentro.
- Junte o que nasce, muda e morre junto. Não agrupe por tipo de recurso.
- Apagar o grupo apaga tudo dentro dele, sem lixeira para a maioria dos serviços.
- A região do grupo é só onde ficam os metadados. Os recursos podem estar em outras.

## azure-resource-manager
- Todo pedido passa pelo Resource Manager, que confere identidade, permissão, política e cadeado.
- Resource provider é o especialista de cada família, como Microsoft.Compute ou Microsoft.Storage.
- Plano de controle mexe no recurso. Plano de dados mexe no conteúdo dele. São permissões diferentes.
- Um provedor precisa estar registrado na assinatura antes do primeiro uso.

## tags-e-locks-no-azure
- Tag é um par de nome e valor. Serve para custo, dono e automação.
- Tags não são herdadas sozinhas: repita no código ou use uma política.
- CanNotDelete impede apagar. ReadOnly impede apagar e alterar, e atrapalha mais do que parece.
- Cadeado vale até para o dono da assinatura. É preciso tirar o cadeado antes.

## microsoft-entra-id
- O Entra ID diz quem você é. O RBAC diz o que você pode fazer nos recursos.
- Pessoas entram com usuário. Programas entram com identidade gerenciada ou service principal.
- Dê permissão a grupos, não a pessoas. Quando alguém muda de time, muda só o grupo.
- Tenha duas contas de emergência, testadas e guardadas fora do caminho comum.

## service-principals
- App registration é a ficha do aplicativo. Service principal é o crachá dele em um tenant.
- É o service principal que recebe permissões, não a ficha.
- Client secret é uma senha que vence e vaza. Prefira federação ou identidade gerenciada.
- Se precisar de segredo, use validade curta, guarde no Key Vault e troque por automação.

## managed-identities
- A identidade gerenciada é uma conta que o Azure cria, guarda e renova para o recurso.
- System-assigned nasce e morre com o recurso. User-assigned vive sozinha e pode ser compartilhada.
- Ela só diz quem é. Ainda é preciso dar a permissão no recurso de destino.
- No código, DefaultAzureCredential funciona na sua máquina e no Azure sem mudar nada.

## azure-rbac
- Toda permissão tem três partes: quem, qual papel e em qual escopo.
- O escopo desce. Permissão na assinatura vale para todos os recursos dela.
- As permissões se somam. Um Reader embaixo não reduz um Owner em cima.
- Papéis de dados são separados: Owner não lê o conteúdo de um blob.

## conditional-access-e-mfa
- MFA exige uma segunda prova além da senha. Passkey e chave física resistem a phishing.
- A Microsoft já exige MFA para criar, mudar e apagar recursos no Azure, inclusive pela CLI.
- Conditional Access combina quem, onde, qual aplicativo e qual risco para decidir o que exigir.
- Teste em modo de relatório e deixe as contas de emergência de fora, para não se trancar.

## privileged-identity-management
- Com PIM, a pessoa é elegível a um papel e o ativa por algumas horas, quando precisa.
- A ativação pode exigir MFA, justificativa, número de chamado e aprovação.
- Access review pergunta de tempos em tempos se cada acesso ainda faz sentido.
- Exige licença Entra ID P2 ou Entra ID Governance.

## workload-identity-federation
- O Azure passa a confiar em tokens de outro emissor, como o GitHub ou um cluster Kubernetes.
- A confiança é uma tripla: issuer, subject e audience precisam bater exatamente.
- Cada identidade aceita até 20 credenciais federadas.
- Um subject aberto demais deixa qualquer branch publicar em produção.

## azure-policy
- RBAC controla quem pode agir. Policy controla como o recurso pode ser, venha de quem vier.
- Os efeitos principais são audit, deny, modify e deployIfNotExists.
- Iniciativa é um pacote de políticas atribuído de uma vez.
- Comece com audit, veja o que quebraria e só então mude para deny.

## azure-vnet
- A VNet é uma rede privada em uma região. Ela cobre todas as zonas da região.
- Sub-redes dividem a VNet por função. Cada uma perde 5 endereços para o Azure.
- Duas redes com faixas repetidas não podem ser ligadas. Planeje antes.
- Alguns serviços exigem sub-rede própria, com nome fixo ou delegação.

## rotas-no-azure
- O Azure cria rotas de sistema: dentro da VNet e entre redes ligadas, tudo se encontra.
- Uma rota sua vence a do sistema quando as duas têm a mesma faixa.
- A rota mais específica sempre ganha: /24 vence /16, que vence /0.
- Rota diz o caminho. Quem deixa ou não passar é o NSG ou o firewall.

## nat-gateway-no-azure
- VNets novas já nascem com sub-redes privadas: sem método de saída, a VM não alcança a internet.
- NAT Gateway é a saída recomendada: muitos recursos privados, um IP fixo.
- Ele só deixa sair. Ninguém de fora inicia conexão por ele.
- O modelo StandardV2 cobre várias zonas. O Standard fica preso a uma.

## network-security-groups
- NSG é uma lista de regras de permitir ou negar, lidas do menor número para o maior.
- A primeira regra que combina decide. As outras nem são lidas.
- Por padrão, a VNet inteira conversa entre si e tudo sai para a internet.
- Service tags e ASGs trocam listas de IP por nomes.

## azure-firewall
- NSG filtra por IP e porta em cada sub-rede. O Firewall filtra por nome de site, em um ponto central.
- Ele só vê o tráfego que uma rota mandar para ele.
- São três modelos: Basic, Standard e Premium, que abre o TLS e detecta ataques.
- O Standard custa cerca de 900 dólares por mês antes do primeiro byte.

## ddos-protection-no-azure
- Todo o Azure já tem uma defesa básica de rede, sem custo e sem configuração.
- IP Protection cobre um endereço. Network Protection cobre até 100 e soma time de resposta e crédito.
- DDoS Protection atua nas camadas 3 e 4. Para enxurrada de HTTP, quem defende é o WAF.
- Quanto menos IPs públicos você tiver, menos há para atacar.

## vnet-flow-logs
- Flow logs registram conexões, não o conteúdo delas.
- Os flow logs de NSG saem de linha em setembro de 2027 e já não podem ser criados. Use os de VNet.
- Os arquivos vão para uma conta de Storage. O Traffic Analytics os transforma em consulta.
- Defina retenção curta no bruto: o volume cresce rápido.

## vnet-peering
- Peering liga duas VNets pela rede da Microsoft, sem internet e sem gateway.
- Ele é criado dos dois lados. Um lado só fica em estado Initiated e não funciona.
- Não é transitivo: se A fala com B e B fala com C, A não fala com C.
- As faixas de IP não podem se repetir.

## private-endpoint
- O private endpoint é um IP da sua sub-rede que leva a um serviço do Azure.
- Ele só protege se você também desligar o acesso público do serviço.
- Metade do trabalho é DNS: o nome precisa apontar para o IP privado.
- Service endpoint é gratuito e mais simples, mas o serviço continua com IP público.

## hub-and-spoke-no-azure
- O hub guarda o que é compartilhado: firewall, VPN, DNS e Bastion.
- Cada sistema fica no próprio spoke, ligado ao hub por peering.
- Um spoke só fala com outro passando pelo hub, onde há controle e registro.
- Para um sistema só, uma VNet simples basta.

## vpn-gateway-e-expressroute
- VPN Gateway cria um túnel cifrado sobre a internet. Fica pronto no mesmo dia.
- ExpressRoute é um circuito privado contratado com um provedor. É estável, caro e demorado.
- BGP troca as rotas sozinho entre os dois lados, sem lista manual.
- Use os modelos com AZ no nome: os sem zona estão sendo aposentados para novas criações.

## azure-virtual-wan
- A Microsoft cria e opera os hubs, um por região, já ligados entre si.
- No tipo Standard, a comunicação é de qualquer ponto para qualquer ponto.
- Compensa com muitas filiais, regiões ou usuários remotos.
- Você ganha simplicidade e perde parte do controle sobre a rede do hub.

## azure-dns
- Zona pública responde ao mundo. Zona privada responde só às VNets vinculadas.
- O Azure DNS hospeda o domínio, mas não o vende como registrador comum: você aponta os nameservers.
- Alias record segue um recurso do Azure e funciona na raiz do domínio, onde CNAME não pode.
- Baixe o TTL um dia antes de uma mudança grande.

## azure-load-balancer
- Trabalha na camada 4: vê IP e porta, não vê URL nem certificado.
- Quatro peças: entrada, grupo de máquinas, sonda de saúde e regra.
- O tipo Basic foi desligado em setembro de 2025. Use Standard.
- O Standard é fechado: sem um NSG liberando, nada entra.

## application-gateway
- Trabalha na camada 7: decide por domínio e caminho, e termina o TLS.
- É regional e mora na sua VNet, em uma sub-rede só dele.
- A versão 1 foi desligada em abril de 2026. Exemplos antigos não funcionam.
- Para Kubernetes, existe uma versão própria, o Application Gateway for Containers.

## azure-front-door
- É global. O usuário entra pelo ponto da Microsoft mais perto dele.
- Junta CDN, balanceador HTTP entre regiões, certificado grátis e WAF.
- O Premium conecta à origem por Private Link e traz regras prontas de WAF.
- Feche a origem: ela deve aceitar só o seu Front Door.

## traffic-manager
- Ele responde a perguntas de DNS. O tráfego vai direto do usuário ao destino.
- Serve para qualquer protocolo, não só HTTP.
- São seis métodos: prioridade, peso, desempenho, geográfico, múltiplos valores e sub-rede.
- A troca depende do TTL: clientes com resposta guardada demoram a mudar.

## qual-balanceador-no-azure
- Pergunte primeiro se é HTTP. Depois, se é regional ou global.
- HTTP global é Front Door. HTTP regional é Application Gateway.
- Outros protocolos: Load Balancer na região e Traffic Manager entre regiões.
- Eles se combinam: Front Door na frente e um regional atrás é o arranjo mais comum.

## azure-virtual-machines
- Uma VM é um conjunto: máquina, disco do sistema, placa de rede e, se quiser, IP público.
- Parar pelo sistema operacional não para a cobrança. É preciso desalocar.
- Mesmo desalocada, os discos continuam sendo cobrados.
- O sistema operacional é responsabilidade sua: atualização, antivírus e backup.

## tamanhos-de-vm-no-azure
- A letra diz a família: D é equilibrada, E tem memória, F tem processador, B é econômica.
- O número é a quantidade de vCPUs. As letras minúsculas são os extras.
- A série B acumula créditos parada e gasta quando trabalha.
- Meça antes de escolher e revise depois de um mês.

## imagens-e-cloud-init-no-azure
- cloud-init instala na primeira vez que a máquina liga. É simples e demora.
- Uma imagem própria já nasce pronta. É rápida e precisa ser refeita com frequência.
- A Compute Gallery guarda versões da imagem e as copia entre regiões.
- Nunca coloque segredo no cloud-init nem na imagem.

## disponibilidade-de-vms-no-azure
- Uma VM sozinha sempre vai cair um dia, nem que seja por manutenção.
- Zonas espalham por prédios. Availability sets espalham por armários do mesmo prédio.
- Duas VMs em zonas diferentes sobem o compromisso de 99,9% para 99,99%.
- Espalhar máquinas só ajuda se houver algo repartindo o tráfego.

## spot-vms-no-azure
- Spot usa capacidade ociosa e chega a custar 90% menos.
- O Azure pode retirar a máquina com cerca de 30 segundos de aviso.
- Serve para trabalho que pode parar e recomeçar.
- Não serve para banco de dados nem para o único servidor de algo.

## discos-de-vm-no-azure
- Separe o disco do sistema do disco de dados.
- O disco temporário é rápido, gratuito e perde tudo. Nunca guarde dados nele.
- A VM também tem limite de disco: um disco rápido em uma VM pequena continua lento.
- Use encryption at host. O Azure Disk Encryption sai de linha em setembro de 2028.

## azure-bastion
- O Bastion é uma ponte gerenciada: você fala HTTPS com ele, e ele fala SSH ou RDP com a VM.
- As VMs ficam sem IP público.
- Quatro modelos: Developer grátis, Basic, Standard e Premium.
- Do Basic em diante, ele cobra por hora ligado, usando ou não.

## operacao-de-vms-no-azure
- O Update Manager aplica correções em janelas que você define.
- Run Command executa um script sem SSH nem porta aberta.
- Boot diagnostics mostra a tela quando a máquina não liga.
- VM de teste desligada à noite e no fim de semana custa cerca de 70% menos.

## vm-scale-sets
- Você define o molde da VM e quantas quer. O Azure cria, troca e remove.
- O modo Flexible é o recomendado para conjuntos novos.
- Trate as máquinas como descartáveis: nada importante mora dentro delas.
- Com reparo automático, a instância doente é substituída sozinha.

## autoscale-no-azure
- Defina mínimo, máximo e padrão. O máximo protege a conta.
- Crie sempre o par: uma regra para subir e outra para descer.
- Deixe folga entre os dois limites, para não ficar oscilando.
- Pico com hora marcada se resolve com agenda, não com reação.

## reserva-de-capacidade-no-azure
- Capacidade reservada garante a vaga. Reserva de instância garante o desconto.
- Você paga pela vaga desde o primeiro minuto, com ou sem VM nela.
- Cota é permissão. Ela não garante que exista máquina livre.
- Aceitar vários tamanhos e zonas costuma evitar o problema sem custo.

## azure-container-registry
- O ACR guarda imagens de contêiner e pacotes Helm dentro da sua assinatura.
- Mantenha o usuário admin desligado e use identidade com papel de leitura.
- ACR Tasks constrói a imagem na nuvem, sem Docker na sua máquina.
- Defina uma limpeza: imagem velha ocupa espaço e custa.

## seguranca-de-imagens-no-acr
- Três perguntas: tem falha conhecida? Foi você que fez? Alguém trocou?
- O Defender examina as imagens no ACR e continua examinando depois.
- O Docker Content Trust sai do ACR em março de 2028. Use Notary Project.
- Assinar só serve se quem executa conferir a assinatura.

## aks
- A Microsoft opera o control plane. No Standard, os nós são seus. No Automatic, quase tudo é dela.
- AKS Automatic é o ponto de partida recomendado para produção.
- No Standard, separe o grupo de nós do sistema do grupo das aplicações.
- Desligue as contas locais e entre pelo Entra ID.

## redes-no-aks
- Use Azure CNI Overlay: os pods têm faixa própria e não gastam IP da VNet.
- Kubenet sai de linha em março de 2028.
- Cilium acelera a rede e aplica as network policies.
- Um cluster privado não tem o endereço da API na internet.

## identidade-no-aks
- O pod recebe um documento do Kubernetes e o troca por um token do Azure.
- São três ligações: identidade no Azure, conta de serviço no cluster e a confiança entre elas.
- Cada aplicação deve ter a própria identidade, com o mínimo de permissão.
- O antigo aad-pod-identity foi descontinuado.

## armazenamento-no-aks
- Azure Disk é rápido e serve a um nó por vez. Azure Files é compartilhado.
- O disco LRS prende o pod a uma zona. Use ZRS para ele poder mudar.
- A política padrão apaga o disco junto com o pedido de volume.
- Prefira banco gerenciado a banco dentro do cluster.

## ingress-e-gateway-api-no-aks
- O projeto ingress-nginx foi encerrado em março de 2026.
- No AKS, o caminho novo é a Gateway API pelo add-on de application routing.
- O Application Gateway for Containers é a opção com WAF e fora do cluster.
- Quem usava o nginx gerenciado precisa ter migrado até novembro de 2026.

## escala-no-aks
- HPA e KEDA mudam a quantidade de pods. O autoscaler e o NAP mudam a de máquinas.
- O gatilho para criar uma máquina é um pod sem lugar, e não CPU alta.
- Sem requests nos pods, nada disso funciona direito.
- O NAP escolhe o tamanho da máquina sozinho e já vem no Automatic.

## atualizacoes-do-aks
- Cada versão do Kubernetes tem cerca de um ano de suporte.
- Não se pula versão: de 1.35 para 1.37 passa-se por 1.36.
- Canal stable para o Kubernetes e NodeImage semanal para as máquinas.
- PodDisruptionBudget mal configurado trava a atualização.

## operacao-do-aks
- Ligue métricas, logs e Defender já na criação.
- Métricas vão para o Prometheus gerenciado. Logs, para o Log Analytics.
- Diagnose and solve problems no portal acha boa parte dos defeitos.
- O maior desperdício costuma ser request alto demais.

## azure-container-apps
- É a forma mais simples de rodar contêineres em produção no Azure.
- O environment é a vizinhança: apps nele conversam pelo nome e dividem os logs.
- Pode escalar até zero e não custar nada parado.
- Jobs rodam uma tarefa e terminam: por agenda, por evento ou à mão.

## revisoes-e-escala-no-container-apps
- Mudou a imagem ou a configuração do contêiner, nasce uma revisão nova.
- Com várias revisões ativas, o tráfego é dividido por porcentagem.
- Voltar atrás é mudar um número, sem construir de novo.
- Escalar a zero economiza e cobra o preço no primeiro cliente.

## azure-container-instances
- Sobe um contêiner em segundos, sem cluster nem ambiente.
- Cobra por segundo de vCPU e memória.
- Não tem escala automática, balanceador nem troca de versão.
- Bom para tarefas avulsas. Para um serviço, use Container Apps.

## aks-ou-container-apps
- Na dúvida, Container Apps.
- AKS quando você precisa da API do Kubernetes e tem quem cuide dela.
- App Service para site e API tradicionais, com ou sem contêiner.
- O custo maior do AKS não está na fatura: está nas pessoas.

## azure-functions
- Uma função tem um gatilho, que a acorda, e bindings, que trazem e levam dados.
- Ela pode rodar duas vezes para o mesmo evento. Torne o trabalho repetível sem estrago.
- Cada execução é curta e não guarda nada na memória para a próxima.
- Use identidade gerenciada nas conexões, e não connection string.

## planos-do-azure-functions
- Flex Consumption é o padrão para projetos novos.
- O Consumption antigo em Linux acaba em setembro de 2028 e parou no Node 22.
- Always ready elimina a espera inicial, por um custo fixo pequeno.
- O tempo máximo de execução muda conforme o plano.

## durable-functions
- O orquestrador descreve os passos. As activities fazem o trabalho.
- Cada passo concluído é anotado. Se cair, ele continua do último.
- O orquestrador é repetido várias vezes: não use data atual, sorteio nem rede nele.
- Ele pode esperar dias por uma aprovação sem gastar nada.

## azure-app-service
- O plano é a máquina que você paga. Os apps são o que roda nela.
- Vários apps no mesmo plano dividem a mesma máquina, e a mesma lentidão.
- Slots, escala automática e domínio próprio dependem do nível do plano.
- As configurações viram variáveis de ambiente. Segredo fica no Key Vault.

## deployment-slots
- O slot é uma segunda cópia do app, com endereço próprio, no mesmo plano.
- O swap troca os endereços depois de aquecer a versão nova.
- Voltar atrás é fazer o swap de novo.
- Marque como fixas as configurações que pertencem ao ambiente.

## app-service-em-producao
- Mínimo de três instâncias com redundância de zona para produção séria.
- Always On impede que o app durma.
- O certificado gerenciado é gratuito e se renova sozinho.
- Easy Auth põe o login na frente do app sem mudar o código.

## azure-static-web-apps
- Hospeda o resultado do build e o distribui perto dos usuários.
- Cada pull request ganha um endereço de prévia.
- A pasta api vira Azure Functions no mesmo domínio, sem CORS.
- Há os planos Free e Standard. O Dedicated foi desligado em outubro de 2025.

## azure-api-management
- O APIM fica na frente das APIs e aplica regras iguais a todas.
- Tem três partes: o gateway, o painel de gestão e o portal do desenvolvedor.
- Os níveis v2 criam em minutos e custam menos para começar.
- Sem parceiros nem várias APIs, talvez ele seja peso demais.

## politicas-do-api-management
- São quatro momentos: inbound, backend, outbound e on-error.
- rate-limit protege contra rajadas. quota limita o total do mês.
- Valide o token no gateway e, mesmo assim, confira a permissão no serviço.
- Há políticas próprias para IA, que limitam por tokens.

## azure-logic-apps
- Um gatilho, uma sequência de ações e conectores prontos para outros sistemas.
- Consumption cobra por ação. Standard roda em um plano, com rede privada.
- É ótimo para integrar sistemas e ruim para regra de negócio complicada.
- Guarde a definição no Git, como qualquer código.

## azure-storage-account
- A conta reúne Blob, Files, Queue e Table sob um nome único no mundo.
- O tipo e parte das opções são escolhidos na criação e não mudam depois.
- Desligue a chave de acesso e o acesso anônimo. Entre com identidade.
- Contas separadas dão limites, regras e permissões separados.

## azure-blob-storage
- Blob é um arquivo com nome e etiquetas, dentro de um contêiner.
- Não existem pastas de verdade: a barra faz parte do nome.
- Blocos permitem enviar arquivos enormes em pedaços e retomar.
- Deixe o navegador enviar direto ao Blob, e não através do seu servidor.

## camadas-e-ciclo-de-vida-do-blob
- Quanto mais fria a camada, mais barato guardar e mais caro ler.
- Cool, cold e archive têm permanência mínima de 30, 90 e 180 dias.
- Archive fica fora do ar: trazer de volta leva horas.
- Regras de ciclo de vida movem e apagam sozinhas.

## protecao-de-dados-no-blob
- Soft delete é a lixeira. Versionamento é o histórico.
- A imutabilidade impede apagar até para o administrador.
- Cópias em outra região não protegem de erro humano: o erro é copiado.
- Tudo o que é retido ocupa espaço e custa. Defina prazos.

## acesso-ao-blob-com-sas
- SAS é um endereço com permissão e prazo embutidos e assinados.
- Use a user delegation SAS, assinada pela sua identidade, e não pela chave.
- Prazo curto, um arquivo só e a menor permissão possível.
- Quem tem o link tem o acesso. Não o registre em log.

## azure-files
- Azure Files é uma pasta compartilhada por SMB ou NFS.
- Serve para sistemas que só sabem usar caminho de pasta.
- A porta 445 costuma ser bloqueada por provedores. Use rede privada.
- File Sync mantém uma cópia rápida no servidor do escritório.

## azure-managed-disks
- Premium SSD é o padrão para produção. Premium SSD v2 deixa ajustar tamanho e velocidade à parte.
- Nos discos Premium SSD comuns, a velocidade cresce com o tamanho.
- Snapshot incremental guarda só o que mudou.
- Disco solto, sem VM, continua sendo cobrado.

## redundancia-do-azure-storage
- LRS são três cópias no mesmo prédio. ZRS, em três prédios.
- GRS e GZRS mandam cópias a outra região, com alguns minutos de atraso.
- A segunda região só pode ser lida com o prefixo RA.
- Redundância não é backup: o apagamento também é copiado.

## cache-no-azure-front-door
- Só requisições GET são guardadas.
- Quem manda no prazo é o Cache-Control da origem, ou uma regra no Front Door.
- Nome de arquivo com hash dispensa limpeza de cache.
- Nunca guarde uma resposta que pertence a uma pessoa.

## migrar-do-azure-cdn
- O Azure CDN Standard da Microsoft acaba em 30 de setembro de 2027.
- O Front Door clássico acaba antes, em 31 de março de 2027.
- Os dois já não aceitam domínios novos nem certificados gerenciados.
- Baixe o TTL do DNS antes e mantenha os dois no ar durante a troca.

## azure-sql-database
- É o SQL Server gerenciado, um banco por vez, sempre atualizado.
- Serverless pausa quando ninguém usa e acorda na primeira conexão.
- Entre com o Entra ID e desligue o usuário e a senha do SQL.
- Há uma oferta gratuita com 100 mil segundos de vCore por mês.

## opcoes-do-azure-sql
- SQL Database para sistemas novos. Managed Instance para migrar os antigos.
- Elastic pool divide a capacidade entre bancos com picos em horas diferentes.
- Failover group dá um endereço único que segue a região ativa.
- SQL Server em VM só quando nada mais serve.

## azure-database-for-postgresql
- É PostgreSQL de verdade. As ferramentas e os drivers são os mesmos.
- Burstable para testes. General Purpose para produção.
- A escolha entre rede própria e private endpoint é feita na criação.
- Extensões precisam ser liberadas antes do CREATE EXTENSION.

## resiliencia-do-postgresql-no-azure
- Alta disponibilidade salva da máquina. Backup salva do erro humano. Réplica alivia a leitura.
- Restaurar cria um servidor novo. O antigo continua como estava.
- PgBouncer vem embutido na porta 6432, exceto no Burstable.
- Backup em outra região só pode ser escolhido na criação.

## azure-database-for-mysql
- Funciona como o serviço de PostgreSQL: mesmos níveis, backup e réplica.
- MariaDB gerenciado não existe mais no Azure.
- Não há PgBouncer: o controle de conexões fica com a aplicação ou com o ProxySQL.
- Escolha pelo que o seu sistema já usa.

## azure-cosmos-db
- Guarda documentos JSON e responde em milissegundos em qualquer escala.
- Tudo custa Request Units. Ler 1 KB pelo ID custa 1 RU.
- Passou do contratado? A resposta é 429, e o cliente tenta de novo.
- Modele pelas perguntas da aplicação, e não pelas tabelas.

## partition-key-no-cosmos-db
- A chave decide em qual gaveta cada documento mora.
- Boa chave tem muitos valores, espalha as gravações e aparece nas consultas.
- Cada valor da chave guarda no máximo 20 GB.
- Transação só existe entre documentos da mesma partição.

## consistencia-no-cosmos-db
- São cinco níveis, da verdade absoluta à resposta mais rápida.
- Session é o padrão e serve para quase tudo: você vê o que você mesmo gravou.
- Strong e bounded staleness gastam o dobro de RU na leitura.
- Com escrita em várias regiões, conflitos existem e precisam de regra.

## change-feed-do-cosmos-db
- O change feed é a lista ordenada das mudanças de cada partição.
- O gatilho do Azure Functions lê a fita e guarda onde parou.
- Serve para criar visões prontas, avisar outros sistemas e fazer o outbox.
- No modo padrão, só o último valor aparece, e exclusões não.

## azure-managed-redis
- Azure Managed Redis é o serviço atual. O Azure Cache for Redis acaba em setembro de 2028.
- São quatro famílias, conforme a relação entre memória e processador.
- A política de cluster muda como o cliente se conecta.
- Trate o Redis como descartável: ele acelera, e não guarda a verdade.

## cache-aside-no-azure
- Leia do cache. Se não houver, leia do banco e guarde com prazo.
- Ao gravar, atualize o banco e apague a chave do cache.
- Some um tempo aleatório ao prazo, para as chaves não vencerem juntas.
- Se o Redis cair, a aplicação deve continuar, mais lenta.

## azure-service-bus
- Fila: cada mensagem é tratada por um consumidor. Tópico: cada assinatura recebe a sua cópia.
- A mensagem só some quando o consumidor confirma que terminou.
- Standard atende a maioria. Premium dá rede privada e desempenho constante.
- Filtros na assinatura evitam que o consumidor receba o que não quer.

## locks-e-dlq-no-service-bus
- No peek-lock, a mensagem fica reservada enquanto você trabalha.
- O lock vence. Se demorar demais, outro consumidor recebe a mesma mensagem.
- Depois de tantas falhas, ela vai para a dead-letter.
- Dead-letter sem alerta é perda de dados com outro nome.

## sessoes-e-duplicatas-no-service-bus
- Sem sessão, a ordem não é garantida com vários consumidores.
- Com sessão, um consumidor por vez cuida de cada assunto, na ordem.
- A detecção de duplicatas compara o messageId dentro de uma janela de tempo.
- Ela evita envio repetido, e não tratamento repetido.

## azure-event-grid
- O Event Grid empurra avisos pequenos para quem assinou.
- Os serviços do Azure já publicam nele: arquivo criado, segredo vencendo, recurso apagado.
- Ele tenta por até 24 horas e depois descarta, se não houver dead-letter.
- O aviso diz o que aconteceu. Os dados você busca.

## azure-event-hubs
- É um registro contínuo, e não uma fila: ler não apaga.
- Cada grupo de consumidores tem a própria marca de leitura.
- A ordem existe dentro de cada partição, escolhida pela chave.
- Fala o protocolo do Kafka: muda-se o endereço, e o cliente continua.

## qual-mensageria-no-azure
- Service Bus leva trabalho a fazer, e perder uma mensagem é grave.
- Event Grid avisa que algo aconteceu.
- Event Hubs recebe milhões de eventos para analisar.
- Eles se combinam: o aviso cai na fila, e a fila protege o consumidor.

## padroes-de-integracao-no-azure
- Outbox resolve gravar no banco e publicar sem perder nenhum dos dois.
- Inbox resolve receber a mesma mensagem duas vezes.
- Saga desfaz passos já feitos quando um deles falha.
- Contratos mudam acrescentando campos, e nunca renomeando.

## azure-key-vault
- Guarda três coisas: segredos, chaves de criptografia e certificados.
- Cada ambiente e cada sistema merecem o próprio cofre.
- O acesso é por papel do Azure RBAC, e cada leitura fica registrada.
- O melhor segredo é o que não existe: use identidade gerenciada sempre que der.

## chaves-e-managed-hsm
- Tudo no Azure já é cifrado em repouso com chaves da Microsoft.
- Com chave própria, você decide quem usa e pode cortar o acesso.
- Perder a chave é perder os dados. Não há suporte que resolva.
- Managed HSM é um cofre físico dedicado, para exigências fortes.

## waf-no-azure
- O WAF examina requisições HTTP e bloqueia padrões de ataque conhecidos.
- Fica no Front Door, na borda, ou no Application Gateway, na região.
- Comece em modo de detecção, ajuste e só depois bloqueie.
- Ele compra tempo. Não conserta um código inseguro.

## microsoft-entra-external-id
- External ID cuida do cadastro e do login de clientes e parceiros.
- Clientes ficam em um tenant externo, separado do da empresa.
- O Azure AD B2C não aceita clientes novos desde maio de 2025.
- Seu código fala OpenID Connect, como com qualquer provedor.

## zero-trust-no-azure
- Verifique sempre, dê o mínimo e suponha que alguém já entrou.
- A identidade é a nova fronteira. A rede é mais uma camada, e não a única.
- Contenha o estrago: um invasor em um canto não deve chegar aos outros.
- É um caminho em etapas, e não um produto para comprar.

## defender-for-cloud
- A parte gratuita avalia a configuração e dá uma nota.
- Os planos pagos procuram ameaças em cada tipo de recurso.
- Trate a lista pelo risco, e não pela ordem da tela.
- Alerta sem dono e sem e-mail é alerta que ninguém lê.

## microsoft-sentinel
- Reúne registros de identidade, rede, nuvem e outros sistemas.
- Regras em KQL procuram combinações suspeitas e abrem incidentes.
- Playbooks respondem sozinhos ao que é claro.
- O custo cresce com o volume. Escolha o que entra.

## compliance-no-azure
- O certificado da Microsoft cobre a parte dela. A sua continua sendo sua.
- Saiba quais dados pessoais existem, onde estão e por quanto tempo.
- Transforme cada regra em verificação automática.
- Guarde a evidência enquanto trabalha, e não na véspera.

## resposta-a-incidentes-no-azure
- Primeiro contenha, depois investigue, e só então limpe.
- Não apague a máquina invadida: ela é a prova.
- Revogar a sessão importa tanto quanto trocar a senha.
- Ensaie com calma. No dia, ninguém lembra de nada.

## azure-monitor
- Métricas são números baratos e rápidos. Logs são registros detalhados e mais caros.
- Métricas da plataforma já vêm ligadas. Logs de recurso, você precisa ligar.
- O Log Analytics guarda os logs, e você pergunta em KQL.
- Um workspace por ambiente é um bom ponto de partida.

## coleta-no-azure-monitor
- Recursos do Azure enviam por diagnostic settings. VMs enviam por um agente.
- O Azure não vê memória nem disco por dentro da VM sem o agente.
- A regra de coleta diz o que pegar, como filtrar e para onde mandar.
- Filtrar antes de gravar é a economia mais fácil que existe.

## alertas-no-azure
- Uma regra de alerta tem uma condição, um alvo e um grupo de ação.
- Alerte pelo sintoma que o usuário sente, e não por cada causa possível.
- Métrica é rápida e barata. Log serve para perguntas mais complexas.
- Todo alerta precisa de um dono e de um passo a passo.

## kql
- Leia de cima para baixo: cada barra vertical recebe o resultado da anterior.
- Comece sempre filtrando pelo tempo.
- summarize com bin agrupa por intervalo e vira gráfico.
- Prefira has a contains: é bem mais rápido.

## application-insights
- Mostra requisições, chamadas a outros sistemas, exceções e logs juntos.
- A instrumentação atual é feita com OpenTelemetry.
- O mapa de aplicação desenha as dependências sozinho.
- Amostragem reduz a conta. Saiba quanto está sendo descartado.

## custo-de-logs-no-azure
- Você paga principalmente pelo que entra, por GB.
- Descubra a tabela que mais pesa antes de cortar qualquer coisa.
- Tabelas verbosas podem ir para planos mais baratos.
- O teto diário descarta o resto do dia, inclusive na hora do incidente.

## network-watcher
- IP flow verify diz qual regra permite ou nega.
- Next hop mostra para onde o pacote vai de verdade.
- Connection troubleshoot testa o caminho inteiro.
- Siga a ordem: nome, rota, regra, serviço.

## diagnostico-no-azure
- Pergunte primeiro o que mudou.
- Depois, quem é afetado: todos, uma região ou um cliente?
- Volte a versão antes de entender, se isso devolve o serviço.
- Cada código de erro aponta para um lugar diferente.

## slo-no-azure
- SLI é a medida, SLO é a sua meta e SLA é o contrato.
- SLAs em sequência se multiplicam, e o resultado é sempre pior.
- O orçamento de erro diz quando acelerar e quando frear.
- Cem por cento não é meta: é uma conta sem fim.

## bicep
- Bicep descreve recursos do Azure e vira um ARM template.
- Não há arquivo de estado: o próprio Azure é a verdade.
- Recursos novos do Azure aparecem nele no primeiro dia.
- Ele só fala Azure. Para várias nuvens, use Terraform.

## deployment-stacks-e-what-if
- What-if mostra o que seria criado, mudado ou apagado.
- Uma stack sabe quais recursos são dela e limpa os que saíram do arquivo.
- Deny settings impedem mudanças por fora, até de quem é dono.
- Stacks substituem o Azure Blueprints e o modo complete.

## terraform-state-no-azure
- O estado liga o seu código aos recursos reais. Perdê-lo dói.
- Guarde em um Blob com versões, e acesse com identidade.
- O backend trava o arquivo enquanto alguém aplica.
- Um estado por ambiente e por sistema limita o estrago.

## modulos-e-providers-terraform-no-azure
- Um módulo esconde os detalhes e expõe só as decisões.
- azurerm cobre quase tudo. azapi alcança o que ele ainda não tem.
- terraform test com mocks confere a lógica sem tocar no Azure.
- Fixe versões e leia o guia antes de subir a principal.

## azure-devops
- São cinco serviços que funcionam juntos ou separados.
- O nome confunde: ele não faz parte do portal do Azure.
- É comum em empresas grandes com muitos projetos já montados.
- Para começar do zero, o GitHub costuma ser o caminho mais simples.

## azure-pipelines
- A hierarquia é estágio, job e passo.
- Construa uma vez e publique o mesmo pacote em todos os ambientes.
- A aprovação mora no environment, e não no YAML.
- A conexão com o Azure deve usar federação, sem segredo.

## github-actions-no-azure
- O GitHub prova quem é por OIDC, e o Azure devolve um token curto.
- Uma identidade só para ler no PR, outra para aplicar na main.
- O plano aprovado é o plano aplicado: guarde o arquivo.
- Os IDs não são segredos. Senha não existe.

## azure-landing-zones
- É a fundação: hierarquia, identidade, rede, regras e registros.
- Separe as assinaturas da plataforma das assinaturas dos sistemas.
- As regras descem sozinhas para quem chega.
- Comece pequeno e siga a direção, em vez de copiar tudo no primeiro mês.

## platform-engineering-no-azure
- Trate a plataforma como produto, e os times como clientes.
- O caminho pronto deve ser o mais fácil, e não o obrigatório.
- Comece por uma dor real, medida.
- Meça o tempo entre a ideia e o primeiro deploy.

## azure-data-lake-storage
- É uma Storage Account com pastas de verdade ligadas.
- Organize em bronze, prata e ouro: cru, limpo e pronto para usar.
- Guarde em Parquet ou Delta, e não em CSV.
- O papel vence a lista de acesso: dê o menor papel possível.

## azure-data-factory
- Pipelines copiam dados entre mais de noventa tipos de fonte.
- O integration runtime é o caminhão: na nuvem ou dentro da sua rede.
- Traga só o que mudou desde a última vez.
- Reexecutar o mesmo dia não pode duplicar nada.

## azure-databricks
- Spark divide o trabalho entre várias máquinas.
- Delta dá ao lago transações, atualização e volta no tempo.
- O Unity Catalog decide quem vê qual tabela, linha e coluna.
- Você paga a máquina e mais uma taxa do Databricks: desligue o que está parado.

## microsoft-fabric
- Fabric é um produto pronto: sem servidor, sem rede para montar.
- O OneLake é um só lago para a empresa inteira.
- Você compra capacidade, dividida entre todos os usos.
- A partir do F64, quem só lê painéis não precisa de licença Pro.

## azure-synapse-e-power-bi
- O Synapse segue no ar, mas o investimento novo da Microsoft está no Fabric.
- Não comece um projeto novo no Synapse sem um bom motivo.
- O Power BI vale pelo modelo de dados, mais que pelo gráfico.
- Defina cada medida uma vez só, para todos falarem o mesmo número.

## azure-machine-learning
- Use para treinar modelos com os seus dados. Para usar um pronto, vá ao Foundry.
- Registre dados, código e parâmetros de cada experimento.
- Máquina de treino deve ir a zero quando não há trabalho.
- Modelo no ar envelhece: acompanhe a qualidade.

## microsoft-foundry
- Reúne modelos de vários fornecedores atrás do mesmo acesso.
- Entre com identidade gerenciada, sem chave de API.
- O tipo de implantação decide onde o dado é processado.
- Meça tokens, limite a saída e trate o erro 429.

## azure-ai-search
- Busca por palavra e por significado ao mesmo tempo.
- Em RAG, a busca traz os trechos e o modelo responde com base neles.
- A qualidade depende mais do corte dos textos que do modelo.
- Filtre pela permissão do usuário dentro da busca.

## seguranca-de-ia-no-azure
- Todo texto que chega ao modelo pode conter uma ordem escondida.
- Filtro ajuda. Quem protege de verdade é a permissão.
- A saída do modelo é dado não confiável: valide antes de usar.
- Ações que custam caro pedem confirmação de uma pessoa.

## alta-disponibilidade-no-azure
- RTO é quanto tempo até voltar. RPO é quanto dado se pode perder.
- Zonas protegem de quase tudo e custam pouco. Comece por elas.
- Réplica copia o erro na hora. Só o backup volta no tempo.
- Plano nunca testado é só um documento.

## azure-backup
- Réplica não é backup: ela copia o erro também.
- Soft delete e imutabilidade protegem até de quem tem a senha.
- Restaurar é o que importa. Teste todo mês.
- Vários bancos do Azure já têm backup próprio.

## azure-site-recovery
- Replica discos de VMs continuamente para outra região.
- As VMs do outro lado só existem, e só custam, depois da virada.
- O plano de recuperação define a ordem de subida.
- O teste de failover não afeta a produção: faça-o.

## azure-chaos-studio
- Um experimento começa com uma hipótese, e não com uma marreta.
- Comece fora da produção e com uma falha pequena.
- Defina antes o que faz parar o teste.
- Prefira os Workspaces: os experimentos clássicos são o modelo antigo.

## custos-no-azure
- Orçamento avisa, mas não desliga nada.
- Os dados de custo chegam com horas de atraso.
- Sem tags, a conta não tem dono.
- Olhe o custo por pedido ou por cliente, e não só o total.

## reservas-e-savings-plan
- Reserva: desconto maior, presa a um tipo e a uma região.
- Savings plan: desconto menor, vale para quase todo processamento.
- Comprometa só a base que nunca desliga.
- Primeiro ajuste o tamanho, depois compre o desconto.

## otimizacao-de-custos-no-azure
- Apague órfãos: discos soltos, IPs parados e grupos de teste.
- Ambiente de desenvolvimento não trabalha à noite.
- Diminua o tamanho com base em semanas de medida.
- Mudar a arquitetura rende mais que cortar centavos.

## tres-camadas-no-azure
- Uma só entrada pública, na borda.
- Aplicação sem estado, em três zonas.
- Banco, cofre e cache só com endereço privado.
- Comece por aqui, e só complique quando houver motivo.

## microsservicos-e-serverless-no-azure
- Separe quando times diferentes se atrapalham no mesmo código.
- Cada serviço tem os seus próprios dados.
- Prefira eventos a uma corrente de chamadas.
- Sem rastreio distribuído, você fica cego.

## saas-multi-tenant-no-azure
- Decida o isolamento por camada, e não para o sistema inteiro.
- O tenant vem do token, nunca de um campo enviado pelo usuário.
- Carimbos (stamps) limitam o estrago e permitem crescer.
- Meça o custo e o uso por cliente desde o começo.

## dados-em-tempo-real-no-azure
- Pergunte antes se um minuto de atraso faz diferença.
- Event Hubs recebe, e vários leitores usam a mesma corrente.
- Janelas de tempo transformam eventos soltos em respostas.
- Guarde o evento cru: a pergunta de amanhã ainda não existe.

## nuvem-hibrida-no-azure
- Arc põe servidores e clusters de qualquer lugar dentro do Azure.
- Azure Local leva o Azure para o seu prédio, no seu hardware.
- A conexão é VPN ou ExpressRoute, e os endereços não podem se repetir.
- Híbrido permanente custa o dobro de atenção: tenha um motivo.

## servidores-de-jogos-no-azure
- Uma partida mora em um servidor e não pode mudar de lugar no meio.
- PlayFab entrega servidores, contas e salas prontos.
- Agones no AKS dá controle total, com mais trabalho.
- O servidor decide; o cliente apenas pede.

## lab-hub-and-spoke-no-azure
- Peering não passa adiante: A–hub e hub–B não ligam A a B.
- Quem liga as pontas é um roteador no hub e uma rota em cada spoke.
- Next hop mostra o caminho antes e depois.
- Destrua tudo no fim.

## lab-vm-scale-set-no-azure
- O balanceador só manda tráfego para quem responde à sonda.
- O reparo automático troca a instância doente.
- O autoscale reage em minutos, e não em segundos.
- Subir rápido e descer devagar evita a sanfona.

## lab-container-apps-no-azure
- A API aceita e responde na hora. O trabalho pesado vai para a fila.
- O trabalhador fica em zero até chegar mensagem.
- Uma identidade abre a fila, o banco e o registro de imagens.
- Repetir a mesma mensagem não pode duplicar o pedido.

## lab-aks-no-azure
- Duas réplicas e uma sonda já evitam a maioria das quedas.
- O PDB impede que a manutenção leve tudo de uma vez.
- Sem requests, o HPA não sabe calcular nada.
- Teste a falha com tráfego passando.

## projeto-final-azure
- Um sistema pequeno e completo vale mais que dez pela metade.
- Tudo em código: destruir e recriar precisa funcionar.
- Registre por que decidiu, e não só o que fez.
- Termine provocando uma falha e mostrando o que aconteceu.

## cheat-sheet-azure-cli
- Confira a assinatura ativa antes de qualquer comando que muda algo.
- query filtra, output tsv alimenta outro comando.
- Os comandos de olhar são seguros. Os de apagar pedem atenção.

## cheat-sheet-terraform-azure
- plan antes de apply, sempre lendo o que será destruído.
- No azurerm 5, o registro de serviços e a senha compartilhada mudaram.
- Nomes de Storage, cofre e registro são únicos no mundo.

## azure-para-quem-vem-da-aws
- A maioria dos serviços tem par. O que muda é a organização.
- Conta da AWS se parece com assinatura, mas há o grupo de recursos no meio.
- Permissão no Azure é papel mais escopo, e desce pela hierarquia.
- NSG vale na sub-rede e na placa, e tem regra de negar.

## reservas-corporativas-no-azure
- Duas pessoas nunca ficam com a mesma sala no mesmo horário, nem quando clicam juntas.
- Cada reserva é acompanhada por horas ou dias, mesmo que os servidores sejam trocados no caminho.
- Só entra quem tem o crachá da empresa, e o sistema não guarda nenhuma senha.
- Tudo roda no seu computador, sem conta no Azure e sem gastar nada.

## reservas-corporativas-no-azure-arquitetura
- O domínio decide o que é uma reserva válida, sem importar nada.
- Agenda, maestro, calendário e portaria são portas: dizem o que prometem, e não como fazem.
- As regras recebem a hora e os prazos de fora, e por isso um teste vive um dia em um instante.
- Um teste reprova quem trouxer o Azure ou o banco para dentro das regras.

## reservas-corporativas-no-azure-disputa
- Perguntar “está livre?” e depois gravar deixa passar reservas em dobro.
- Uma restrição de exclusão faz o banco recusar períodos que se cruzam na mesma sala.
- Com `on conflict do nothing`, quem perde recebe a resposta sem travar os outros.
- A reserva cancelada continua guardada, e deixa o horário livre.

## reservas-corporativas-no-azure-maestro
- O maestro escreve cada passo em um diário, e outro servidor continua de onde ele parou.
- Enquanto espera, ele não ocupa memória nem servidor.
- O aviso só acorda o maestro. Quem diz a verdade é sempre o banco.
- Um vigia procura, todo minuto, reservas que ficaram sem maestro.

## reservas-corporativas-no-azure-cracha
- O crachá é conferido sem ligar para o Entra ID a cada pedido.
- Assinatura, validade, destino e empresa: se um falhar, a resposta é sempre a mesma.
- Aprovar é um papel dado no Entra ID, e não um campo que a tela manda.
- A aplicação também tem crachá, e com ele abre o banco e o calendário.

## reservas-corporativas-no-azure-medicao
- Perguntar e depois gravar deixou mais de 550 pares de reservas em dobro por rodada.
- Buscar todas as salas em uma pergunta atendeu cerca de cinco vezes mais buscas.
- Seiscentas telas pedindo a grade viraram três consultas ao banco.
- A rede, o Azure e o maestro ficaram fora destas medições.

## reservas-corporativas-no-azure-infraestrutura
- O banco não tem endereço público nem senha: só atende a rede interna e identidades conhecidas.
- O número de cópias da aplicação é limitado pela conta das conexões do banco.
- Quatro testes conferem as decisões sem criar nada no Azure.
- A conta fixa do mês dá perto de US$ 484, e o texto mostra de onde ela vem.

## reservas-corporativas-no-azure-testes-e-entrega
- Catorze testes conferem regras, crachá e banco, quase todos em milésimos.
- Cinco testes usam o Azure Functions de verdade, com os prazos em miniatura.
- Um deles mata o servidor com uma reserva dormindo e outra esquecida, e as duas são cuidadas.
- A lista do fim separa o que testamos do que você precisa conferir no Azure.
