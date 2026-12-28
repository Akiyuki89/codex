## o-que-e-ansible
- O Ansible lê uma receita em YAML e deixa cada servidor do jeito descrito nela.
- Ele roda na sua máquina e entra nos servidores por SSH, sem instalar programa fixo neles.
- O modelo é push: a ordem parte de você. No modelo pull, cada servidor busca a própria ordem.
- A mesma receita serve para um servidor ou para mil, e fica guardada no Git.

## idempotencia-no-ansible
- Você descreve como deve ficar, e o Ansible só mexe no que está diferente.
- Na segunda rodada, uma boa receita termina com changed=0.
- Módulos como apt, copy e user já conferem antes de agir.
- Comandos soltos, com command e shell, não sabem conferir: a conferência fica por sua conta.

## ansible-ou-terraform
- O Terraform cria e apaga recursos da nuvem. O Ansible arruma o que há dentro das máquinas.
- O Terraform guarda um arquivo de estado. O Ansible olha o servidor na hora.
- Mutável é consertar o servidor que existe. Imutável é trocá-lo por um novo.
- O casamento comum: o Terraform cria, o inventário dinâmico descobre, o Ansible configura.

## arquitetura-do-ansible
- O control node é a máquina de onde você roda o Ansible. Os managed nodes são os servidores.
- Um playbook tem plays, um play tem tarefas, e cada tarefa chama um módulo.
- O módulo viaja até o servidor, roda lá e devolve um JSON.
- Plugins trabalham do lado do control node: conectam, filtram dados e mostram a saída.

## instalar-o-ansible
- Você instala o Ansible só na máquina que manda, nunca nos servidores.
- ansible-core é o motor. ansible é o motor com dezenas de collections prontas.
- O pipx instala cada programa numa caixa separada e evita brigas de versão.
- Em equipe, fixe a versão num arquivo, para todos rodarem a mesma.

## laboratorio-do-ansible
- Quatro contêineres bastam: três servidores com SSH e uma máquina de controle.
- Todos os exemplos da trilha rodam neste laboratório.
- Errou feio? Recrie os servidores em segundos e comece de novo.
- Contêiner fingindo ser servidor serve para estudar, não para produção.

## ansible-cfg
- O Ansible usa um único ansible.cfg: o primeiro que encontrar.
- Variável de ambiente vence o arquivo. Variável do Ansible e opção de linha de comando têm regras próprias.
- ansible-config dump mostra só o que você mudou.
- ansible-doc traz o manual de cada módulo, com exemplos para copiar.

## inventario-do-ansible
- O inventário diz quais servidores existem e em que grupos eles estão.
- Pode ser escrito em INI ou em YAML. O resultado é o mesmo.
- Um grupo pode conter outros grupos, com a palavra children.
- O grupo all reúne todos, e ungrouped reúne quem ficou sem grupo.
- O comando ansible-inventory --graph desenha a árvore para você conferir.

## variaveis-no-inventario
- Arquivos em group_vars valem para um grupo. Arquivos em host_vars valem para um servidor.
- O mais específico vence: host ganha do grupo, e o grupo filho ganha do pai.
- Entre grupos no mesmo nível, vence o último em ordem alfabética, e isso surpreende.
- Um inventário por ambiente evita aplicar em produção o que era de teste.

## patterns-do-ansible
- O padrão escolhe os servidores: um nome, um grupo ou uma conta entre grupos.
- Dois-pontos soma, exclamação tira e o e comercial cruza.
- O --limit recorta a lista na hora de rodar, sem mexer no playbook.
- Antes de algo perigoso, confira com --list-hosts.

## inventario-dinamico
- O plugin de inventário consulta a nuvem e monta a lista na hora de rodar.
- As etiquetas das máquinas viram grupos, com keyed_groups.
- Filtre por ambiente, para que a produção nunca entre na lista de teste.
- O cache evita perguntar tudo de novo a cada comando.
- O plugin constructed cria grupos a partir de variáveis de qualquer inventário.

## conexao-ssh-no-ansible
- O Ansible usa o SSH do seu computador, com as suas chaves e o seu arquivo de configuração.
- A chave do servidor precisa ser conhecida antes, para ninguém se passar por ele.
- O ControlPersist mantém a porta aberta entre uma tarefa e outra.
- Servidor em rede privada se alcança por um bastion, com ProxyJump.

## become-no-ansible
- remote_user é quem entra. become é a troca de usuário depois de entrar.
- become: true vira root. become_user escolhe outro usuário.
- Ponha o become só nas tarefas que precisam.
- Sudo com senha pede a opção -K na hora de rodar.

## yaml-para-ansible
- YAML tem três peças: valor solto, lista com hífen e par de chave e valor.
- O recuo diz o que está dentro do quê. Use dois espaços e nunca a tecla Tab.
- Sem aspas, yes, no, on e off viram verdadeiro ou falso, e 1.10 vira 1.1.
- Valor que começa com chaves duplas precisa de aspas.
- A barra vertical guarda as quebras de linha, e o sinal de maior junta tudo numa linha.

## variaveis-no-ansible
- Uma variável guarda um valor com nome, usado entre chaves duplas.
- vars fica no play, vars_files vem de um arquivo, e a opção -e vem da linha de comando.
- register guarda a resposta de uma tarefa. set_fact guarda uma conta feita no caminho.
- O valor passado com -e vence todos os outros.

## facts-do-ansible
- Facts são dados que o Ansible descobre sozinho: sistema, memória, discos, endereços.
- Leia-os por ansible_facts, como em ansible_facts['distribution'].
- A coleta custa tempo. Desligue quando não for usar ou peça só uma parte.
- O cache guarda a ficha entre uma execução e outra.
- Você pode deixar uma ficha própria no servidor, em /etc/ansible/facts.d.

## precedencia-de-variaveis-no-ansible
- Quando a mesma variável aparece em dois lugares, vence a mais próxima da tarefa.
- O defaults da role é o mais fraco. O -e da linha de comando é o mais forte.
- Valor que você quer deixar trocar vai em defaults. Valor que não deve mudar vai em vars.
- hostvars lê as variáveis de outro servidor, e groups lista quem está em cada grupo.

## jinja2-no-ansible
- Entre chaves duplas vai uma expressão: variável, conta, filtro ou escolha.
- A barra vertical passa o valor por um filtro, como numa linha de montagem.
- A palavra is faz um teste e devolve verdadeiro ou falso.
- default dá um valor para quando a variável não existe. mandatory reclama.
- No when, não se usam chaves: ali tudo já é expressão.

## templates-do-ansible
- O módulo template preenche um arquivo modelo e o grava no servidor.
- Chaves duplas escrevem um valor. Chave com porcentagem dá uma ordem, como if e for.
- O hífen dentro da marca apaga a quebra de linha que sobraria.
- validate testa o arquivo antes de trocar o antigo.
- Com --diff você vê a mudança linha a linha.

## filtros-de-dados-no-ansible
- selectattr escolhe itens da lista. map tira um campo de cada um.
- dict2items transforma um dicionário em lista, para poder percorrer.
- combine junta dois dicionários, e o segundo vence.
- regex_search acha um pedaço de texto, e regex_replace troca.
- Quando a expressão fica ilegível, escreva um filtro seu em Python.

## comandos-ad-hoc
- O comando ansible faz uma tarefa só, em quantos servidores você escolher.
- A forma é sempre alvo, módulo com -m e argumentos com -a.
- Sem -m, o módulo é o command, que roda um programa.
- Bom para perguntar e para urgências. Se vai repetir, vire playbook.

## command-ou-shell-no-ansible
- Antes de rodar um comando, procure um módulo que faça o mesmo.
- command roda um programa direto. shell passa pelo terminal e entende pipe e redirecionamento.
- raw nem precisa de Python no servidor. script leva um arquivo seu e o executa lá.
- creates e removes evitam rodar de novo o que já foi feito.
- changed_when ensina ao Ansible quando houve mudança de verdade.

## pacotes-servicos-e-usuarios
- Pacotes: apt no Debian e no Ubuntu, dnf na família Red Hat, package quando o nome é igual nos dois.
- present instala se faltar. latest também atualiza, e pode surpreender.
- Serviços: started é ligar agora, e enabled é ligar no boot. São duas coisas.
- Usuários: append com groups acrescenta. Sem append, os outros grupos são retirados.
- authorized_key põe a chave pública de alguém no lugar certo, com a permissão certa.

## arquivos-no-ansible
- file cuida de pastas, atalhos, dono e permissão. copy leva um arquivo.
- template é um copy que preenche lacunas.
- stat pergunta se existe, e find procura vários por idade ou nome.
- fetch traz do servidor para a sua máquina.
- Escreva a permissão entre aspas e com zero na frente, como em '0644'.

## lineinfile-e-blockinfile
- lineinfile garante que uma linha exista. Com regexp, troca a que já existe.
- blockinfile cuida de um trecho inteiro, entre duas marcas.
- replace troca todas as ocorrências de um texto.
- Se o arquivo é todo seu, use template. Se é do sistema, mexa só no pedaço.

## apis-com-ansible
- uri faz requisições HTTP e entende JSON na ida e na volta.
- status_code diz quais respostas contam como sucesso.
- O uri não é idempotente: pergunte antes, crie só se faltar.
- Para DNS e firewall, há módulos prontos que conferem sozinhos.
- Token vai no cabeçalho, com no_log, e nunca no endereço.

## downloads-com-ansible
- get_url baixa um arquivo e confere a soma de verificação.
- unarchive extrai. remote_src diz que o pacote já está no servidor.
- git clona um repositório na versão que você fixar.
- Sem checksum, você instala o que vier, inclusive um arquivo trocado.
- Fixe a versão numa variável, e a atualização vira mudar uma linha.

## assert-debug-e-wait-for
- debug mostra um texto ou uma variável inteira.
- assert para a receita quando uma condição não vale, com a sua mensagem.
- wait_for espera uma porta, um arquivo ou uma frase aparecer.
- Quase todo módulo devolve changed, failed e msg, mais os campos próprios.

## playbooks-do-ansible
- Um playbook é um arquivo YAML com um ou mais plays.
- Cada play une um grupo de servidores a uma lista de tarefas.
- As tarefas rodam na ordem escrita, e cada uma termina em todos antes da próxima.
- Um servidor que falha sai da fila, e os outros continuam.
- Dê nome a tudo: o nome é o que aparece na saída às três da manhã.

## ordem-do-playbook
- A ordem é fixa: facts, pre_tasks, roles, tasks, post_tasks.
- Os handlers rodam em três momentos: depois das pre_tasks, depois das tasks e depois das post_tasks.
- import é lido antes de começar. include é lido na hora.
- Use import por padrão, e include quando o arquivo depende de um valor.
- import_playbook junta vários playbooks num só.

## when-no-ansible
- when decide, em cada servidor, se a tarefa roda.
- Ali dentro não se usam chaves duplas: tudo já é expressão.
- Uma lista de condições quer dizer que todas precisam valer.
- Dá para decidir pelo resultado de uma tarefa anterior, com is changed, is failed ou rc.
- Com loop, a pergunta é feita a cada volta.

## loops-no-ansible
- loop repete a tarefa para cada item da lista. O item da vez se chama item.
- loop_control deixa a saída curta com label e dá outro nome ao item com loop_var.
- until repete até a condição valer, com retries tentativas e delay segundos entre elas.
- Módulos de pacote aceitam a lista inteira: ali não use loop.
- with_items é o jeito antigo. Ainda funciona, e em código novo use loop.

## erros-no-ansible
- failed_when diz o que conta como falha. changed_when diz o que conta como mudança.
- block junta tarefas. rescue roda se alguma falhar. always roda de qualquer jeito.
- Depois de um rescue bem-sucedido, o servidor continua na execução.
- ignore_errors segue em frente sem resolver nada. Quase sempre há opção melhor.
- Servidor inalcançável não cai no rescue.

## handlers-no-ansible
- Um handler é uma tarefa que só roda se outra avisar, com notify, e só se ela mudou algo.
- Vários avisos viram uma execução só, no fim.
- A ordem é a da lista de handlers, e não a dos avisos.
- flush_handlers faz rodar agora. force_handlers faz rodar mesmo se houve falha.

## tags-e-recortes-no-ansible
- Uma tag é uma etiqueta na tarefa. --tags roda só as etiquetadas.
- --skip-tags roda tudo, menos elas.
- always roda sempre, e never só roda quando chamada pelo nome.
- --start-at-task começa do meio, e --step pergunta antes de cada passo.
- Depois do pedaço, rode a receita inteira pelo menos uma vez.

## check-mode-no-ansible
- --check diz o que mudaria e não muda nada.
- --diff mostra as linhas que saem e as que entram.
- command e shell são pulados no ensaio, e quem depende da resposta deles pode falhar.
- check_mode false obriga uma tarefa a rodar mesmo no ensaio. Use só em perguntas.
- Ensaio verde não garante estreia sem erro.

## delegate-to-e-run-once
- delegate_to executa a tarefa em outra máquina, com as variáveis do servidor da vez.
- run_once executa uma vez só, e o resultado vale para todos.
- delegate_to localhost traz a tarefa para a máquina de controle.
- Os facts colhidos na delegação vão para o servidor da vez, a menos que haja delegate_facts.

## paralelismo-no-ansible
- forks é o número de servidores atendidos ao mesmo tempo. O padrão é 5.
- Na estratégia linear, todos terminam uma tarefa antes da próxima. Na free, cada um corre no seu ritmo.
- throttle limita quantos fazem uma tarefa delicada ao mesmo tempo.
- async solta uma tarefa demorada em segundo plano, e async_status vê se terminou.

## rolling-update-com-ansible
- serial divide os servidores em lotes: a receita inteira termina num lote antes de começar o próximo.
- Se um lote inteiro falha, os seguintes nem começam.
- max_fail_percentage diz quantas falhas você aceita por lote.
- any_errors_fatal para tudo na primeira falha.
- A ordem em cada servidor é tirar da fila, atualizar, testar e devolver.

## roles-no-ansible
- Uma role é uma pasta com nomes combinados: tasks, handlers, templates, defaults e outros.
- O Ansible acha cada peça pelo nome da pasta, sem você importar nada.
- O playbook fica curto: diz em quem aplicar e quais roles usar.
- import_role é lido antes de começar, e include_role, na hora.
- Uma role faz um trabalho só, e o nome diz qual.

## parametros-e-dependencias-de-roles
- defaults é o que se pode trocar. vars é o que não se deve trocar.
- argument_specs é o contrato: tipos, obrigatórios e escolhas válidas, conferidos antes de começar.
- dependencies em meta chama outras roles antes desta.
- O contrato também vira documentação, lida com ansible-doc.

## collections-do-ansible
- Uma collection é um pacote com módulos, plugins e roles de um assunto.
- O nome completo tem três partes: namespace, collection e módulo.
- O requirements.yml lista o que o projeto usa, com as versões.
- O Galaxy é a loja pública. Uma empresa pode ter a sua.
- Fixe a versão, senão cada máquina instala uma diferente.

## criar-uma-collection
- O galaxy.yml é a etiqueta: nome, versão, autores e dependências.
- build gera um arquivo tar.gz, e install o instala em qualquer máquina.
- Dentro da empresa, um repositório Git com etiquetas já resolve.
- Uma versão publicada não muda. Errou? Publique a próxima.

## organizar-um-repositorio-ansible
- Um inventário por ambiente, com os seus group_vars dentro.
- Playbooks por assunto, e um site.yml que chama todos.
- Roles na pasta roles, collections listadas em requirements.yml.
- Os nomes seguem uma regra só, e o README ensina a rodar.
- Nada de senha aberta e nada de pasta baixada no Git.

## ansible-vault
- O Vault cifra um arquivo inteiro ou um valor só, com uma senha.
- O arquivo cifrado pode ir para o Git. A senha que o abre, nunca.
- Na hora de rodar, o Ansible decifra na memória, sem gravar o texto aberto.
- Guarde os segredos num vault.yml com prefixo vault_ e aponte para eles num arquivo aberto.

## vault-ids-e-rotacao
- Um vault ID é um nome para cada senha, como teste e producao.
- Quem só mexe em teste recebe só a chave de teste.
- A senha pode vir de um script que consulta um gerenciador de segredos.
- rekey troca a senha do cofre. Isso não troca o segredo que está dentro.

## segredos-fora-dos-logs
- Desde o ansible-core 2.22, valores que o Ansible sabe serem secretos viram $REDACTED$ em toda saída.
- Ele sabe dos valores do Vault, das senhas digitadas e das opções marcadas como no_log.
- Segredo vindo de outro lugar precisa ser registrado, com o filtro register_secret.
- no_log na tarefa esconde o resultado inteiro, e continua sendo a proteção mais ampla.
- Um cofre externo entrega o segredo na hora, com registro de quem leu.

## menor-privilegio-no-ansible
- A máquina de controle abre todas as portas: proteja-a mais que os servidores.
- Um usuário próprio para o Ansible, com chave, e nunca o root direto.
- Limitar o sudo por comando não funciona com o Ansible. Limite quem, de onde e quando.
- log_path guarda o que foi feito. O servidor também anota cada módulo.
- Collection e role de terceiros rodam como root: fixe a versão e leia antes.

## hardening-com-ansible
- Hardening é diminuir as formas de entrar: menos portas, menos programas, menos poder.
- O CIS Benchmark é a lista de conferência mais usada. Siga-a com critério.
- No SSH, só chave, sem root e com poucas tentativas.
- No firewall, libere o SSH antes de negar o resto.
- Teste a entrada numa segunda janela antes de fechar a primeira.

## conformidade-com-ansible
- Atualize em lotes, um grupo pequeno primeiro, e reinicie só se o sistema pedir.
- auditd anota quem mexeu em arquivos importantes.
- AIDE tira uma foto dos arquivos e avisa se algum mudou.
- Uma receita que só confere, com assert, vira um relatório de conformidade.

## manutencao-linux-com-ansible
- O seu programa vira um serviço com um arquivo de unidade e daemon_reload.
- cron agenda, e o campo name é o que evita linhas repetidas.
- Relógio errado quebra certificado, log e login: configure o NTP em todos.
- logrotate impede que o registro encha o disco.
- Backup só existe depois que você testou a volta.

## nginx-e-tls-com-ansible
- O nginx recebe a visita, cuida do cadeado e repassa para a aplicação.
- A collection community.crypto cria chave e certificado sem comando solto.
- Certificado autoassinado serve para teste. Para o público, use o Let's Encrypt.
- Teste a configuração inteira antes de recarregar.
- Vigie a data de validade com uma receita que só confere.

## docker-com-ansible
- A collection community.docker cuida de imagens, contêineres, redes e volumes.
- O repositório oficial do Docker entra com deb822_repository, com a chave conferida.
- docker_container recria o contêiner só quando algo mudou.
- Fixe a versão da imagem, e nunca use latest em servidor.
- state healthy espera o teste de saúde passar.

## deploy-com-docker-e-ansible
- O template gera o compose.yml e o arquivo de ambiente de cada servidor.
- docker_compose_v2 sobe o projeto e espera os testes de saúde.
- O segredo vai num arquivo 0600, e não dentro do compose.yml.
- Com serial, um servidor troca de versão enquanto o outro atende.
- A versão é uma variável só. Voltar atrás é rodar com o número antigo.

## kubernetes-com-ansible
- Os módulos falam com a API do cluster. O play roda no localhost.
- kubernetes.core.k8s cria, altera e apaga qualquer objeto.
- wait espera o objeto ficar pronto antes de seguir.
- O módulo helm instala e atualiza charts.
- Para entrega contínua, prefira o GitOps. O Ansible prepara o terreno.

## nuvem-com-ansible
- Os módulos de nuvem falam com a API e rodam no localhost.
- O nome ou a etiqueta é o que torna a criação idempotente.
- add_host põe a máquina recém-criada no inventário da própria execução.
- wait_for_connection espera o SSH da máquina nova responder.
- Os outputs do Terraform chegam ao Ansible em JSON.

## windows-com-ansible
- O Ansible controla o Windows, mas não roda nele. A máquina de controle é Linux.
- A entrada é WinRM, PSRP ou SSH, sempre cifrada.
- Os módulos são outros, das collections ansible.windows, community.windows e microsoft.
- win_powershell roda um script e sabe dizer se algo mudou.
- win_updates instala atualizações e reinicia quando preciso.

## redes-com-ansible
- O módulo de rede roda no control node, porque o aparelho não tem Python.
- network_cli digita comandos por SSH. NETCONF e RESTCONF trocam dados estruturados.
- Módulos de recurso, como ios_vlans, descrevem o estado inteiro.
- Backup antes de mudar, sempre, e guardado no Git.
- Grave a configuração, senão ela some quando o aparelho reiniciar.

## ansible-mais-rapido
- Ligue o profile_tasks e descubra qual tarefa gasta o tempo antes de mexer em qualquer ajuste.
- Mais forks atendem mais servidores juntos, e o pipelining corta viagens em cada tarefa.
- Coletar facts custa em todo servidor: desligue, peça só um pedaço ou guarde em cache.
- Uma lista de pacotes numa tarefa só vale mais que um loop de pacotes.
- API de nuvem tem limite de pedidos: cache no inventário e throttle evitam a recusa.

## ansible-lint
- O ansible-lint lê o texto e aponta erros e maus hábitos, sem tocar em servidor nenhum.
- Os perfis vão de min a production, e cada um soma regras ao anterior.
- A opção --fix conserta sozinha uma parte das regras. Revise a mudança antes de gravar.
- Para discordar de uma regra num ponto, use noqa com o nome dela e um motivo.

## molecule
- O Molecule cria um servidor descartável, aplica a role, confere o resultado e apaga tudo.
- No passo idempotence, a role roda de novo e precisa terminar sem nenhuma mudança.
- O verify confere o que o usuário veria: a página responde, a porta está aberta.
- No dia a dia, use converge e verify, e deixe o test completo para o fim.

## depurar-playbooks
- A mensagem de erro traz o arquivo, a linha e a cadeia de causas. Leia-a inteira antes de mexer.
- Um -v mostra o resultado de cada tarefa, e -vvv mostra a conexão SSH.
- O módulo debug revela o valor e o tipo de uma variável.
- O debugger para na tarefa que falhou, deixa você corrigir o valor e tentar de novo.
- Guarde o registro em arquivo: o erro de ontem à noite já saiu da tela.

## erros-comuns-do-ansible
- UNREACHABLE é problema de caminho: nome, rede, chave ou usuário. A receita nem começou.
- FAILED quer dizer que o Ansible entrou e a tarefa deu errado.
- Missing sudo password é permissão, e undefined é nome errado ou variável fora do alcance.
- Falhou no meio? Corrija e rode a receita inteira de novo. A idempotência cuida do que já estava pronto.

## pipeline-do-ansible
- O pipeline repete em toda mudança as conferências que você faria à mão.
- A ordem vai do barato ao caro: inventário, lint, sintaxe, Molecule e ensaio.
- Guarde as conferências num script, para rodar igual no seu computador e no CI.
- Chave SSH e senha do cofre vêm dos segredos do CI, só na etapa que precisa delas.
- Pedido vindo de fora do time nunca recebe segredo.

## deploy-e-rollback-com-ansible
- Antes da produção, uma pessoa lê o ensaio e aprova.
- Cada versão vai para a sua pasta, e um atalho aponta para a que está no ar.
- O teste de fumaça bate na porta logo depois da troca.
- Se o teste falha, o rescue devolve o atalho à versão anterior e avisa.
- Registre quem publicou, qual versão e quando.

## awx
- O AWX guarda inventários, credenciais e projetos, e roda os playbooks num lugar central.
- Um job template junta receita, inventário e credencial num botão com permissão.
- A credencial é usada sem ser mostrada, nem para quem aperta o botão.
- O survey pergunta o que falta, como a versão, antes de rodar.
- A última versão do AWX é de julho de 2024. O produto com suporte é o Ansible Automation Platform.

## criar-modulos-do-ansible
- Procure antes: quase sempre já existe módulo, ou o uri resolve.
- Um módulo recebe parâmetros, compara o estado atual com o pedido e só muda se for diferente.
- Ele termina com exit_json, que diz se mudou, ou com fail_json, que explica o erro.
- Respeite o check_mode: no ensaio, responda o que mudaria sem mudar.
- Código que dois módulos usam vai para module_utils.

## criar-plugins-do-ansible
- Módulo roda no servidor. Plugin roda na máquina de controle.
- Um filtro transforma um valor, e um lookup busca um valor fora do Ansible.
- Um callback reage ao que acontece, e um plugin de inventário traz a lista de servidores.
- O action plugin roda aqui antes de um módulo rodar lá.
- Cada tipo tem a sua pasta ao lado do playbook, como filter_plugins.

## execution-environments
- Um execution environment é uma imagem de contêiner com o Ansible e tudo de que ele precisa.
- O ansible-builder monta a imagem a partir de um arquivo curto.
- O ansible-navigator roda playbooks dentro dela, no terminal.
- O ansible-runner é a peça que outros programas usam para chamar o Ansible.
- Sozinho e com um projeto pequeno, um ambiente do pipx basta.

## laboratorios-de-ansible
- Leia o pedido, tente sozinho e só depois abra o gabarito.
- Todo exercício tem uma prova: um comando que mostra se deu certo.
- A segunda execução sem mudanças faz parte da prova.
- Errou feio? Recrie os servidores do laboratório e comece de novo.

## laboratorios-avancados-de-ansible
- Um template pode ler dados de outros servidores com hostvars.
- Publicar um contêiner termina com um teste de saúde, e não com o contêiner criado.
- No rolling update, a prova é a página responder durante toda a troca.
- Uma role sem teste é uma promessa. O Molecule cobra a promessa.

## projeto-final-de-ansible
- O Terraform cria as máquinas e põe as etiquetas. O inventário dinâmico lê as etiquetas.
- O site.yml conta a história na ordem: base, Docker, banco, aplicação e porta de entrada.
- As imagens da API em NestJS e do site em Next.js são construídas no CI, e nunca no servidor.
- Só a porta de entrada fala com a rua, e fala com TLS.
- As senhas moram no gerenciador de segredos da nuvem e passam pelo Ansible sem parar em arquivo do projeto.

## operacao-do-projeto-final-de-ansible
- Alarme bom avisa o que o cliente sente: página fora, lentidão, certificado perto do fim.
- O backup sai toda noite do servidor para outro lugar, e a volta é ensaiada por playbook.
- A versão chega à produção pelo pipeline, com aprovação, e volta com um número.
- Um runbook é um passo a passo que funciona às três da manhã, e o melhor é o que é playbook.

## cheat-sheet-de-comandos-ansible
- Antes de aplicar, a dupla --check --diff mostra o que mudaria.
- --limit escolhe servidores, e --tags escolhe tarefas.
- Para saber de onde vem um valor, use ansible-inventory --host.
- ansible-doc é a documentação completa, sem internet.

## cheat-sheet-de-modulos-ansible
- Procure a tarefa na tabela antes de pensar em shell.
- Escreva o nome completo do módulo, como ansible.builtin.copy.
- when, loop, register e notify acompanham qualquer módulo.
- Aspas em volta de tudo que começa com duas chaves.

## bibliotecas-com-ansible
- O projeto mantém servidores iguais em dois ambientes, com o mesmo código para os dois.
- Quatro perigos guiam o desenho: servidor diferente dos irmãos, senha no repositório, versão ruim em todos e conferência lenta.
- O laboratório tem doze servidores em contêineres, e passar a vinte é mudar uma linha.
- Uma versão quebrada chegou a um servidor só, e nenhum leitor recebeu erro.

## bibliotecas-com-ansible-arquitetura
- A role não sabe em que ambiente está nem como os servidores se chamam.
- Tudo o que difere entre homologação e produção cabe em um arquivo curto por ambiente.
- O contrato da role recusa valores errados antes de tocar no servidor.
- O playbook é o único lugar que liga servidores a roles.

## bibliotecas-com-ansible-papeis
- Cada tarefa descreve como a coisa deve ficar, e não o que fazer.
- Cada versão fica na própria pasta, e um link diz qual está valendo.
- O validate testa a configuração antes de ela substituir a antiga.
- A role só termina quando a versão certa responde.

## bibliotecas-com-ansible-segredos
- O arquivo cifrado vai para o Git, e a senha que o abre não vai.
- Cada ambiente tem a própria senha, e uma não abre o cofre do outro.
- A variável pública aponta para a secreta, e uma busca no projeto encontra as duas.
- No servidor, o segredo fica em um arquivo que só o root lê.

## bibliotecas-com-ansible-ondas
- A primeira onda tem um servidor só, e uma falha nela impede as outras.
- Antes de mexer, o servidor sai da porta de entrada e termina os pedidos em andamento.
- Se a versão nova não responde, o link volta para a anterior e o serviço religa.
- O servidor só volta a receber gente depois que o balanceador confirma.

## bibliotecas-com-ansible-desempenho
- A conferência de nove servidores caiu de 17,9 para 10 segundos, com quatro linhas de configuração.
- Trocar os oito de uma vez perdeu 61 pedidos quando a versão era boa.
- Com a versão ruim, foram mais de 14 mil erros e o site fora do ar.
- Em ondas, nenhum leitor recebeu erro, nem com a versão ruim.

## bibliotecas-com-ansible-testes-e-entrega
- A segunda execução tem de terminar com zero mudanças em todos os servidores.
- O modo de conferência mostra o que alguém mudou à mão, sem consertar.
- A versão ruim faz parte dos testes, e a prova é que só a cobaia a recebeu.
- Rodar a conferência toda noite transforma surpresa em aviso.
