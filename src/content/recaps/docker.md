## conteineres
- A imagem é o pacote pronto. O container é esse pacote em execução.
- O container leva a aplicação e as dependências, mas usa o kernel da máquina onde roda.
- Ele é descartável: o que for gravado dentro some junto. O que precisa durar vai para um volume.
- Docker é a ferramenta que constrói, distribui e executa. Não é linguagem, nem máquina virtual, nem nuvem.

## containers-ou-maquinas-virtuais
- A VM virtualiza o hardware e leva um kernel próprio. O container isola processos sobre o kernel do host.
- Containers iniciam mais rápido e ocupam menos. VMs isolam melhor e rodam outro sistema operacional.
- Hypervisor tipo 1 roda direto no hardware, e o tipo 2 roda como programa de um sistema.
- Na prática se usam os dois: containers dentro de VMs da nuvem.

## arquitetura-do-docker
- O comando docker é só um cliente: ele manda pedidos pela API para o daemon, o dockerd.
- O dockerd cuida de redes, volumes e builds, o containerd cuida dos containers, e o runc cria o processo.
- Os containers não são filhos do dockerd: entre eles e o containerd existe um shim.
- O padrão OCI define imagem, execução e distribuição. Por isso uma imagem do Docker roda em outras ferramentas.

## instalar-o-docker
- No Linux, instale pelo repositório oficial da Docker. No Windows e no macOS, use o Docker Desktop.
- Compose e Buildx são plugins: os comandos são docker compose e docker buildx.
- O grupo docker evita o sudo, mas dá poder de root. Em servidor, coloque nele só quem precisa.
- Confira a instalação com docker version e docker run hello-world.

## daemon-json
- A configuração do motor fica em /etc/docker/daemon.json ou no Docker Desktop, em Settings, Docker Engine.
- A primeira mudança que vale fazer em um servidor é o driver de log local, que já faz rotação.
- Valide com dockerd --validate antes de reiniciar: um JSON errado impede o Docker de subir.
- Os logs novos só valem para containers criados depois da mudança.

## docker-contexts
- Um context guarda o endereço de um daemon. Trocar de context muda para onde os comandos vão.
- Para um servidor remoto, use SSH. Não abra a porta 2375 na rede.
- Prefira passar --context no comando a deixar o de produção selecionado.
- A variável DOCKER_HOST vence o context selecionado.

## primeiro-container
- docker run faz vários passos: baixa a imagem se faltar, cria o container e inicia o processo.
- Use -d para rodar em segundo plano, -p para publicar uma porta, --name para dar nome e --rm para apagar ao sair.
- As opções do Docker vêm antes da imagem. O que vem depois é o comando que roda dentro.
- O container vive enquanto o processo principal viver.

## gerenciar-containers
- docker ps mostra os que estão rodando, e docker ps -a mostra também os parados.
- stop pede para encerrar e espera 10 segundos. kill encerra na hora.
- Parar não apaga: o container continua no disco até o docker rm.
- Mudou porta, variável ou imagem? Não dá para editar: remova e crie outro.

## inspecionar-containers
- docker logs mostra a saída do programa, e docker exec roda um segundo programa dentro dele.
- docker inspect traz a configuração completa. Com --format, você tira só o campo que quer.
- attach se conecta ao processo principal, e um Ctrl+C pode derrubá-lo. Para entrar, use exec.
- O que você muda por exec some quando o container é recriado.

## gerenciar-imagens
- pull baixa, image ls lista, tag dá outro nome e rmi remove.
- docker tag não copia nada: cria mais um nome para a mesma imagem.
- save e load levam a imagem inteira. export e import levam só os arquivos de um container.
- history mostra de onde vem o tamanho de cada camada.

## limpar-espaco-no-docker
- Comece por docker system df, que mostra quanto cada tipo de coisa ocupa.
- Do mais seguro para o mais arriscado: containers parados, imagens soltas, cache de build e, por último, volumes.
- docker volume prune só apaga volumes anônimos. Com --all, apaga também os que têm nome e estão sem uso.
- Um volume conta como sem uso logo depois do compose down. Olhe a lista antes de apagar.

## camadas-de-imagem
- Cada instrução que muda arquivos cria uma camada, que é só de leitura e pode ser reaproveitada.
- Quando uma camada muda, todas as que vêm depois são refeitas.
- Copie e instale as dependências antes de copiar o código, que muda toda hora.
- Apagar um arquivo em uma camada nova não o tira da antiga: ele continua na imagem.

## tags-e-digests
- A tag é um apelido que pode passar a apontar para outra imagem. O digest identifica um conteúdo exato.
- latest não quer dizer a mais nova: é só a tag usada quando você não escreve nenhuma.
- Em produção, use uma versão definida ou o digest. Assim, todas as réplicas rodam a mesma coisa.
- Fixar por digest exige uma rotina de atualização, ou as correções de segurança não chegam.

## build-context-e-dockerignore
- O ponto do docker build é o contexto: a pasta de onde o COPY pode pegar arquivos.
- COPY não alcança nada fora do contexto. Em monorepo, use a raiz como contexto e -f para o Dockerfile.
- O .dockerignore evita levar node_modules, .git e .env para o build e para dentro da imagem.
- Menos arquivos no contexto quer dizer build mais rápido e cache que não quebra à toa.

## instrucoes-do-dockerfile
- FROM escolhe a base, RUN executa no build, COPY traz arquivos e CMD diz o que roda ao iniciar.
- RUN acontece quando a imagem é construída. CMD acontece quando o container inicia.
- ARG existe só no build e ENV continua no container. Nenhum dos dois serve para senha.
- Prefira COPY. ADD baixa URLs e abre arquivos tar, e só vale quando você quer isso.
- EXPOSE é documentação: quem abre a porta é o -p.

## cmd-ou-entrypoint
- CMD é o padrão, trocado por qualquer coisa que você escrever depois da imagem.
- ENTRYPOINT fica fixo, e o que vem depois da imagem vira argumento dele.
- Juntos, o ENTRYPOINT é o programa e o CMD são os argumentos padrão.
- Escreva com colchetes, a forma exec, para o programa receber os sinais.

## pid-1-e-sinais
- docker stop manda SIGTERM ao PID 1, espera 10 segundos e, se ele não sair, manda SIGKILL.
- Na forma shell, ou com npm start, quem recebe o sinal não é a sua aplicação.
- O PID 1 ignora o SIGTERM se não houver um tratamento no código.
- Trate o SIGTERM: pare de aceitar pedidos, termine os atuais, feche o banco e saia.
- O --init põe um processo pequeno como PID 1, que repassa sinais e recolhe zumbis.

## codigos-de-saida
- 0 é sucesso, e de 1 a 124 costuma ser erro da própria aplicação.
- 125 é erro do Docker, 126 é comando sem permissão e 127 é comando que não existe.
- Acima de 128, some 128 ao sinal: 137 é SIGKILL e 143 é SIGTERM.
- 137 sozinho não prova falta de memória. Confira o OOMKilled no inspect.

## imagem-base
- Comece pela variante slim da imagem oficial: é pequena e compatível com quase tudo.
- Alpine é menor, mas usa musl no lugar da glibc, e alguns pacotes nativos sofrem com isso.
- Distroless e scratch não têm shell: há menos para atacar e menos para depurar.
- Use imagens oficiais ou de publicadores verificados, com a versão escrita.

## multi-stage-build
- Cada FROM começa um estágio novo. Só o último vai para a imagem final.
- COPY --from traz do estágio anterior só o que você escolher.
- Compiladores, testes e dependências de desenvolvimento ficam para trás.
- Com --target, você constrói só até um estágio: um para desenvolver, outro para testar.

## boas-praticas-de-dockerfile
- Base oficial com versão, multi-stage, dependências antes do código e usuário sem privilégios.
- apt-get update e install ficam na mesma instrução, com a limpeza no final dela.
- Um processo por container. Processo a mais é outro container.
- docker build --check e o hadolint acham os erros comuns antes do build.

## buildkit-e-buildx
- BuildKit é o motor de build do Docker. Buildx é a CLI dele, e docker build já usa os dois.
- Ele monta um grafo: constrói estágios em paralelo e pula os que não são usados.
- O builder padrão atende ao dia a dia. O driver docker-container libera mais opções de cache e plataformas.
- Para entender um build que falha, use --progress=plain e --no-cache-filter.

## cache-de-build
- O cache de camadas reaproveita uma instrução inteira quando nada antes dela mudou.
- O cache mount guarda uma pasta entre builds, como a do npm, sem levá-la para a imagem.
- No CI a máquina começa vazia: guarde o cache no registry ou no GitHub Actions.
- Com mode=max, o cache inclui também os estágios intermediários.

## segredos-no-build
- O que entra em uma camada fica nela, mesmo que você apague depois.
- ARG e ENV também ficam gravados, no histórico ou na configuração da imagem.
- Use --mount=type=secret: o arquivo existe só durante aquele RUN.
- Vazou em uma imagem publicada? Troque a senha. Apagar a imagem não basta.

## imagens-multi-plataforma
- amd64 é Intel e AMD. arm64 é Apple Silicon, AWS Graviton e Raspberry Pi.
- A imagem multi-plataforma é um índice: cada máquina baixa a versão dela.
- exec format error quer dizer que a imagem é de outra arquitetura.
- Emular com QEMU é simples e lento. Compilar cruzado, com BUILDPLATFORM, é rápido.

## sbom-e-provenance
- SBOM é a lista do que há dentro da imagem. Provenance diz como, onde e de que código ela foi feita.
- Com o SBOM guardado, você descobre em minutos quais imagens têm a biblioteca vulnerável da vez.
- O BuildKit gera os dois com --sbom=true e --provenance=mode=max.
- Eles informam, e não provam autoria. Para isso existe a assinatura.

## docker-bake
- O Bake descreve os builds em um arquivo, no lugar de comandos longos espalhados.
- Cada target é uma imagem, e um group constrói várias ao mesmo tempo.
- Dá para herdar opções comuns com inherits e trocar variáveis pelo ambiente.
- Use --print para ver o resultado sem construir nada.

## dockerfile-para-nodejs
- Quatro estágios: dependências, build, dependências de produção e a imagem final.
- Só dist, node_modules de produção e package.json chegam à imagem final.
- Rode com USER node e chame o node direto, sem npm start.
- No Node, o limite de memória do container e o da heap são coisas diferentes.

## dockerfile-para-nextjs
- Com output standalone, o Next separa só os arquivos que o servidor usa.
- As pastas public e .next/static não vão junto: copie as duas.
- Variáveis NEXT_PUBLIC são gravadas no JavaScript durante o build, e não mudam ao iniciar o container.
- Defina HOSTNAME como 0.0.0.0 para o servidor aceitar conexões de fora.

## dockerfile-para-sites-estaticos
- O estágio de build usa Node, e o final tem só o Nginx com os arquivos prontos.
- Uma SPA precisa de try_files, ou recarregar uma rota interna devolve 404.
- Dê cache longo aos arquivos com hash no nome e nenhum ao index.html.
- A imagem nginx-unprivileged roda sem root, na porta 8080.

## dockerfile-para-python
- Instale em um virtualenv no estágio de build e copie a pasta pronta para o final.
- PYTHONUNBUFFERED faz os logs aparecerem na hora.
- Prefira slim a Alpine: a maioria dos pacotes já vem compilada para glibc.
- Escute em 0.0.0.0, e não em 127.0.0.1.

## dockerfile-para-go-java-e-cpp
- Em Go, um binário estático roda até em uma imagem vazia, a scratch.
- Em Java, construa com o JDK e rode com o JRE, que é menor.
- Em C++, a imagem final precisa das mesmas bibliotecas dinâmicas com que você compilou.
- Scratch não tem certificados nem fuso horário. A distroless static já traz os dois.

## docker-em-monorepo
- O contexto precisa ser a raiz, para o build enxergar os pacotes compartilhados.
- Cada aplicação tem o próprio Dockerfile, apontado com -f.
- turbo prune ou pnpm deploy separam só o que a aplicação usa.
- Sem essa separação, mudar o site refaz a imagem da API.

## migrations-em-containers
- Rode a migration em um container separado, uma vez, antes de trocar a versão da aplicação.
- Se ela falhar, o deploy para, e a versão antiga continua no ar.
- Use a mesma imagem da aplicação, com outro comando.
- Mude o banco em etapas compatíveis, porque a versão antiga ainda estará rodando.

## configuracao-em-runtime
- Uma imagem só para todos os ambientes: o que muda entra por variáveis, na hora de rodar.
- Passe com -e ou --env-file. Senhas pedem um cofre ou arquivos de secret.
- Variáveis são lidas na partida: para mudar, recrie o container.
- Valide a configuração ao iniciar, e falhe logo com uma mensagem clara.

## ciclo-de-vida-do-container
- Os estados são created, running, paused, restarting, exited e dead.
- Parar guarda os arquivos e perde a memória. Remover perde os dois.
- Só o volume sobrevive à remoção.
- Escreva a aplicação para ser parada e recriada a qualquer hora.

## politicas-de-restart
- O padrão é no: morreu, fica morto.
- unless-stopped volta depois de falhas e do reboot, menos se você o parou.
- on-failure serve para tarefas: só tenta de novo se terminou com erro.
- Unhealthy não reinicia: a política só olha se o processo morreu.

## healthcheck-no-docker
- O healthcheck roda um comando dentro do container: 0 é saudável, 1 é doente.
- Os estados são starting, healthy e unhealthy.
- O Docker sozinho só marca. Quem reage é o Compose, na partida, ou o orquestrador.
- Dê um start-period do tamanho da partida, para ela não contar como falha.
- Não teste serviços externos nele: um banco fora do ar derrubaria todas as réplicas.

## limites-de-memoria
- Por padrão não há limite: um vazamento em um container pode derrubar os vizinhos.
- Passou do limite, o kernel mata: Exited (137) com OOMKilled true.
- Defina --memory e --memory-swap iguais para não usar swap.
- A heap do Node é só uma parte da memória. Deixe folga para buffers e bibliotecas.
- Use --pids-limit para segurar um programa que se multiplica.

## limites-de-cpu
- --cpus 1.5 dá um núcleo e meio de tempo. Passou disso, o processo espera.
- --cpu-shares é prioridade, e só pesa quando falta CPU.
- Lentidão com CPU baixa no host pode ser throttling: olhe o nr_throttled.
- O programa pode enxergar todos os núcleos da máquina e abrir threads demais.

## rede-do-docker
- Cada container recebe rede própria: IP, rotas e portas só dele.
- A bridge é um switch virtual que liga os containers da mesma rede.
- Para sair à internet, o endereço do container é trocado pelo da máquina (NAT).
- Para entrar, alguém precisa publicar a porta com -p.

## publicar-portas
- A ordem é porta da máquina, dois pontos, porta do container.
- Sem endereço, a porta abre em todas as interfaces, inclusive para fora da máquina.
- Escreva 127.0.0.1 na frente para deixar só local.
- Portas publicadas passam por fora do ufw. Banco de dados não deve ser publicado.

## localhost-no-container
- localhost é sempre quem está perguntando. Dentro do container, é ele mesmo.
- Para outro container, use o nome dele e a porta interna.
- Para um programa da sua máquina, use host.docker.internal.
- No Linux, host.docker.internal precisa de --add-host com host-gateway.

## dns-entre-containers
- Em uma rede sua, o nome do container ou do serviço vira endereço.
- Quem responde é um DNS do próprio Docker, no endereço 127.0.0.11.
- Na rede bridge padrão isso não funciona.
- O nome só existe entre containers que dividem pelo menos uma rede.

## drivers-de-rede
- bridge é o padrão e atende a quase todos os casos em uma máquina só.
- host tira o isolamento de rede: o container usa as portas da máquina.
- none deixa sem rede, para tarefas que não precisam dela.
- overlay liga várias máquinas, e macvlan dá ao container um endereço na rede física.

## isolar-redes-no-docker
- Separe em redes: o proxy vê a API, a API vê o banco, e o proxy não vê o banco.
- Um container pode estar em mais de uma rede. É ele quem faz a ponte.
- Uma rede internal não tem saída para a internet.
- Se o proxy for invadido, o caminho até o banco não existe.

## diagnosticar-a-rede-do-docker
- Siga a ordem: nome, rota, porta aberta e só então a aplicação.
- bad address é DNS, refused é ninguém escutando e timeout é alguém bloqueando.
- Teste de dentro da mesma rede, com um container de ferramentas.
- Confira se a aplicação escuta em 0.0.0.0.

## proxy-reverso-com-docker
- Só o proxy publica portas. O resto fica na rede interna.
- Caddy cuida do certificado sozinho, com uma configuração de três linhas.
- Traefik descobre os containers pelas labels, mas precisa ler o docker.sock.
- Guarde os certificados em um volume, ou eles são pedidos de novo a cada deploy.

## copy-on-write
- A imagem nunca muda. Cada container ganha uma camada fina, só dele, para escrever.
- Mudar um arquivo da imagem copia o arquivo inteiro para essa camada antes.
- Apagar o container apaga a camada.
- Banco de dados e arquivos muito alterados devem ficar em um volume, que não passa por ela.

## volumes-no-docker
- O volume vive fora do container. Apague e recrie: os dados continuam.
- Dê nome ao volume. O anônimo ninguém sabe de quem é.
- docker rm não apaga volumes com nome. docker compose down -v apaga.
- Volume não é backup: se o disco da máquina morrer, ele vai junto.

## bind-mounts
- O bind mount liga uma pasta sua ao container, nos dois sentidos.
- Ele cobre o que a imagem tinha naquela pasta, como o node_modules.
- Use :ro para arquivos de configuração que o container só lê.
- tmpfs fica na memória e some junto com o container.

## permissoes-em-volumes
- O Linux compara números: o UID de dentro precisa bater com o dono do arquivo.
- Container como root cria arquivos do root na sua pasta.
- Em desenvolvimento, rode com o seu UID. Em volumes, crie a pasta com o dono certo no Dockerfile.
- chmod 777 esconde o problema e abre a pasta para todos.

## backup-de-volumes
- Para bancos, use a ferramenta do próprio banco, como o pg_dump, com ele no ar.
- Para arquivos, um container temporário faz um tar do volume.
- Copiar a pasta de um banco ligado gera uma cópia corrompida.
- Backup que nunca foi restaurado é só uma esperança.

## banco-de-dados-em-container
- Volume com nome, versão escrita, healthcheck e nenhuma porta aberta para fora.
- Os scripts de initdb.d e as variáveis de senha só valem com o volume vazio.
- Em desenvolvimento, é o melhor jeito. Em produção, um serviço gerenciado costuma compensar.
- Um banco por volume: dois containers no mesmo volume corrompem os dados.

## atualizar-o-banco-em-container
- De 17.5 para 17.6, basta trocar a tag. De 17 para 18, o formato dos arquivos muda.
- O caminho simples é dump na versão antiga e restore na nova, em um volume novo.
- Guarde o volume antigo até ter certeza.
- Nunca use latest em banco: um pull pode trocar a versão maior.

## docker-compose
- Um arquivo compose.yaml descreve serviços, redes e volumes do projeto.
- docker compose up cria tudo, e docker compose down remove containers e redes, mas guarda os volumes.
- Entre serviços, o endereço é o nome do serviço, e não localhost.
- O Compose trabalha em uma máquina só. Para várias, use um orquestrador.

## comandos-do-compose
- up -d cria ou atualiza só o que mudou. Rodar de novo não estraga nada.
- up --build refaz a imagem. Sem ele, o seu código novo pode não entrar.
- exec entra em um serviço que está no ar, e run cria um container só para uma tarefa.
- down guarda os volumes. down -v apaga.
- config mostra o arquivo final, já com as variáveis trocadas.

## variaveis-no-compose
- O .env ao lado do compose.yaml preenche os ${...} do arquivo. Ele não vai para o container sozinho.
- environment e env_file são os que entregam variáveis ao container.
- Se a mesma variável estiver nos dois, environment vence.
- ${VAR:?mensagem} impede de subir sem a variável, e ${VAR:-padrao} dá um valor padrão.

## depends-on-e-healthcheck
- depends_on simples espera o container iniciar, e não o serviço ficar pronto.
- Com condition service_healthy, ele espera o healthcheck passar.
- Com service_completed_successfully, ele espera uma tarefa terminar, como a migration.
- Isso vale só na subida. A aplicação ainda precisa saber reconectar.

## perfis-e-multiplos-arquivos
- compose.override.yaml é juntado sozinho ao compose.yaml. É o lugar dos ajustes de desenvolvimento.
- Com -f, você escolhe os arquivos, e o último vence. O override deixa de entrar sozinho.
- Um serviço com profiles só sobe quando o perfil é pedido.
- Listas como ports se somam. Para trocar tudo, use !override.

## compose-watch
- O watch observa seus arquivos e age conforme a regra de cada caminho.
- sync copia o arquivo, sync+restart copia e reinicia, rebuild refaz a imagem.
- Ele não cobre o node_modules da imagem, como o bind mount faz.
- Quem recarrega a aplicação ainda é ela: rode em modo de desenvolvimento.

## compose-para-desenvolvimento
- A meta é clonar, copiar o .env.example e rodar um comando.
- Muita gente prefere rodar só o banco e o cache em Docker, e o código direto na máquina.
- Seeds e migrations rodam como tarefas, e podem ser repetidos sem duplicar dados.
- Dev Containers colocam também o editor e as extensões dentro do container.

## escalar-com-o-compose
- --scale api=3 cria três containers do mesmo serviço.
- Um serviço com porta fixa ou container_name não pode ter réplicas.
- Um proxy na frente recebe na porta pública e divide os pedidos.
- Só ajuda se sobrar CPU: as réplicas continuam na mesma máquina.

## compose-em-producao
- Serve bem para um servidor só, com poucos segundos de pausa no deploy.
- Use imagem pronta do registry, com versão, e nunca o build no servidor.
- Acrescente restart, limites, healthcheck, rotação de log e backup.
- Precisa de várias máquinas ou de deploy sem pausa? Passe para um orquestrador.

## registries
- Registry guarda imagens. O repositório guarda as versões de uma delas.
- O endereço do registry faz parte do nome da imagem.
- push e pull só transferem as camadas que o outro lado ainda não tem.
- Entre com um token de vida curta ou de permissão mínima, e não com a sua senha.

## escolher-um-registry
- Prefira o registry que fica perto de onde a imagem roda.
- GHCR combina com código no GitHub, e ECR, com aplicações na AWS.
- O Docker Hub limita downloads de quem não tem plano pago: 100 por IP a cada 6 horas, sem login.
- Defina uma regra de retenção, ou o depósito só cresce.

## amazon-ecr
- O endereço é CONTA.dkr.ecr.REGIAO.amazonaws.com.
- O login vale por 12 horas e usa a sua permissão do IAM.
- Ligue tags imutáveis e a varredura ao criar o repositório.
- Uma política de ciclo de vida apaga as imagens antigas.

## versionar-imagens
- Toda imagem leva o commit que a gerou. Assim, você sabe que código está no ar.
- Versões publicadas levam também o SemVer, como 1.4.0.
- Tag de versão não muda depois de publicada.
- No deploy, use a versão exata ou o digest, e nunca latest.

## promover-imagens
- Construa uma vez e leve o mesmo digest por todos os ambientes.
- Refazer o build para produção cria uma imagem que ninguém testou.
- O que muda entre os ambientes é a configuração, que entra na hora de rodar.
- Voltar atrás é apontar para o digest anterior.

## seguranca-de-containers
- O container divide o kernel com a máquina. É uma boa parede, mas não um cofre.
- Pense em quatro lugares: imagem, execução, daemon e registry.
- A maioria das invasões usa configuração frouxa, e não uma falha rara do kernel.
- Comece por três coisas: não rodar como root, não montar o docker.sock e não expor portas à toa.

## container-sem-root
- Sem USER, o processo roda como UID 0, o mesmo número do root da máquina.
- Crie um usuário no Dockerfile e troque para ele antes do CMD.
- Deixe o código como do root: a aplicação lê, mas não consegue se alterar.
- USER, userns-remap e rootless são três coisas diferentes, e se somam.

## hardening-de-containers
- Tire todas as capabilities e devolva só a que fizer falta.
- no-new-privileges impede que um programa ganhe mais poder no caminho.
- Sistema de arquivos só para leitura, com tmpfs para o temporário.
- seccomp e AppArmor já vêm ligados. Não desligue.
- Acrescente uma opção por vez e teste.

## docker-sock
- Acesso ao docker.sock vale como root na máquina.
- Montar com :ro não protege: a restrição é do arquivo, e não dos pedidos.
- Se uma ferramenta precisa, ponha um socket proxy que só deixe passar consultas.
- Nunca exponha a API na porta 2375.

## docker-rootless
- No modo rootless, daemon e containers rodam sem privilégios de root.
- Uma fuga do container cai em um usuário comum, e não no root.
- Cada pessoa tem o próprio Docker, com imagens e containers separados.
- Há limites: portas abaixo de 1024, desempenho de rede e alguns drivers.

## escanear-imagens
- O scanner lê os pacotes da imagem e procura cada um nas listas de falhas conhecidas.
- No CI, barre as graves que já têm correção. Barrar tudo faz o time desligar o scanner.
- Escaneie também as imagens que já estão no ar: falhas novas aparecem todo dia.
- A correção mais comum é atualizar a base e reconstruir.

## assinar-imagens
- Assinar prova quem publicou e que o conteúdo não mudou.
- O Cosign assina sem chave guardada, usando a identidade do GitHub Actions.
- Assine o digest, e não a tag.
- Assinar sem verificar no deploy não protege ninguém.
- O Docker Content Trust foi aposentado: não comece por ele.

## secrets-no-docker
- Senha não vai na imagem, nem no Git, nem no Compose versionado.
- Com secrets do Compose, ela chega como arquivo em /run/secrets.
- Muitas imagens oficiais leem o arquivo por variáveis terminadas em _FILE.
- Em nuvem, use o cofre dela, como o AWS Secrets Manager.

## auditoria-e-resposta
- O CIS Benchmark é a lista pública de boas configurações, e ferramentas conferem por você.
- O Falco avisa quando um container faz algo estranho, como abrir um shell.
- Em um incidente, isole da rede antes de desligar: apagar destrói as provas.
- Troque todas as senhas que o container conhecia.

## imagens-menores
- Meça com docker history antes de cortar.
- Os maiores ganhos são o multi-stage, a base slim e as dependências só de produção.
- Apagar em outra instrução não reduz nada: limpe na mesma.
- O que pesa no deploy é a camada que muda, e não o tamanho total.

## performance-de-containers
- Um processo em container roda na mesma velocidade que fora dele: é um processo comum.
- Os suspeitos de sempre são throttling, bind mount no Mac e no Windows e banco na camada gravável.
- Diga ao programa quanto de memória e CPU ele tem.
- Meça antes e depois, mudando uma coisa por vez.

## benchmark-e-capacidade
- Descubra primeiro quanto um container aguenta, com os limites de produção.
- Olhe o p95, e não a média.
- Conta: pico dividido pela capacidade de um, mais folga e mais um para falhas.
- Teste em um ambiente parecido, com a carga saindo de outra máquina.

## logs-no-docker
- Escreva os logs na saída padrão, e não em arquivo dentro do container.
- O driver padrão, json-file, não tem limite e pode encher o disco.
- Configure a rotação: 3 arquivos de 10 MB já bastam em muitos casos.
- O log some junto com o container. Em produção, envie para um lugar central.

## metricas-de-containers
- docker stats mostra o consumo ao vivo, sem histórico.
- cAdvisor coleta por container, o Prometheus guarda e o Grafana desenha.
- Os sinais que importam: memória perto do limite, CPU freada e reinícios.
- Métrica do container não diz se o usuário está bem. Meça também a aplicação.

## diagnosticar-containers
- A ordem é estado, logs, configuração, recursos e rede.
- Guarde logs e inspect antes de reiniciar ou remover.
- Formule uma hipótese e teste uma coisa por vez.
- Quando achar a causa, conserte no Dockerfile ou no Compose, e não dentro do container.

## container-que-nao-sobe
- Leia os logs e o código de saída antes de qualquer coisa.
- Exited (0) logo no início quer dizer que o processo principal terminou.
- Para olhar por dentro, troque o entrypoint por um shell.
- exec format error é arquitetura errada ou script sem a primeira linha.

## runbook-de-containers
- Runbook é o passo a passo escrito antes do problema.
- Ele traz como ver a saúde, como voltar a versão e quem chamar.
- Atualize imagens e motor em uma rotina, e não só no susto.
- Ensaie: um roteiro nunca seguido costuma estar errado.

## pipeline-de-imagens
- A ordem é conferir, construir, testar, escanear, publicar e assinar.
- O barato e rápido vem primeiro, para falhar cedo.
- Teste a imagem pronta: ela precisa subir e responder.
- Pull request constrói e testa. Só a main publica.

## build-no-github-actions
- setup-buildx, login, metadata e build-push são as quatro ações da Docker.
- Com type=gha, o cache fica guardado entre uma execução e outra.
- Em pull request, construa sem publicar.
- Na AWS, use OIDC: uma identidade temporária, sem chave guardada.

## deploy-com-docker
- O servidor baixa a imagem pronta. Ele não constrói.
- Com o Compose há alguns segundos de pausa. Para muita gente, isso basta.
- Para não cair, suba a nova ao lado, espere ficar saudável e só então troque o proxy.
- Todo deploy precisa de uma volta ensaiada.

## testcontainers
- O teste sobe um banco real, em um container, e apaga ao terminar.
- A porta é sorteada: pergunte à biblioteca, e não escreva 5432.
- Use a mesma versão do banco de produção.
- Suba um container por arquivo de testes e limpe os dados entre eles.

## docker-swarm
- Swarm junta várias máquinas com Docker em um cluster.
- Você declara quantas réplicas quer, e ele mantém esse número.
- Managers decidem e workers executam. Use 3 ou 5 managers, sempre um número ímpar.
- É mais simples do que o Kubernetes, com um ecossistema bem menor.

## servicos-no-swarm
- docker stack deploy publica um arquivo no formato do Compose no cluster.
- A parte deploy define réplicas, limites e como atualizar.
- Com start-first e failure_action rollback, a troca é gradual e volta sozinha se falhar.
- Secrets são criptografados e chegam em /run/secrets.

## podman-e-outras-ferramentas
- A imagem é padrão OCI: feita em uma ferramenta, roda nas outras.
- Podman não tem daemon e roda sem root por padrão, com quase os mesmos comandos.
- Skopeo copia e inspeciona imagens sem baixar, e o Buildah constrói sem daemon.
- Colima e Rancher Desktop substituem o Docker Desktop no notebook.

## qual-orquestrador
- Um servidor só: Compose. Poucos, com time pequeno: Swarm ou um serviço gerenciado.
- Na AWS, sem querer cuidar de cluster: ECS com Fargate.
- Kubernetes vale quando há muitos serviços e gente para operar.
- O ECS não lê compose.yaml: ele usa a própria Task Definition.

## laboratorios-de-docker
- Faça na ordem: cada laboratório usa o anterior.
- Só passe adiante quando a conferência der certo.
- Quebre de propósito: os erros que você provoca são os que vai reconhecer depois.
- No fim, apague o que criou com down -v.

## projeto-full-stack-com-docker
- Seis serviços, duas redes e uma porta aberta, a do proxy.
- A API e o worker usam a mesma imagem, com comandos diferentes.
- A migration roda uma vez, antes da API.
- Tudo sobe com um comando, e só o que precisa de disco tem volume.

## projetos-avancados-de-docker
- Escolha pelo que você quer aprender, e não pelo tamanho.
- Cada projeto termina com uma prova, e não com uma impressão.
- Escreva um README que outra pessoa consiga seguir.
- Meça antes e depois: números contam mais do que adjetivos.

## projeto-final-de-docker
- Junte a stack, o pipeline, a segurança, a observabilidade e o deploy.
- A mesma imagem passa por todos os ambientes, identificada pelo digest.
- O projeto só termina quando você derruba, restaura e volta a versão.
- Se algo não faz falta, deixe de fora e escreva o motivo.

## cheat-sheet-de-comandos-docker
- Procure pelo que você quer fazer, e não pelo nome do comando.
- Emergência vem primeiro: logs, código de saída, disco e volta de versão.
- Antes de qualquer prune, olhe com docker system df e docker volume ls.
- Volume apagado não volta. Imagem e cache, sim.

## condominio-com-docker
- A plataforma registra encomendas, avisa o morador e só entrega a quem sabe o código.
- Cinco perigos guiam o desenho: imagem inchada, invasão que se espalha, senha vazada, ordem de partida e atualização que derruba.
- Tudo roda em uma máquina, com Docker Compose e sem orquestrador.
- Na troca de versão sob carga, o jeito comum falhou 134 vezes e o deste projeto, nenhuma.

## condominio-com-docker-arquitetura
- A regra de não conhecer o que não precisa vira rede: sem caminho, não há conversa.
- Só o proxy abre uma porta para fora, e ele não enxerga o banco.
- As exigências comuns ficam em um lugar, reaproveitadas com âncoras do YAML.
- Saúde e dependência no compose garantem a ordem de partida.
- No banco, cada serviço tem um usuário que só pode fazer o próprio trabalho.

## condominio-com-docker-imagens
- A oficina fica de fora da imagem: só viaja o que o programa usa.
- A ordem das linhas decide o que será refeito a cada mudança.
- A construção para se um teste falhar.
- Um programa em Go cabe em uma imagem sem sistema, sem shell e sem gerenciador de pacotes.

## condominio-com-docker-portaria
- A regra da encomenda não conhece banco, HTTP nem contêiner.
- A senha é lida de um arquivo, e o endereço vem do ambiente.
- Pronto quer dizer que o banco respondeu, e não só que o processo existe.
- Ao receber SIGTERM, o programa termina os pedidos em andamento e sai com código 0.

## condominio-com-docker-avisador
- O aviso pego fica invisível por uns segundos e reaparece se o trabalhador morrer.
- Uma chave por encomenda deixa o carteiro reconhecer a mensagem repetida.
- O próprio programa responde à checagem de saúde, porque a imagem não tem curl.
- A espera dobra a cada tentativa, para não soterrar um serviço que já está mal.

## condominio-com-docker-atualizacao
- A versão nova liga ao lado da antiga e só recebe gente depois de pronta.
- O Nginx recarrega a configuração sem cortar quem está no meio de um pedido.
- Uma versão quebrada é recusada, e a antiga nem percebe.
- Voltar atrás é religar o contêiner que ficou parado ao lado.

## condominio-com-docker-desempenho
- Vinte moradores pedem sem parar enquanto a versão é trocada.
- Recriar o contêiner no lugar perdeu 134 pedidos, com 1,2 segundo de silêncio.
- Na troca por cores, nenhum pedido se perdeu, e o maior intervalo foi de 40 ms.
- O cache rende muito no Go e pouco no Node.js deste projeto, que tem um pacote só.

## condominio-com-docker-testes-e-entrega
- Os muros entre as redes são testados com tentativas reais de atravessar.
- O avisador morre no meio do trabalho, e o aviso chega uma vez só.
- O banco cai, a portaria responde 503 e volta sozinha.
- Cada teste de proibição tem ao lado um que prova que o permitido funciona.
