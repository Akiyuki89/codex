## o-que-e-computacao-em-nuvem
- Nuvem é o computador de outra empresa, ligado o dia todo, que você usa pela internet.
- Você paga pelo tempo de uso, cria em minutos e devolve quando não precisa mais.
- IaaS entrega a máquina, PaaS entrega a aplicação no ar, FaaS roda uma função e SaaS é o programa pronto.
- Quanto mais pronto o serviço, menos trabalho e menos controle para você.

## o-que-e-digitalocean
- A DigitalOcean é um provedor de nuvem com menos serviços que as gigantes e preços publicados de forma direta.
- Droplet é o nome que ela dá ao servidor virtual.
- App Platform põe código no ar sem servidor para cuidar, e o DOKS é o Kubernetes gerenciado.
- Há bancos, armazenamento, rede, monitoramento, segurança e IA no mesmo painel.

## regioes-da-digitalocean
- Cada recurso mora num datacenter com um código curto, como nyc3 ou fra1.
- Não há datacenter no Brasil; os da costa leste dos Estados Unidos costumam ser os mais próximos.
- Recursos que conversam muito devem ficar no mesmo datacenter e na mesma VPC.
- Nem todo serviço existe em toda região: confira antes de escolher.

## responsabilidade-na-digitalocean
- A DigitalOcean cuida do prédio, da energia, da rede e da máquina física em todos os serviços.
- No Droplet, tudo de dentro é seu: atualização, firewall, senha e backup.
- Em serviços gerenciados, ela cuida também do sistema e do motor; dados e acessos continuam seus.
- Backup de Droplet vem desligado e precisa ser ligado por você.

## precos-da-digitalocean
- Quase tudo é cobrado por segundo ou por hora, em dólar, com fatura no primeiro dia do mês.
- Droplets de plano fechado têm teto de 672 horas por mês; as configurações v5 não têm teto.
- Droplet desligado continua sendo cobrado, porque a vaga segue reservada.
- O alerta de gasto avisa por e-mail, mas não desliga os recursos.

## digitalocean-ou-outra-nuvem
- As três gigantes têm mais serviços, mais regiões e permissões mais finas.
- A DigitalOcean tem menos peças para aprender e uma fatura mais curta de ler.
- Só as gigantes, entre estas opções, têm datacenter próprio no Brasil.
- A escolha certa depende da equipe e da exigência, e dá para combinar mais de uma.

## primeiros-passos-na-digitalocean
- A conta pede um meio de pagamento válido antes de criar qualquer recurso.
- O primeiro time ganha um crédito de 5 dólares, que vence em 90 dias.
- Antes do primeiro servidor, ligue os dois fatores e crie um alerta de gasto.
- O menu Create, no alto do painel, reúne tudo o que dá para criar.

## times-e-papeis-na-digitalocean
- O time é o dono dos recursos e da fatura; a pessoa entra nele com o próprio login.
- Existem seis papéis prontos, do dono ao que só enxerga.
- O papel personalizado escolhe permissões por tipo de recurso, não por recurso individual.
- Para isolar clientes ou produção, crie outro time; a organização junta as contas numa fatura.

## projetos-e-tags-na-digitalocean
- Projeto é a pasta: cada recurso fica em um só, e ele serve para organizar a vista.
- Tag é a etiqueta: um Droplet pode ter várias, e outros serviços agem por ela.
- Firewall e balanceador alcançam todo Droplet que tiver a tag, inclusive os futuros.
- Projeto não é barreira de segurança nem separa a rede.

## limites-da-digitalocean
- Toda conta tem uma faixa, de 1 a 5, que limita quantos recursos ela cria.
- Na faixa 1 são 3 Droplets, e nenhum com GPU.
- O limite sobe com histórico de pagamento, com pagamento antecipado ou com um pedido.
- O suporte básico é gratuito e responde em inglês, em até 24 horas.

## tokens-da-digitalocean
- O token deixa um programa agir em seu nome, sem a sua senha.
- Ele aparece uma única vez, na criação; perdeu, gere outro.
- Escopos personalizados limitam o que ele faz, no formato recurso e ação.
- Um token por uso, com validade, e nunca dentro do código.

## doctl
- O doctl é o programa oficial de linha de comando da DigitalOcean.
- O login pode ser pelo navegador, com auth login, ou com um token, com auth init.
- Contextos guardam várias contas lado a lado.
- As opções --format e --output json preparam a resposta para scripts.

## api-da-digitalocean
- Painel, doctl e Terraform fazem tudo pela mesma API, em HTTP e JSON.
- O endereço é api.digitalocean.com/v2, com o token no cabeçalho Authorization.
- Há bibliotecas oficiais para Python, Go e TypeScript.
- O limite é de 5.000 pedidos por hora e 250 por minuto, por token.

## terraform-na-digitalocean
- Você descreve os recursos em arquivos, e o Terraform compara com o que existe.
- O provider oficial é digitalocean/digitalocean, e o token vai em variável de ambiente.
- O plan mostra o que vai mudar; o apply muda; o destroy desmonta.
- Trocar certos campos, como a região, apaga e recria o recurso.

## droplets
- Droplet é uma máquina virtual Linux com processador, memória, disco e endereço na internet.
- Você tem poder total nela, e por isso também todo o trabalho de cuidar.
- Desligar não para a cobrança; destruir para, e apaga o disco.
- Se você só quer publicar um código, o App Platform dá menos trabalho.

## tamanhos-de-droplets
- A família Basic divide o processador com vizinhos e serve para quase tudo no começo.
- CPU dedicada custa mais e garante desempenho igual o dia todo.
- As famílias dedicadas mudam a proporção entre processador, memória e disco.
- Comece pequeno, meça por uma semana e só então aumente.

## imagens-de-droplets
- A imagem é o molde do disco: sistema operacional e, às vezes, programas já instalados.
- Ubuntu LTS é a escolha segura para quem começa, pela quantidade de material.
- O Marketplace traz imagens com WordPress, Docker e outros já prontos.
- Você também pode enviar uma imagem Linux própria, de até 100 GB.

## chaves-ssh-na-digitalocean
- A chave tem duas metades: a privada fica com você, e a pública vai para o servidor.
- Cadastre a pública na DigitalOcean antes de criar o Droplet.
- Depois de criado, a chave nova entra pelo terminal, e não pelo painel.
- A chave privada nunca sai do seu computador.

## criar-um-droplet
- Região, imagem, tamanho, rede, chave e nome: são as decisões que importam.
- Marque monitoramento e IPv6 na criação, porque depois dá mais trabalho.
- O doctl com --wait só devolve o terminal quando o servidor está pronto.
- Terraform é o caminho quando você vai criar mais de um, ou de novo.

## cloud-init-na-digitalocean
- O cloud-init lê um texto entregue na criação e configura a máquina no primeiro boot.
- Ele cria usuário, instala pacotes, escreve arquivos e roda comandos.
- O texto não pode ser alterado depois, e só roda na primeira vez.
- Não ponha senha nele: qualquer programa do servidor consegue ler.

## primeiro-acesso-ao-droplet
- Entre por chave, atualize o sistema e crie um usuário comum com sudo.
- Desligue o login por senha e teste em outra janela antes de fechar a primeira.
- Ligue as atualizações de segurança automáticas.
- Firewall na nuvem fora, serviços ouvindo só onde precisam dentro.

## snapshots-na-digitalocean
- Snapshot é uma cópia completa do disco, feita sob pedido e guardada até você apagar.
- Ele serve para voltar atrás, clonar servidores e mudar de região.
- Volumes ligados ao Droplet não entram na foto e precisam de um snapshot próprio.
- Desligue antes de fotografar um servidor com banco de dados.

## backups-de-droplets
- O backup vem desligado; ligue na criação ou depois, sem parar o servidor.
- Há planos por porcentagem do Droplet e planos por GiB, de semanal a cada 4 horas.
- As cópias ficam no mesmo datacenter e não incluem volumes.
- Só confie num backup que você já restaurou.

## redimensionar-droplets
- Redimensionar exige desligar o Droplet por alguns minutos.
- Mudar só CPU e memória tem volta; aumentar o disco não tem.
- Tire um snapshot antes, sempre.
- Um servidor só tem limite: depois dele, o caminho é ter mais servidores.

## recuperar-um-droplet
- Antes de pânico, separe rede, firewall, SSH e servidor desligado.
- O Droplet Console entra pelo navegador, mas usa a porta do SSH.
- O Recovery Console funciona sem rede, como um monitor ligado na máquina.
- O Recovery ISO liga por outro sistema para consertar ou salvar o disco.

## autoscale-pools
- O pool cria e destrói Droplets iguais para manter CPU ou memória perto de uma meta.
- Cada servidor precisa nascer pronto, por cloud-init ou snapshot.
- Nada de importante fica no disco, porque o servidor pode sumir a qualquer hora.
- Junto do balanceador, use a mesma tag nos dois.

## vpc-na-digitalocean
- A VPC é uma rede privada que vive em uma região e não aparece na internet.
- A conversa dentro dela não conta na franquia de tráfego e não custa nada.
- Escolha a faixa de endereços antes: ela não pode cruzar com a de outra rede sua.
- Cluster DOKS e balanceador não trocam de VPC; Droplet muda por snapshot e banco muda nas configurações.

## cloud-firewalls
- O firewall fica antes do Droplet: o que não está permitido nem chega nele.
- Aplique por tag, e todo servidor novo já nasce protegido.
- Libere só 80 e 443 para o mundo, e o SSH só para o seu endereço.
- Existem regras de negar, e elas vencem as de permitir.

## ips-na-digitalocean
- O IP público do Droplet não muda enquanto ele existir, mas some quando ele é destruído.
- O IP reservado é seu: passa de um servidor para outro da mesma região.
- O IP reservado custa quando está parado, sem servidor.
- Ele não é balanceador nem protege sozinho contra queda: alguém precisa trocá-lo de lugar.

## dns-na-digitalocean
- DNS traduz um nome, como quiosque.example.com, no endereço do servidor.
- A DigitalOcean não vende domínio: compre em um registrador e aponte para ela.
- O serviço de DNS é gratuito e tem três servidores de nomes.
- Antes de uma troca, baixe o TTL, para o mundo esquecer o endereço velho mais depressa.

## balanceadores-da-digitalocean
- Ele recebe as visitas em um endereço só e reparte entre os servidores saudáveis.
- O teste de saúde decide quem recebe visita: aponte para uma página que teste de verdade.
- O regional distribui dentro de uma região; o global, entre regiões.
- Ele não escolhe o destino pelo caminho da URL: para isso, use Nginx, App Platform ou Gateway API.

## certificados-na-digitalocean
- O certificado prova que o site é seu e permite cifrar a conversa.
- No App Platform ele vem pronto; no balanceador e na CDN, a DigitalOcean emite e renova.
- No Droplet sem balanceador, a emissão e a renovação são por sua conta.
- O certificado gerenciado depende de o domínio estar no DNS da DigitalOcean.

## droplets-privados-e-nat-gateway
- Droplet privado não tem IP público: ninguém de fora consegue nem tentar.
- Ele não vira público depois, nem o contrário: a escolha é na criação.
- Para sair e baixar atualizações, ele usa um NAT gateway, com um endereço de saída fixo.
- Para entrar, use um Droplet de passagem, o bastion, com SSH em dois saltos.

## vpc-peering-na-digitalocean
- Peering liga duas VPCs suas, e os recursos passam a se ver pelo IP privado.
- As faixas de endereços das duas redes não podem se cruzar.
- Na mesma região não custa; entre regiões, paga-se por GiB.
- Para ligar com AWS, Google ou escritório por caminho privado, existe o Partner Network Connect.

## qual-armazenamento-na-digitalocean
- O disco do Droplet morre com o Droplet: não deixe nele o que não pode perder.
- Volume é um disco extra, de uma máquina por vez.
- Spaces guarda arquivos por endereço web, sem limite prático de tamanho, e é o mais barato por GiB.
- Network File Storage é uma pasta que várias máquinas usam ao mesmo tempo.

## volumes-da-digitalocean
- O volume existe separado do Droplet, e sobrevive a ele.
- Anexar não basta: na primeira vez formate, e em toda vez monte.
- Dá para aumentar, mas nunca diminuir.
- O backup do Droplet não inclui os volumes: faça snapshot deles à parte.

## network-file-storage
- Vários Droplets e nós do DOKS leem e escrevem na mesma pasta.
- Ela só é alcançada pela sua VPC, e na mesma região.
- Tem duas faixas de desempenho; dá para subir, não para descer.
- Não existe em todas as regiões: confira antes de desenhar o projeto.

## spaces
- Spaces guarda objetos em buckets, e cada objeto tem uma chave, que é o nome completo dele.
- Ele fala a mesma língua do Amazon S3: as mesmas bibliotecas funcionam.
- US$ 5 por mês dão 250 GiB guardados e 1 TiB de saída, somando todos os buckets.
- Existe o Cold Storage, mais barato, para o que quase nunca é lido.

## acesso-ao-spaces
- A chave do Spaces é um par, separado do token da API, e o segredo aparece uma vez só.
- Dê a cada programa uma chave limitada ao bucket dele, só com o que precisa.
- Bucket privado por padrão; para mostrar um arquivo, gere um link que vence.
- Para o navegador enviar direto, é preciso configurar o CORS.

## cdn-do-spaces
- A CDN guarda cópias dos arquivos em cidades perto dos visitantes.
- Ela tem pontos no Brasil, embora a DigitalOcean não tenha região aqui.
- Vem incluída no Spaces; você só paga a saída, igual ao bucket.
- Trocou o arquivo e nada mudou? A cópia antiga ainda está na validade.

## ciclo-de-vida-no-spaces
- Uma regra de ciclo de vida apaga objetos depois de um número de dias.
- O versionamento guarda a versão anterior, e permite desfazer um engano.
- Versão antiga também ocupa espaço: combine as duas coisas.
- Para arquivo morto, o Cold Storage custa cerca de um terço.

## app-platform
- Você liga o repositório, e cada push vira uma versão nova no ar, com HTTPS.
- Não há servidor para atualizar nem para acessar por SSH.
- Três apps só com site estático são gratuitos; um serviço começa em US$ 5 por mês.
- O disco é apagado a cada publicação: arquivo de usuário vai para o Spaces.

## componentes-do-app-platform
- Um app é um conjunto de componentes que nascem e são publicados juntos.
- Serviço recebe visitas; trabalhador roda por trás, sem endereço.
- Site estático é só arquivo pronto, e por isso é barato ou gratuito.
- Os componentes conversam entre si pelo nome, sem sair para a internet.

## app-spec
- O app spec descreve o app inteiro: peças, tamanhos, variáveis, domínios e alertas.
- Ele vai para o Git, em .do/app.yaml, e passa por revisão como qualquer código.
- Atualizar com um spec incompleto apaga o que ficou de fora.
- Dá para validar o arquivo antes de criar qualquer coisa.

## deploy-no-app-platform
- Com deploy_on_push, cada push na branch escolhida publica sozinho.
- A versão nova só recebe visitas depois de passar no teste de saúde.
- Rollback volta o código e a configuração, mas nunca os dados do banco.
- São dez versões guardadas para voltar.

## build-no-app-platform
- Se houver um Dockerfile, ele é usado; senão, a plataforma descobre a linguagem.
- Fixe a versão da linguagem no projeto, para o build de amanhã ser igual ao de hoje.
- O build tem 8 núcleos e até uma hora para terminar.
- O programa precisa ouvir em 0.0.0.0, na porta configurada.

## variaveis-no-app-platform
- Variável de ambiente é a configuração que fica fora do código.
- O escopo diz se ela existe na construção, na execução ou nas duas.
- As variáveis de ligação trazem o endereço do banco e dos outros componentes.
- O tipo SECRET cifra o valor no app spec, mas o programa o lê normalmente.

## dominios-e-rede-no-app-platform
- O app nasce com um endereço em ondigitalocean.app; o seu domínio vem depois.
- O certificado é emitido e renovado sem você pedir.
- O app só se liga a uma VPC do datacenter que combina com a região dele.
- Rede privada e IP de saída dedicado não funcionam juntos.

## escala-no-app-platform
- Vertical é um contêiner maior; horizontal são mais contêineres.
- O ajuste automático pode olhar o processador, os pedidos por segundo ou a demora.
- Os planos de US$ 5 e US$ 10 não aceitam mais de uma cópia.
- Com duas cópias, a queda de uma não tira o site do ar.

## jobs-e-workers-no-app-platform
- Job roda, termina e sai; worker fica ligado para sempre.
- PRE_DEPLOY é o lugar da migração: se ela falha, a versão nova não entra.
- SCHEDULED segue uma expressão de cron, com intervalo mínimo de 15 minutos.
- Job é cobrado só enquanto roda.

## logs-e-saude-no-app-platform
- O teste de prontidão decide se o contêiner recebe visitas; o de vida, se ele é reiniciado.
- Escreva os registros na saída padrão: a plataforma recolhe.
- Os registros do painel são curtos: para guardar, encaminhe para outro lugar.
- Ligue pelo menos o alerta de publicação que falhou.

## digitalocean-functions
- Você escreve uma função; não há servidor nem contêiner para cuidar.
- Ela custa pelo tempo rodando, e a franquia gratuita cobre muito uso pequeno.
- A primeira chamada depois de um tempo parada demora mais: é a partida a frio.
- Não guarda nada entre uma chamada e outra.

## projeto-de-functions
- Um projeto tem pacotes, e cada pacote tem funções.
- O project.yml diz linguagem, memória, tempo e quem pode chamar.
- O namespace separa testes de produção.
- Por padrão a função web é pública: proteja o que não for.

## microvms-da-digitalocean
- Cada MicroVM roda uma imagem de contêiner com o próprio kernel, isolada das outras.
- Ela pausa depois de um tempo parada e volta com memória e arquivos intactos.
- Parada, só custa o armazenamento.
- É recente e, por enquanto, existe em uma região só.

## container-registry-da-digitalocean
- É o Docker Hub particular da sua conta.
- O plano gratuito tem um repositório e 500 MiB, bom para testar.
- Dê a cada imagem uma etiqueta única, como o código do commit.
- Imagens velhas se acumulam: apague e depois rode a coleta de lixo.

## doks
- O plano de controle é cuidado pela DigitalOcean e não custa nada na forma simples.
- Você paga os nós, que são Droplets, mais balanceadores e volumes.
- A partir da versão 1.36, a alta disponibilidade vem ligada se você não disser nada, e custa.
- Só vale a pena com muitos serviços ou com um time que já conhece Kubernetes.

## criar-um-cluster-doks
- Escolha região, versão, VPC e tamanho dos nós antes: parte disso não muda depois.
- O kubeconfig é a credencial do kubectl, e o doctl a grava para você.
- Peça a versão por prefixo, para o Terraform não ficar preso a uma que sumiu.
- Todo contêiner precisa de pedidos e limites de memória.

## node-pools-no-doks
- Um grupo de nós tem máquinas todas iguais; o cluster pode ter vários grupos.
- Parte da memória do nó já é do sistema: de 4 GiB, sobram 2,5.
- O ajuste automático olha os pedidos de recursos, e não o uso real.
- Para trocar o tamanho, crie um grupo novo, esvazie o velho e apague.

## trafego-no-doks
- Um Service do tipo LoadBalancer cria um balanceador na DigitalOcean.
- Um por serviço sai caro: use um Gateway na frente de todos.
- A Gateway API já vem instalada, com a classe cilium.
- Configure o balanceador por anotações, e nunca pelo painel.

## armazenamento-no-doks
- O disco do contêiner some com ele; o PersistentVolumeClaim pede um que fica.
- do-block-storage é um disco de um nó por vez; do-nfs-standard é uma pasta para vários.
- Por padrão, apagar o pedido apaga o volume e os dados.
- Banco de produção costuma ficar melhor no serviço gerenciado.

## atualizacoes-do-doks
- Correções pequenas podem ser automáticas; a versão menor é decisão sua.
- Passou do fim do suporte, a atualização é obrigatória, mesmo com o automático desligado.
- Os nós são trocados por novos: o disco local deles se perde.
- Duas réplicas e um PodDisruptionBudget evitam que o site caia na troca.

## bancos-gerenciados-da-digitalocean
- A DigitalOcean instala, corrige e troca a máquina com defeito; você cuida das tabelas e consultas.
- São seis motores: PostgreSQL, MySQL, Valkey, MongoDB, Kafka e OpenSearch.
- Nem todos têm backup: Valkey e Kafka não têm.
- Na dúvida entre todos, comece com PostgreSQL.

## postgresql-na-digitalocean
- É a escolha padrão para dado que tem relação: cliente, pedido, pagamento.
- A Standard Edition é a barata, e está sendo limitada a planos pequenos.
- A Advanced Edition troca de máquina mais depressa em uma queda e começa bem mais cara.
- O número de conexões depende da memória: 22 em 1 GiB, 97 em 4 GiB.

## mysql-na-digitalocean
- Escolha MySQL quando o programa já foi feito para ele.
- Em 27/12/2026, só a versão 8.4 está disponível para clusters novos.
- Toda tabela precisa de chave primária, para a cópia entre máquinas funcionar.
- As edições Standard e Advanced seguem a mesma mudança de planos do PostgreSQL.

## conectar-ao-banco-na-digitalocean
- Existem dois endereços: o privado, para quem está na VPC, e o público.
- Preencha as fontes confiáveis: lista vazia aceita tentativa de qualquer lugar.
- A conexão é sempre cifrada; com verify-full, você também confere quem está do outro lado.
- A maioria dos erros de conexão é endereço errado ou fonte não liberada.

## pool-de-conexoes-na-digitalocean
- Cada conexão aberta no PostgreSQL gasta perto de 10 MB de memória.
- São 25 conexões por GiB, menos 3 reservadas para a manutenção.
- O pool deixa centenas de clientes dividirem poucas conexões de verdade.
- No modo de transação, recursos que dependem da sessão não funcionam.

## standby-e-replicas-na-digitalocean
- A reserva existe para assumir na queda; o nó de leitura, para dividir o trabalho.
- A reserva fica na mesma região; o nó de leitura pode ficar em outra.
- A cópia chega com um pequeno atraso: não leia nela o que acabou de gravar.
- Reserva não é backup: o DELETE errado é copiado também.

## backup-de-banco-na-digitalocean
- PostgreSQL e MySQL voltam para qualquer instante dos últimos sete dias.
- Restaurar cria um cluster novo; o antigo continua como estava.
- Apagar o cluster apaga as cópias dele.
- Para guardar por mais de sete dias, exporte você mesmo para o Spaces.

## valkey-na-digitalocean
- Valkey guarda tudo em memória: responde muito rápido e tem espaço contado.
- Ele entende os comandos do Redis, e as mesmas bibliotecas funcionam.
- Não tem backup: trate o que está nele como algo que pode sumir.
- A regra de despejo decide o que fazer quando enche; o padrão é recusar gravações.

## mongodb-na-digitalocean
- MongoDB guarda documentos parecidos com JSON, e cada um pode ter campos diferentes.
- Um nó custa pouco e não tem reserva; com alta disponibilidade são três.
- Com o disco em 97%, o cluster vira só leitura, e nem apagar funciona.
- Ele não tem nó de leitura nem pool gerenciado aqui.

## kafka-na-digitalocean
- Kafka guarda acontecimentos em ordem, e vários programas leem os mesmos.
- Ele começa em três máquinas e US$ 147 por mês.
- Não tem backup: a segurança é a cópia entre as máquinas.
- Para uma fila pequena, Valkey ou uma tabela no banco bastam.

## opensearch-na-digitalocean
- OpenSearch responde buscas de texto, com sinônimos, erros de digitação e ordem de relevância.
- Também é o destino natural para os registros de apps, bancos e clusters.
- Ele é uma cópia para busca, e não o dono do dado.
- Com fontes confiáveis ligadas, o App Platform e o DOKS não conseguem enviar registros.

## ia-na-digitalocean
- Inferência é usar um modelo pronto; treino é criar ou ajustar um modelo.
- Serverless cobra por texto processado; dedicada e GPU Droplet cobram por hora.
- Knowledge Bases entregam seus documentos ao modelo na hora da pergunta.
- Managed Agents dão uma sala isolada para um agente trabalhar.
- Os nomes GenAI Platform e Gradient são de fases anteriores dos mesmos produtos.

## inferencia-serverless-na-digitalocean
- Você manda um pedido HTTP e recebe a resposta; não há servidor para cuidar.
- O endereço é `https://inference.do-ai.run/v1`, no formato das bibliotecas da OpenAI.
- O uso é pré-pago: sem saldo, o serviço para de responder.
- Crie uma chave de modelo limitada ao que a aplicação usa.

## inferencia-dedicada-na-digitalocean
- Você escolhe o modelo e a GPU; a DigitalOcean cuida do servidor que responde.
- Aceita modelos do Hugging Face e pesos próprios importados.
- O endereço privado, pela VPC, é o padrão; o público é opcional.
- A hora conta com ou sem perguntas, então só compensa com uso constante.

## gpu-droplets
- É um Droplet comum com GPU: você entra por SSH e instala o que quiser.
- Desligado, continua cobrando; para parar a conta é preciso destruir.
- O disco de rascunho é rápido e se perde; o importante vai para Volume, Spaces ou snapshot.
- Spot é mais barato e pode ser tomado de volta com 10 minutos de aviso.

## knowledge-bases-na-digitalocean
- O modelo não conhece seus documentos; a base entrega os trechos certos junto com a pergunta.
- Os arquivos ficam no Spaces e o índice em um cluster de OpenSearch, que é cobrado à parte.
- O modelo de embeddings não pode ser trocado depois de criar a base.
- Teste a busca antes de culpar o modelo pela resposta ruim.

## managed-agents-na-digitalocean
- O Harness Runtime roda o agente em uma microVM isolada, que pausa e volta.
- O Action Gateway oferece ferramentas sem mostrar as senhas ao modelo.
- Está em prévia pública: comandos e preços ainda mudam.
- Peça aprovação para o que grava, apaga ou publica, e feche a saída para a internet.

## digitalocean-insights
- As métricas da plataforma são grátis e já vêm ligadas, em todas as regiões.
- O antigo DigitalOcean Monitoring passou a fazer parte do Insights em novembro de 2026.
- Registros e rastros têm 5 GB grátis por mês; depois, são cobrados.
- Comece por quatro medidas: movimento, erros, demora e ocupação.

## agente-de-metricas-do-droplet
- Sem o agente, o painel não sabe quanta memória nem quanto disco estão em uso.
- É grátis; marque a opção ao criar ou instale depois.
- Alertas de memória e de disco dependem dele.
- Ele envia nomes de processos, mas não o conteúdo dos seus arquivos.

## logs-na-digitalocean
- Cada serviço tem o próprio lugar de escrever; por padrão, muito pouco fica guardado.
- O Insights guarda por 30 dias os logs dos serviços em que você ligar a coleta.
- Droplets não mandam seus registros sozinhos: use o journalctl ou um agente de envio.
- Nada é escondido por você: senha e CPF escritos no log ficam lá.

## alertas-na-digitalocean
- Um alerta bom pede uma ação; o que não pede ação é um gráfico.
- Use janela de tempo para ignorar picos curtos.
- Aplique por tag, para que máquinas novas já nasçam vigiadas.
- Teste o aviso: e-mail errado só se descobre no dia da queda.

## uptime-na-digitalocean
- O teste vem de fora, então vê o que o cliente vê: DNS, certificado, rede e aplicação.
- Um teste é grátis; cada outro custa US$ 1 por mês.
- Use pelo menos duas regiões e o alerta de queda global.
- Teste uma rota que passa pelo banco, além da página inicial.

## conta-segura-na-digitalocean
- Quem entra no painel pode apagar tudo, inclusive as cópias.
- Ligue os dois fatores em todas as pessoas, com aplicativo em vez de SMS.
- Exija login seguro no time inteiro e dê a cada um o menor papel que funcione.
- Guarde os códigos de reserva fora do celular.

## secrets-manager-da-digitalocean
- O segredo sai do código e dos arquivos e passa a morar em um serviço com controle.
- Cada segredo tem vários pares de nome e valor, e guarda as cinco últimas versões.
- Trocar o valor no cofre não troca a senha no banco: são dois passos.
- A permissão vale para todos os segredos do time, e não para um só.

## ddos-na-digitalocean
- A proteção contra enxurradas de rede é grátis, automática e já está ligada.
- Ela não enxerga pedidos HTTP que parecem normais.
- Se o ataque passar do que ela aguenta, o IP inteiro é tirado do ar por um tempo.
- Limite por IP, cache e uma CDN com firewall cuidam da outra metade.

## cspm-da-digitalocean
- O plano grátis olha conta, tokens, rede e discos; o pago olha também Droplets, bancos e clusters.
- Cada achado vem com a gravidade, o motivo e o passo do conserto.
- Resolva crítico e alto primeiro; silencie com motivo o que não se aplica.
- Ele olha a configuração, e não o código nem o que já foi invadido.

## auditoria-e-incidentes-na-digitalocean
- O histórico de segurança mostra a ação, a pessoa, o IP e a hora.
- Em um vazamento, corte primeiro e investigue depois.
- Máquina invadida não se limpa: guarda-se uma cópia e cria-se outra.
- Escreva o roteiro antes; no susto, ninguém lembra a ordem.

## marketplace-da-digitalocean
- Um 1-Click é uma imagem de Droplet, ou um pacote de Kubernetes, com o programa já instalado.
- O programa quase sempre é grátis; você paga a máquina.
- Instalar é um clique; atualizar, copiar e proteger continua sendo com você.
- Veja quem mantém o item e a data da última versão antes de usar em produção.

## github-actions-na-digitalocean
- O App Platform já publica sozinho pelo Git; use o Actions quando quiser testes antes.
- O token mora nos segredos do GitHub, com prazo e poucos escopos.
- Marque a imagem com o código do commit, e nunca só com latest.
- A esteira só termina quando a versão nova responde.

## deploy-no-droplet-com-github-actions
- Crie um usuário e uma chave só para o robô.
- Confira a identidade do servidor; não desligue essa checagem.
- Abra o firewall só durante a entrega e feche mesmo se der erro.
- Teste a saúde e volte sozinho para a versão anterior.

## terraform-em-time-na-digitalocean
- O estado sai do notebook e vai para um bucket privado do Spaces.
- A trava impede dois apply ao mesmo tempo.
- Teste e produção têm estados separados; se der, contas separadas.
- O plano aparece no pull request, e uma pessoa aprova antes de aplicar.

## ansible-na-digitalocean
- O Terraform cria a máquina; o Ansible arruma por dentro.
- O inventário dinâmico pergunta à DigitalOcean quais Droplets existem agora.
- Use tags para formar os grupos: web, banco, teste.
- A coleção atual é digitalocean.cloud; a community.digitalocean é a antiga.

## qual-servico-da-digitalocean
- Na dúvida, comece pelo App Platform com um banco gerenciado.
- O Droplet é mais barato por máquina e mais caro em horas suas.
- Kubernetes vale quando há muitos serviços e gente para cuidar dele.
- Escolha pensando em quem vai ser acordado de madrugada.

## tres-camadas-na-digitalocean
- A entrada recebe o público, a aplicação decide e o banco guarda.
- Cada camada só aceita conversa da camada anterior.
- A aplicação não guarda nada em si, para poder ser trocada e multiplicada.
- É o desenho mais comum, e serve de base para quase todos os outros.

## alta-disponibilidade-na-digitalocean
- Procure a peça que existe em um só exemplar: ela derruba o resto.
- Duplicar só ajuda se alguém perceber a queda e desviar sozinho.
- A DigitalOcean não tem zonas de disponibilidade: a proteção maior é outra região.
- Teste a queda de propósito, em horário combinado.

## recuperacao-de-desastre-na-digitalocean
- RPO é quanto dado você aceita perder; RTO é quanto tempo aceita ficar parado.
- Guarde uma cópia em outra região e outra fora desta conta.
- A infraestrutura em código é o que torna a volta rápida.
- Plano que nunca foi ensaiado é só um texto.

## reduzir-custos-na-digitalocean
- Comece pelo que ninguém usa; é o único corte sem efeito colateral.
- Desligado continua cobrando: é preciso destruir.
- Diminua o tamanho com base em um mês de gráfico, e não em palpite.
- Uma tag de dono e de projeto resolve metade das discussões.

## migrar-para-a-digitalocean
- Faça a lista do que existe antes de mover qualquer coisa.
- Baixe o TTL do DNS dias antes da virada.
- O banco é a parte difícil; decida entre parar uns minutos ou copiar continuamente.
- Mantenha o lugar antigo de pé até ter certeza.

## erros-comuns-na-digitalocean
- Vá de fora para dentro: nome, rede, máquina, programa, dados.
- Mude uma coisa por vez e anote o que mudou.
- O texto do erro já diz a camada: recusado, sem resposta, sem permissão.
- Antes de culpar a nuvem, veja o que mudou na última hora.

## lab-site-estatico-na-digitalocean
- Objetivo: publicar uma página e vê-la mudar sozinha a cada git push.
- Tempo: cerca de 30 minutos. Custo: zero, dentro das três apps estáticas grátis.
- Você precisa de uma conta na DigitalOcean, uma no GitHub e do doctl ligado.
- No fim, apague a app para treinar o ciclo inteiro.

## lab-droplet-com-docker-e-nginx
- Objetivo: um servidor completo, criado do zero por arquivos.
- Tempo: cerca de uma hora. Custo: centavos, se você destruir no mesmo dia.
- Você precisa do Terraform, de uma chave SSH cadastrada e, para o HTTPS, de um domínio.
- O contêiner só escuta dentro da máquina; quem fala com o público é o Nginx.

## lab-api-com-banco-na-digitalocean
- Objetivo: um mural de avisos com GET e POST, guardado em banco.
- Tempo: uma hora. Custo: poucos centavos por hora; a app cobra enquanto existir.
- A migração roda antes da troca de versão; se falhar, nada muda no ar.
- O banco de desenvolvimento serve para estudar, e não para clientes.

## lab-tres-camadas-na-digitalocean
- Objetivo: ver um servidor cair sem o visitante perceber.
- Tempo: uma hora e meia. Custo: cerca de US$ 0,06 por hora, se destruir no fim.
- O banco só aceita os Droplets, e os Droplets só aceitam o balanceador.
- Destrua tudo no mesmo dia: são quatro peças cobrando.

## lab-doks
- Objetivo: publicar, atualizar, quebrar e voltar uma aplicação no Kubernetes.
- Tempo: uma hora e meia. Custo: cerca de US$ 0,09 por hora.
- Apague o cluster com a opção que leva junto o balanceador.
- Tudo o que você faz por comando está também em arquivo, para repetir.

## projeto-final-digitalocean
- Junta o que a trilha ensinou em um sistema que você pode mostrar.
- Cada etapa termina com algo funcionando e uma prova.
- A infraestrutura inteira nasce de um repositório.
- O projeto só está pronto depois que você o destruiu e recriou.

## cheat-sheet-doctl
- Conferidos com o --help da versão 2.20.0.
- O que está em MAIÚSCULAS é para trocar pelo seu valor.
- Comandos de apagar não têm desfazer.

## cheat-sheet-terraform-digitalocean
- Nomes conferidos no provider 2.115.0.
- Todos começam com `digitalocean_`, que foi omitido nas tabelas.
- O token vem de DIGITALOCEAN_TOKEN; as chaves do Spaces são outro par.

## servicos-da-digitalocean-em-uma-frase
- Leia a frase e abra o artigo se for o que você procura.
- Retrato do catálogo em 27 de dezembro de 2026.
- No fim, os nomes antigos que ainda aparecem em tutoriais.

## digitalocean-para-quem-vem-da-aws
- Equivalente quer dizer parecido no uso, e não igual nos detalhes.
- Um traço indica que a DigitalOcean não tem um serviço próprio para aquilo.
- As maiores diferenças: não há zonas, nem papéis de acesso por recurso.

## agenda-de-bairro-na-digitalocean
- O projeto é um serviço só, usado por centenas de negócios pequenos que não se conhecem.
- Cinco perigos guiam o desenho: conta que cresce, horário em dobro, vizinho barulhento, página repetida e mistura de clientes.
- Nada foi criado numa conta de verdade: o banco é um PostgreSQL 18 no próprio computador, com o aperto do plano menor.
- A página de horários passou de 156 para 5.781 visitas por segundo, sem contratar mais nada.

## agenda-de-bairro-na-digitalocean-arquitetura
- O domínio só sabe calcular horários livres, no relógio de quem atende.
- Quem pede uma agenda recebe um acesso que enxerga um negócio só.
- O programa web e a tarefa agendada usam a mesma regra, em processos diferentes.
- Trocar o Spaces ou o mensageiro muda um arquivo.

## agenda-de-bairro-na-digitalocean-marcar
- Um atendimento de 45 minutos ocupa três linhas, e a chave primária impede duas iguais.
- A ordem fixa das linhas evita que dois pedidos fiquem esperando um pelo outro.
- Marcação, horários, lembrete e versão são gravados juntos ou não são gravados.
- O celular que repete o pedido recebe a mesma marcação de volta.

## agenda-de-bairro-na-digitalocean-vagas
- A página de horários caiu de 57 perguntas ao banco para uma.
- A resposta pronta fica na memória e vale enquanto a versão da agenda for a mesma.
- Uma marcação feita numa cópia do programa vale na outra no pedido seguinte.
- O celular que já tem a lista recebe uma resposta sem corpo.

## agenda-de-bairro-na-digitalocean-vizinhos
- O plano de 1 GiB aceita 22 conexões, e elas são de todos os clientes juntos.
- Quem espera uma trava no banco segura uma conexão, mesmo sem trabalhar.
- Cada negócio usa no máximo duas conexões por cópia do programa, e o resto espera do lado de fora.
- Com a regra, a espera do vizinho caiu de 128 para 5 milissegundos.

## agenda-de-bairro-na-digitalocean-tarefas
- A fila de lembretes é uma tabela, gravada junto com a marcação.
- A tarefa agendada custa centavos, porque só é cobrada enquanto roda.
- Se duas rodarem juntas, cada uma separa lembretes diferentes.
- A planilha fica num balde privado, com link de cinco minutos, e some em dois dias.

## agenda-de-bairro-na-digitalocean-custo
- Um app e um banco por cliente custam US$ 20 cada, para sempre.
- O desenho dividido custa o mesmo com dez ou com trezentos clientes.
- O que não contratamos também é projeto: cache, trabalhador e banco reserva.
- Cada corte tem um risco escrito ao lado, e um sinal de que chegou a hora de gastar mais.

## agenda-de-bairro-na-digitalocean-testes-e-entrega
- Os testes usam o mesmo banco da produção, com o mesmo aperto de conexões.
- A migração roda antes da versão nova, com trava contra duas ao mesmo tempo.
- A primeira publicação tem duas voltas: criar o app e então fechar o banco para o resto do mundo.
- A lista final traz o que só dá para conferir na nuvem.
