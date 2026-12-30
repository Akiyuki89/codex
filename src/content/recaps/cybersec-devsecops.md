## o-que-e-ciberseguranca
- Cibersegurança protege pessoas, dados e serviços que dependem de computadores.
- O trabalho nunca termina, porque tudo em volta muda.
- Envolve tecnologia, processos e pessoas, na mesma medida.
- Prevenir, perceber e se recuperar são três partes do mesmo trabalho.
- Comece por saber o que você tem e o que não pode perder.

## quem-ataca-e-por-que
- A maior parte dos ataques busca dinheiro e varre a internet inteira.
- Ser pequeno não protege; ser difícil protege.
- Dentro de casa há descuido muito mais do que maldade.
- Pense em quem se interessaria por você, com que tempo e recurso.
- Descubra primeiro o que aconteceu; quem foi quase nunca muda o conserto.

## como-um-ataque-acontece
- Um ataque passa por várias etapas, e cada uma deixa rastro.
- A entrada quase nunca é o objetivo final.
- Entre entrar e causar o estrago há um intervalo, e ele é a sua chance.
- O MITRE ATT&CK dá nome às etapas e às técnicas.
- Para cada etapa, pergunte o que impede e o que avisa.

## atacar-para-defender
- O curso explica por que cada falha existe, como aparece e como se corrige.
- Não há passo a passo de invasão; a prática ofensiva fica em plataformas próprias.
- Siga a ordem da base se está começando, e pule à vontade se já conhece.
- Leia, faça, anote e explique com as suas palavras.
- Tudo que se pratica é no seu laboratório, com alvos seus.

## as-areas-da-ciberseguranca
- Red team testa, blue team defende, purple team junta os dois.
- Há muito trabalho de construir, organizar e ensinar, além de atacar e defender.
- A maior porta de entrada costuma ser a defesa.
- Escolha pelo dia a dia que agrada, e não pelo nome bonito.
- A mesma pessoa muda de área várias vezes na vida.

## hacker-cracker-e-pesquisador
- Hacker, na origem, é quem gosta de entender e reinventar coisas.
- O que torna um ato criminoso é a falta de autorização, e não a técnica.
- Chapéu cinza acha que ajuda sem pedir licença, e corre risco de verdade.
- Pesquisador avisa quem pode corrigir e dá tempo.
- Escreva pesquisador ou invasor quando quiser ser claro.

## o-que-a-lei-brasileira-permite-e-proibe
- Estudar segurança e ter ferramentas é permitido; o uso é que pode ser crime.
- Acessar sistema de outra pessoa sem autorização é crime, com ou sem senha.
- A falta de aviso de proibido não é permissão.
- Dados pessoais que você encontra trazem deveres.
- Em dúvida, não faça; pergunte ao dono ou a um advogado.

## autorizacao-por-escrito
- Sem papel, não há teste; conversa não conta.
- Quem assina precisa ter poder sobre o sistema.
- O escopo diz o que está dentro e o que está fora.
- Nuvem e fornecedores têm regras próprias, e podem precisar autorizar também.
- Combine o telefone de emergência e a hora de parar.

## as-suas-contas-o-seu-celular-e-a-sua-casa
- Comece pelo e-mail, que abre a porta de todas as outras contas.
- Gerenciador de senhas e passkeys acabam com a senha repetida.
- Atualize e proteja o celular pensando em roubo com a tela aberta.
- Backup que nunca foi testado é só uma esperança.
- Troque a senha do roteador e ponha visitas em outra rede.

## o-que-a-internet-ja-sabe-sobre-voce
- Pedaços inofensivos, juntos, contam muito sobre você.
- Procure o seu nome, os seus e-mails e o seu CPF nos lugares certos.
- Dado vazado não volta; o que muda é a sua defesa em volta dele.
- Feche o que ninguém precisa ver e apague contas esquecidas.
- Pesquise só sobre você, ou com permissão da pessoa.

## o-que-um-sistema-operacional-protege
- O sistema operacional fica entre os programas e a máquina, e decide cada pedido.
- Ele protege quatro coisas: memória, arquivos, aparelhos e rede.
- Cada decisão responde a três perguntas: quem pede, o que quer e se pode.
- Se o próprio sistema for dominado, nenhuma proteção acima dele é confiável.

## modo-usuario-e-modo-kernel
- O kernel é o núcleo do sistema, e só ele roda no modo que pode tudo.
- Os programas rodam no modo usuário e pedem ao kernel o que precisam.
- Esse pedido se chama chamada de sistema, ou syscall.
- Um defeito no kernel ou em um driver vale por todas as proteções de cima.
- Menos drivers e sistema atualizado reduzem esse risco.

## memoria-processos-e-isolamento
- Um processo é um programa em execução, com memória, dono e arquivos próprios.
- O mesmo endereço em dois processos aponta para lugares diferentes da memória real.
- O ASLR sorteia os endereços a cada execução, para que ninguém possa contar com eles.
- Dados não devem ser executados como código: é a proteção chamada NX ou DEP.
- Sandbox é colocar um programa em um mundo ainda menor, com só o necessário.

## atualizacoes-e-correcoes
- Quando a correção sai, o defeito fica conhecido por todos, inclusive por quem ataca.
- Comece pelo que está exposto à internet e pelo que já está sendo atacado.
- Teste em poucas máquinas, espalhe aos poucos e confira se foi instalado.
- Sistema sem suporte não recebe correção: troque ou isole.
- Atualização baixada e sem reiniciar não protege o kernel.

## usuarios-e-permissoes-para-defesa
- Para o Linux, quem conta é o número do usuário, o UID, e não o nome.
- Dê acesso a grupos, e ponha as pessoas nos grupos.
- Procure arquivos que qualquer um pode escrever e programas com SUID.
- Só o root deve ter o UID 0.
- A umask decide como nascem os arquivos novos.

## sudo-e-menor-privilegio
- Ninguém trabalha como root: usa a conta comum e pede o poder quando precisa.
- A regra do sudo diz quem, em qual máquina, como quem e qual comando.
- Edite sempre com o visudo, que confere o texto antes de gravar.
- Cada uso e cada recusa ficam registrados com o nome da pessoa.
- Cuidado com comandos que abrem outros programas: eles entregam o poder todo.

## processos-e-servicos-para-defesa
- Pergunte a cada processo quem é o dono, quem é o pai e de onde veio o arquivo.
- Programa rodando a partir do /tmp, ou de um arquivo já apagado, pede investigação.
- Conheça a lista normal da sua máquina antes de precisar dela.
- Liste também o que inicia sozinho: serviços, timers e cron.
- O systemd tira poderes de um serviço com poucas linhas.

## logs-do-linux-para-defesa
- O journalctl reúne os registros, e o auth.log guarda os de acesso.
- Falhas de login são comuns. O que assusta é um acerto depois de muitas falhas.
- Log que só existe na máquina invadida pode ser apagado: mande cópia para fora.
- Relógio certo em todas as máquinas permite montar a linha do tempo.
- Segredo não entra em log.

## selinux-e-apparmor-para-defesa
- As permissões comuns olham a pessoa. Esta trava olha também o programa.
- Ela vale até para o root.
- O AppArmor usa o caminho dos arquivos, e o SELinux usa etiquetas.
- Existe um modo que só avisa, bom para testar antes de barrar.
- Recusa estranha com permissão certa? Procure a trava no log antes de desligá-la.

## contas-e-permissoes-no-windows
- No Windows, a identidade é um código chamado SID, e não o nome.
- Ao entrar, você recebe um token, que acompanha cada programa aberto.
- Cada arquivo tem uma lista de quem pode o quê, a ACL.
- Uma negação escrita na lista vence a permissão escrita no mesmo nível.
- SYSTEM pode mais que o administrador, e poucos serviços deveriam usá-la.

## registro-do-windows
- O registro guarda os ajustes do Windows e dos programas em chaves e valores.
- HKLM vale para a máquina toda, e HKCU, para a pessoa que entrou.
- As chaves Run e RunOnce fazem programas abrirem na entrada.
- Compare com uma cópia antiga: o que é novo aparece sozinho.
- Exporte a chave antes de mudar qualquer coisa.

## visualizador-de-eventos
- Cada acontecimento tem um número, o Event ID.
- 4624 é entrada, 4625 é falha, e 1102 é log apagado.
- O tipo de logon diz como a pessoa entrou: teclado, rede ou acesso remoto.
- Vários registros importantes vêm desligados de fábrica: ligue-os antes.
- Aumente o espaço do log e mande cópia para outra máquina.

## servicos-e-tarefas-agendadas-no-windows
- Um serviço fica ligado o tempo todo. Uma tarefa roda quando chega a hora ou o gatilho.
- Os dois rodam sem ninguém entrar, e por isso interessam a quem quer ficar escondido.
- Olhe a conta usada, o caminho do arquivo e quem criou.
- A pasta do programa não pode ser alterada por pessoas comuns.
- Os eventos 4697 e 4698 avisam quando algo novo é criado.

## uac-defender-e-smartscreen
- O SmartScreen pergunta de onde veio o arquivo e se ele é conhecido.
- O Defender olha o conteúdo e o comportamento do programa.
- O UAC pede confirmação antes de um programa usar o poder de administrador.
- Uma janela do UAC que você não esperava merece um Não.
- Acesso controlado a pastas ajuda contra programas que sequestram arquivos.

## powershell-para-defesa
- O PowerShell devolve objetos, e por isso filtrar e ordenar é direto.
- Ele já está em todo Windows, e quem ataca também sabe disso.
- Com o registro de blocos ligado, o conteúdo dos scripts vai para o evento 4104.
- A política de execução evita acidentes, e não ataques.
- Não o proíba: anote, limite e vigie.

## active-directory-a-base
- O domínio é um conjunto de máquinas e pessoas que confiam na mesma lista.
- O controlador de domínio guarda a lista e confere as senhas.
- Quem domina o controlador domina todas as máquinas.
- A conta de administrador do domínio só entra em controladores de domínio.
- LAPS dá uma senha diferente ao administrador local de cada máquina.

## reforcar-a-configuracao-hardening
- Hardening é diminuir os lugares por onde alguém pode entrar.
- A ordem é tirar, fechar, limitar, anotar e conferir.
- Mude pouco por vez, teste e saiba voltar.
- Meça antes e depois com uma ferramenta, e não persiga nota.
- Escreva a configuração como código, para ela não se desfazer com o tempo.

## cis-benchmarks
- Um CIS Benchmark é um guia gratuito de configuração segura para um produto.
- O nível 1 quase não atrapalha. O nível 2 é para ambientes mais sensíveis.
- Cada item diz o motivo, como conferir e como corrigir.
- Exceção é permitida, desde que escrita, com dono e prazo.
- A Microsoft tem as próprias listas, chamadas security baselines.

## criptografia-de-disco
- Sem criptografia, quem tira o disco lê tudo, mesmo sem saber a sua senha.
- Ela protege o aparelho desligado. Ligado e aberto, os dados estão à vista.
- BitLocker, FileVault e LUKS são os nomes no Windows, no Mac e no Linux.
- Guarde a chave de recuperação fora do aparelho, antes de precisar.
- Criptografia não substitui backup.

## secure-boot-e-tpm
- O perigo antes do sistema ligar é que nenhum antivírus está acordado.
- O Secure Boot só deixa rodar peças assinadas por quem a placa confia.
- O TPM é um chip que guarda chaves e registra como foi a partida.
- Juntos, eles fazem o disco só abrir em uma máquina que ligou como devia.
- Os certificados de 2011 começaram a vencer em junho de 2026: mantenha o sistema em dia.

## protecoes-do-macos
- Mac também é atacado, e a maioria dos casos começa com a pessoa autorizando.
- O Gatekeeper confere quem fez o programa e se a Apple já o examinou.
- O XProtect é o antivírus de fábrica e se atualiza sozinho.
- O SIP protege os arquivos do sistema até do administrador.
- FileVault, firewall e atualizações automáticas merecem uma conferência sua.

## modelos-osi-e-tcp-ip
- Cada camada embrulha a de cima e acrescenta um endereço ou um controle.
- O OSI tem sete camadas e serve para conversar; o TCP/IP tem quatro e é o que a internet usa.
- Camada 2 é a placa, camada 3 é o IP, camada 4 é a porta e camada 7 é o programa.
- Cada proteção enxerga só até certa camada, e por isso se usa mais de uma.

## enderecos-ip-mascaras-e-sub-redes
- O IPv4 tem 32 bits; a máscara diz quantos deles são o nome da rede.
- Quanto maior o número depois da barra, menor é a rede.
- Máquinas da mesma sub-rede falam direto; as outras passam pelo roteador.
- Endereço privado não circula na internet, mas isso não é uma proteção.
- Em log e regra de firewall, uma barra errada muda o alcance de tudo.

## ipv6-para-quem-defende
- Todo sistema atual liga o IPv6 sozinho, com um endereço fe80.
- Uma regra que só vale para IPv4 não protege o IPv6.
- Um anúncio de roteador dá endereço e saída a todas as máquinas da rede.
- No switch, o RA Guard só aceita anúncio vindo da porta do roteador.
- O IPv6 precisa de algumas mensagens ICMPv6: bloquear todas quebra a rede.

## portas-e-protocolos
- A porta é um número de 0 a 65535 que leva a conexão até um programa.
- Porta aberta tem programa ouvindo; fechada responde que não; filtrada não responde.
- O número é um costume, e não prova qual programa está ali.
- Serviço em 127.0.0.1 só atende a própria máquina.
- Compare as portas abertas com uma lista do que deveria estar aberto.

## tcp-e-udp
- O TCP combina antes de falar, numera tudo e confirma o que chegou.
- O UDP envia e segue: é rápido e não guarda memória da conversa.
- Muitas conexões que nunca se completam apontam para excesso de SYN.
- Serviço UDP aberto na internet pode ser usado para atacar terceiros.
- Os contadores do sistema mostram o problema antes de o site cair.

## dns
- Quase toda conexão começa com uma pergunta ao DNS, e por isso o registro dele vale ouro.
- O DNS comum não confere quem respondeu.
- O DNSSEC prova que a resposta é a verdadeira, mas não esconde a pergunta.
- DoT e DoH escondem a pergunta no caminho, mas não provam a resposta.
- Muitos nomes que não existem, vindos de uma máquina só, merecem investigação.

## dhcp-e-arp
- O DHCP dá endereço, saída e DNS a quem chega na rede.
- O ARP pergunta em voz alta quem tem um IP e acredita na resposta.
- Dois MACs para o mesmo IP, em pouco tempo, é um sinal a investigar.
- DHCP snooping e inspeção de ARP fazem o switch conferir as respostas.
- Criptografia de ponta a ponta reduz o estrago quando tudo isso falha.

## nat
- O roteador troca o endereço interno pelo público e anota a troca em uma tabela.
- De fora, todas as máquinas parecem uma só.
- Sem guardar IP, porta e hora, ninguém descobre qual máquina fez o acesso.
- O NAT não analisa nada: quem decide o que passa é o firewall.
- Cada redirecionamento de porta é uma máquina interna exposta à internet.

## roteadores-switches-e-vlans
- O switch entrega pelo MAC, dentro da rede; o roteador entrega pelo IP, entre redes.
- A VLAN separa aparelhos que estão no mesmo switch.
- Porta de acesso serve um aparelho; porta tronco leva várias VLANs.
- Separar não basta: a regra entre as VLANs fica no roteador ou firewall.
- Porta fixa em modo de acesso e VLAN nativa sem uso evitam o pulo entre VLANs.

## firewall
- Comece negando tudo e libere só o que tem motivo.
- O firewall com estado lembra a conversa e deixa a resposta voltar.
- A ordem importa: a primeira regra que decide encerra a leitura.
- Controle também a saída, porque um invasor precisa falar com o lado de fora.
- O que foi negado precisa ir para um log que alguém lê.

## proxy-proxy-reverso-e-waf
- O proxy fica do lado do usuário; o proxy reverso, do lado do servidor.
- O programa ouve só na própria máquina, e o proxy reverso é a única entrada.
- Quem escreve o X-Forwarded-For precisa ser o seu proxy, e não o visitante.
- O WAF compra tempo, mas não conserta a falha do código.
- Ligue o WAF primeiro em modo de detecção e estude os alarmes falsos.

## vpn
- A VPN cria um caminho cifrado entre duas pontas, por cima da internet.
- Quem olha o caminho vê que há uma VPN, mas não vê o conteúdo.
- Entrar na VPN não deve dar acesso à rede inteira.
- O equipamento de VPN fica exposto na internet, e precisa de correção rápida.
- Dois fatores e chave por aparelho limitam o estrago de uma senha vazada.

## wi-fi-wpa2-e-wpa3
- O sinal atravessa a parede: a cifra é a única porta.
- No WPA2 com senha, uma senha fraca pode ser adivinhada longe da rede.
- No WPA3, cada palpite precisa ser feito diante do roteador.
- Empresas devem usar uma conta por pessoa, e não uma senha para todos.
- Visitantes e aparelhos de casa inteligente ficam em uma rede separada.

## segmentacao-de-rede
- Em uma rede plana, uma máquina invadida alcança todas as outras.
- Separe por risco e por função, e escreva quem precisa falar com quem.
- A tabela de quem fala com quem vira regra de firewall e vira teste.
- Backup, administração e equipamentos antigos vêm primeiro.
- Estar na rede certa não é prova de confiança: continue exigindo identidade.

## capturar-pacotes-com-wireshark
- O Wireshark mostra o que passou de verdade, e não o que o programa diz que fez.
- Capture em pouco tempo, com filtro, e analise depois.
- Filtro de captura decide o que é gravado; filtro de exibição, o que aparece.
- Uma captura pode conter senhas e dados pessoais: trate como documento sigiloso.
- Só capture em redes suas ou com autorização escrita.

## tcpdump-capturar-pelo-terminal
- O tcpdump já vem em muitos servidores, e o arquivo dele abre no Wireshark.
- Use sempre -n, para não gerar consultas de DNS durante a captura.
- Dê um limite: quantidade de pacotes, tempo ou arquivos em rodízio.
- Guarde o resumo do arquivo se ele puder virar prova.

## ler-uma-conversa-tcp
- S abre, ponto confirma, P entrega dados, F encerra e R corta.
- O ACK diz qual é o próximo byte esperado.
- RST logo depois do SYN quer dizer que ninguém atende naquela porta.
- SYN repetido sem resposta quer dizer que algo descartou no caminho.
- Compare com uma conversa boa: o defeito aparece na diferença.

## o-que-o-trafego-cifrado-ainda-revela
- O TLS protege o conteúdo, e não a existência da conversa.
- O nome do site costuma aparecer no DNS e no início do TLS.
- Tamanho e ritmo permitem distinguir tipos de uso sem ler nada.
- A defesa procura a mudança de padrão, em vez de abrir a conversa.
- O ECH esconde o nome do site quando os dois lados o adotam.

## netflow-a-conta-de-telefone-da-rede
- Um fluxo resume uma conversa inteira em uma linha.
- Não há conteúdo, e por isso o registro é pequeno e dura meses.
- Ele responde quem falou, com quem, quando e quanto.
- Intervalos muito regulares e envios fora do comum são os primeiros sinais a procurar.
- Coletar antes do NAT mantém o endereço verdadeiro de cada máquina.

## como-o-navegador-conversa-com-o-servidor
- O cliente sempre começa: um pedido, uma resposta.
- O HTTP não tem memória; cada pedido precisa se explicar por inteiro.
- Antes do pedido vêm o DNS, a conexão TCP e o TLS.
- O que vem depois do `#` não sai do navegador; o que vem depois do `?` vai para o log.
- Tudo o que chega do cliente pode ter sido alterado, e quem confere é o servidor.

## metodos-e-codigos-de-status
- `GET` só lê; quem muda alguma coisa é `POST`, `PUT`, `PATCH` ou `DELETE`.
- 2xx deu certo, 3xx mudou de lugar, 4xx o pedido tem problema, 5xx o servidor falhou.
- 401 quer dizer que não sei quem é você; 403, que sei, mas você não pode.
- Muitos 401, 404 ou 429 de um mesmo lugar merecem uma olhada.
- Só redirecione para destinos de uma lista sua.

## cabecalhos-http
- Cabeçalho é um par de nome e valor que acompanha o pedido ou a resposta.
- `Host`, `User-Agent`, `Referer` e `X-Forwarded-For` são escritos pelo cliente, e não provam nada.
- Página com dado pessoal sai com `Cache-Control: no-store`.
- Não anuncie a versão do servidor, mas atualize mesmo assim.
- Nunca monte um cabeçalho com texto do usuário sem conferir.

## cookies-e-sessoes
- O cookie guarda só um número sorteado; os dados da sessão ficam no servidor.
- `HttpOnly` esconde do JavaScript, `Secure` exige HTTPS e `SameSite` segura pedidos de outros sites.
- Troque o número da sessão no login e apague a sessão no servidor ao sair.
- CSRF é outro site usando o seu navegador; confira a origem de tudo o que altera dados.
- `SameSite` ajuda muito, mas não substitui a conferência no servidor.

## apis-rest-para-quem-defende
- Em REST, o endereço diz a coisa e o método diz a ação.
- A API responde a qualquer programa, e não só à sua tela.
- Aceite só os campos da lista e recuse o resto.
- Devolva só os campos necessários; esconder na tela não protege.
- Limite tamanho, quantidade e frequência dos pedidos.

## ver-requisicoes-no-devtools
- Abra com F12 e deixe aberto antes de carregar a página.
- A aba Rede mostra pedidos; a Aplicação, os cookies; o Console, os bloqueios.
- Para o CORS e o CSP, a explicação está no Console, e não no código da página.
- Um arquivo HAR ou um comando copiado pode levar a sua sessão junto.
- Use nos seus sistemas ou onde houver autorização.

## requisicoes-a-mao-com-curl
- `-I` mostra os cabeçalhos, `-v` mostra a conversa inteira e `-L` segue os redirecionamentos.
- O curl não aplica CORS nem CSP: ele mostra o que o servidor entrega a qualquer programa.
- `-k` desliga a conferência do certificado; corrija o certificado em vez de usá-lo.
- Senha e token na linha de comando ficam no histórico; use um arquivo protegido.
- O que você confere à mão, um script confere todo dia.

## codificacoes-url-base64-e-html
- Codificar não é cifrar: qualquer pessoa desfaz, sem senha.
- Na URL, `%C3%A3` é uma letra; no Base64, o `=` do fim é só enchimento.
- XSS acontece quando o texto de alguém vira parte da página.
- Codifique na saída, conforme o lugar: HTML, atributo, URL ou JavaScript.
- Use o que o framework já faz, e deixe o CSP como segunda barreira.

## https-e-tls
- O TLS dá três garantias: identidade, sigilo e integridade.
- Aceite só TLS 1.2 e 1.3.
- O redirecionamento para HTTPS ainda deixa o primeiro pedido exposto; o HSTS cobre as visitas seguintes.
- O cadeado protege o caminho, e não diz se o site é honesto.
- Confira com `openssl s_client` o que o servidor aceita de verdade.

## certificados-tls
- O certificado diz: esta chave pertence a este domínio, até esta data.
- O navegador confia em poucas raízes, e o servidor precisa enviar a cadeia até elas.
- Os três erros comuns são vencimento, nome errado e cadeia incompleta.
- Desde 15 de março de 2026, um certificado público vale no máximo 200 dias, e o prazo ainda vai cair.
- Automatize a renovação e vigie o vencimento por fora.

## same-origin-policy-e-cors
- Origem é esquema, domínio e porta; se um muda, a origem é outra.
- A política de mesma origem impede um site de ler a resposta de outro.
- O CORS abre exceções; ele não é uma proteção a mais.
- Compare a origem com uma lista exata, e nunca devolva a que chegou sem conferir.
- CORS não substitui autenticação nem proteção contra CSRF.

## cabecalhos-de-seguranca
- HSTS manda usar só HTTPS; comece com um prazo curto.
- CSP diz de onde a página pode carregar código, e barra o que não estiver na lista.
- `frame-ancestors` impede que outro site ponha o seu em uma moldura.
- Comece o CSP em modo de relatório, leia os avisos e só então bloqueie.
- No Nginx, um `add_header` dentro de um `location` descarta os de fora.

## autenticacao-e-autorizacao
- Autenticação responde quem é você; autorização, o que você pode.
- Estar logado não dá direito a ver qualquer registro.
- Confira o dono do registro no servidor, em toda rota.
- No login, use a mesma resposta para todo erro, limite as tentativas e ofereça segundo fator.
- Registre cada negativa: é ali que o abuso aparece primeiro.

## jwt-usos-e-cuidados
- O JWT é assinado, e não escondido: não ponha segredo dentro.
- Confira assinatura, algoritmo, prazo, emissor e destinatário, sempre com uma biblioteca.
- O algoritmo aceito vem da sua configuração, e nunca do token.
- Um JWT não se cancela sozinho: use prazos curtos.
- Para o login de um site comum, a sessão com cookie costuma ser melhor.

## o-que-e-uma-maquina-virtual
- A máquina virtual tem núcleo, disco e rede próprios.
- O hipervisor tipo 1 roda direto no hardware; o tipo 2 roda como programa no seu sistema.
- A CPU precisa oferecer VT-x ou AMD-V, e a opção precisa estar ligada no firmware.
- Reserve recursos com folga para o anfitrião, que é quem segura todo o resto.
- O isolamento é forte, mas não perfeito: atualize o hipervisor e feche os atalhos entre os dois lados.

## virtualbox-e-vmware
- Os dois criam máquinas virtuais no computador de estudo; escolha um e aprenda bem.
- O VirtualBox é livre no pacote base; o VMware Workstation Pro é gratuito, com cadastro.
- A máquina de teste nasce sem rede externa, sem pasta compartilhada e sem área de transferência.
- Descrever a máquina em comandos deixa o laboratório repetível.
- Atualize o hipervisor assim que sair uma correção de segurança.

## rede-isolada-para-estudos
- Rede interna: as máquinas virtuais só se falam entre si.
- Host-only acrescenta o seu computador à conversa.
- O NAT esconde a VM de quem está fora, mas deixa a VM alcançar a internet e a sua rede.
- Em ponte, a VM vira mais um aparelho da casa; não use com máquinas de teste.
- Isolamento se prova com teste dos dois lados, e de novo depois de cada mudança.

## snapshots-voltar-no-tempo
- Tire o snapshot antes da mudança, com um nome que diga o que ele contém.
- Restaurar volta tudo: arquivos, configurações da máquina e, se ela estava ligada, a memória.
- Copie as suas anotações para fora antes de restaurar.
- Snapshot não é backup, porque depende do mesmo disco.
- Para cada estudo, use um clone descartável de uma base limpa.

## conteineres-no-laboratorio
- O contêiner divide o núcleo do sistema com o anfitrião; a máquina virtual tem o seu.
- Use contêineres para serviços e aplicações de treino; use VM para o que não é confiável.
- Uma rede internal deixa o contêiner sem saída.
- Tire as capacidades e limite memória e processos.
- Nunca use privileged nem monte o socket do Docker em um alvo.

## kali-linux
- O Kali é um Debian com ferramentas de auditoria e diagnóstico já reunidas.
- Baixe do site oficial e confira a assinatura e o resumo da imagem.
- Use em máquina virtual, com conta comum, senha trocada e snapshot limpo.
- Não é o sistema do dia a dia, e a própria equipe do Kali diz isso.
- Ter a ferramenta não dá permissão para usá-la nos sistemas dos outros.

## alvos-feitos-para-treinar
- Um alvo de treino é vulnerável de verdade; trate como material perigoso.
- O alvo fica só em rede interna, sem porta publicada e sem saída.
- Uma porta de entrada separada, no loopback, dá acesso só ao seu computador.
- Um script confere a contenção antes de cada estudo.
- Se o seu computador não dá conta do isolamento, use uma plataforma pronta.

## laboratorio-de-windows-e-active-directory
- O mínimo útil é um controlador de domínio e um cliente, em rede interna.
- A Microsoft oferece versões de avaliação: 180 dias no Server 2025 e 90 no Windows 11 Enterprise.
- O DNS é a peça que mais falha; o cliente precisa perguntar ao controlador.
- Restaure todas as máquinas do domínio juntas.
- Para treinar só as ideias, o Samba faz um domínio em um Linux pequeno.

## laboratorio-de-defesa
- O laboratório tem quatro papéis: estação, alvo, sensor e coletor.
- O registro sai da máquina que o produziu e vai para outro lugar na hora.
- Um alarme de teste, inofensivo, prova que o caminho inteiro funciona.
- Duas fontes que contam a mesma história valem mais do que uma.
- Comece pequeno; um SIEM completo pede uma máquina só para ele.

## regras-do-laboratorio
- Teste só o que é seu ou o que o dono autorizou por escrito.
- No Brasil, invadir dispositivo de uso alheio é crime, com pena de reclusão de 1 a 4 anos.
- O escopo diz o que pode, o que não pode, quando e a quem avisar.
- O que passar pela sua mão e for de outra pessoa não se guarda nem se mostra.
- Achou uma falha por acaso? Pare, anote e avise o dono.

## tryhackme-hack-the-box-e-ctfs
- As plataformas entregam alvo, isolamento e permissão no mesmo pacote.
- Para começar do zero, TryHackMe; para web, PortSwigger Academy; para desafios sem guia, Hack The Box.
- Um CTF é uma competição de enigmas, em que cada resposta é uma bandeira.
- Existem trilhas de defesa, com logs e investigação.
- Conecte-se de uma VM separada e respeite as regras de publicação.

## como-resolver-um-ctf
- Guarde o original e trabalhe em uma cópia.
- Descreva o que você tem antes de tentar resolver.
- Conte e ordene: o raro costuma ser a pista.
- Escreva a hipótese antes de testar, e marque um tempo para mudar de caminho.
- O texto final conta o raciocínio, inclusive o que não funcionou.

## anotar-e-documentar
- Anote durante, e não depois: data, comando, resultado e o que você concluiu.
- Separe o que você viu do que você acha.
- Guarde evidências com resumo SHA-256, fora da máquina de teste.
- Procure senhas e tokens nas notas antes de compartilhar.
- Um relatório bom diz o risco, a prova e a correção.

## logs-com-grep-awk-e-jq
- O grep acha linhas, o awk entende colunas e o jq entende JSON.
- Buscar um número solto no log conta o que não devia; aponte a coluna certa.
- Agrupe e ordene para o estranho aparecer.
- O jq para na primeira linha quebrada, e a contagem sai errada.
- Confira sempre a contagem por um segundo caminho.

## automatizar-seguranca-com-bash
- Um script de defesa só lê, avisa e termina com um código de saída útil.
- set -euo pipefail faz o script parar em erros que passariam calados, mas não em todos.
- Aspas em volta de toda variável evitam que um nome vire vários, ou vire comando.
- O dois-traços separa opções de nomes de arquivo.
- Passe o ShellCheck em todo script antes de agendar.

## expressoes-regulares-para-seguranca
- Use regex para dizer como o texto deve ser, e recuse o resto.
- Valide o texto inteiro com fullmatch, e não só um pedaço.
- Escape o ponto e evite o ponto-asterisco.
- Repetição dentro de repetição pode travar o servidor: isso é ReDoS.
- Regex confere o formato; o sentido precisa de outra checagem.

## python-para-seguranca
- Cada ferramenta tem o seu ambiente virtual, com versões travadas e resumos conferidos.
- Um erro engolido é um falso está tudo bem; conte e mostre o que não foi lido.
- Chame programas com uma lista de argumentos, tempo máximo e check.
- Para segredos, use secrets, e nunca random.
- assert não protege nada, porque some com uma opção.

## sockets-em-python
- Um socket é a ponta de uma conversa de rede.
- Aberta, recusada e silêncio são três respostas diferentes, com causas diferentes.
- Sem tempo máximo, um lado calado prende o programa para sempre.
- O TCP entrega um fluxo de bytes, sem separar as mensagens.
- Um servidor limita o tamanho e o tempo do que recebe.

## verificador-de-portas-do-laboratorio
- A pergunta útil não é o que está aberto, e sim o que está aberto sem ninguém ter combinado.
- A lista esperada fica no Git, e cada porta tem um motivo.
- O script recusa qualquer endereço fora do laboratório.
- Porta que falta também é problema: pode ser um serviço caído.
- O ss mostra a verdade de dentro; o script mostra o que se alcança.

## sites-e-apis-com-python
- Todo pedido leva um tempo máximo, porque o requests não define nenhum.
- raise_for_status impede que um erro seja lido como resposta boa.
- Nunca desligue a verificação do certificado; ensine qual autoridade aceitar.
- O token vem do ambiente, e não do código.
- Se o endereço vem de outra pessoa, compare com uma lista de destinos permitidos.

## pacotes-com-scapy
- O Scapy abre um pacote em camadas, e cada camada tem campos com nome.
- Aqui ele lê capturas gravadas do próprio laboratório.
- Para arquivos grandes, leia um pacote por vez com PcapReader.
- Muitas portas tentadas sem resposta e muitos nomes longos no DNS são sinais para investigar.
- Uma captura pode ter senhas e conversas; trate como dado sensível.

## analisar-logs-com-python
- Leia uma linha por vez, e o tamanho do arquivo deixa de importar.
- Uma janela deslizante conta eventos por período sem guardar o log inteiro.
- O alerta mais valioso é o acerto depois de muitos erros.
- Conte as linhas que não entendeu, em vez de ignorar em silêncio.
- Mostre texto de fora com repr para não deixar que ele invente linhas.

## integridade-de-arquivos-com-python
- O resumo SHA-256 muda inteiro quando um único byte muda.
- Tamanho e data não provam nada, porque podem ser mantidos.
- Compare também o que apareceu, o que sumiu e as permissões.
- O manifesto precisa de um selo, com a chave longe da máquina vigiada.
- No Debian e no Ubuntu, dpkg --verify confere os arquivos dos pacotes.

## ler-codigo-procurando-falhas
- Comece pelas entradas e siga o dado até onde ele faz alguma coisa.
- Dado e comando precisam viajar separados, na consulta e no terminal.
- Um caminho de arquivo se confere depois de resolvido.
- A falha mais comum em sistemas prontos é uma linha que não está lá: a permissão.
- Ferramentas acham padrões; pessoas acham regras esquecidas.

## ler-uma-prova-de-conceito
- Prova de conceito é um programa que demonstra uma falha, escrito por alguém que você não conhece.
- Para se defender, quase sempre bastam a versão e o aviso oficial.
- Leia sem executar: importações, textos longos, comandos e endereços.
- Decodifique o que estiver escondido apenas como texto.
- Se precisar mesmo rodar, só em máquina descartável, sem rede e com autorização.

## nocoes-de-c-e-memoria
- Um vetor em C não sabe o próprio tamanho; quem copia precisa conferir.
- Escrever além do espaço estraga o que estava ao lado.
- Usar memória já devolvida é ler o armário de outra pessoa.
- O AddressSanitizer aponta a linha exata do erro durante os testes.
- As proteções do compilador interrompem o programa; quem corrige é o código.

## nocoes-de-assembly
- Assembly mostra uma instrução do processador por linha.
- Registradores são as poucas gavetas dentro do próprio processador.
- Um if vira uma comparação e um salto, ou nem isso.
- O compilador pode apagar uma limpeza de memória que ele julga inútil.
- Com readelf, você confere as proteções de um programa sem executá-lo.

## confidencialidade-integridade-e-disponibilidade
- Confidencialidade é só ver quem pode.
- Integridade é só mudar quem pode, e dar para perceber quando mudou.
- Disponibilidade é funcionar na hora em que alguém precisa.
- As três disputam entre si, e cada dado tem a sua prioridade.
- A classificação transforma a conversa em regras que todos conseguem seguir.

## ameaca-vulnerabilidade-e-risco
- Ameaça é o que pode causar o dano; vulnerabilidade é a fraqueza que deixa.
- Risco junta a chance de acontecer com o tamanho do estrago.
- Uma falha grave em algo que ninguém alcança pode esperar mais do que uma média na porta da frente.
- Todo risco tem um dono, uma resposta e uma data.
- O que sobra depois do controle é o risco residual, e alguém precisa aceitá-lo.

## superficie-de-ataque
- Superfície de ataque é tudo o que aceita algo de fora: portas, telas, integrações, pessoas.
- Não dá para proteger o que ninguém sabe que existe; comece pelo inventário.
- Desligar vale mais do que proteger.
- O endereço de teste esquecido costuma ser o mais fraco.
- Meça a cada mês e pergunte o que apareceu.

## defesa-em-profundidade
- Toda proteção falha um dia; o plano começa depois dela.
- Camadas boas falham por motivos diferentes.
- Prevenir, perceber e recuperar são trabalhos distintos, e os três precisam existir.
- Uma senha que abre todas as camadas transforma as camadas em uma só.
- Teste cada camada com a anterior desligada.

## menor-privilegio
- Dê só o acesso necessário, para o trabalho de agora.
- Programas também são usuários, e quase sempre têm poder demais.
- Acesso temporário que expira sozinho evita a faxina que ninguém faz.
- Nenhuma ação grave deve depender de uma pessoa só.
- Teste também o que deve ser negado.

## zero-trust
- A rede em que você está não prova quem você é.
- Cada acesso é decidido por pedido, com identidade, aparelho e ação.
- Ações mais graves exigem provas mais fortes.
- Negar explicando o motivo reduz atalhos e chamados.
- É um caminho em etapas, e não um produto que se compra.

## seguranca-por-projeto-e-por-padrao
- Por projeto é pensar na proteção antes de construir.
- Por padrão é sair da caixa já no modo seguro.
- Uma configuração errada deve impedir o início, e não virar um aviso no log.
- Quando a conferência falha, a resposta é não.
- Escreva a exigência de segurança junto com o pedido da função.

## mfa-e-passkeys
- Fatores são de tipos diferentes: algo que você sabe, tem ou é.
- Qualquer segundo fator é melhor do que só a senha.
- Código digitado pode ser entregue a um site falso; passkey não.
- A passkey assina um desafio, e só responde ao endereço certo.
- A recuperação da conta precisa ser tão forte quanto o login.

## hash-sal-e-senhas
- O hash é um caminho só de ida, e a criptografia tem volta.
- O sal faz senhas iguais virarem resumos diferentes.
- Para senhas, o hash precisa ser lento de propósito.
- Use uma biblioteca pronta de Argon2id, sem inventar receita.
- Senha longa e nunca vazada vale mais do que trocar símbolos.

## criptografia-simetrica-e-assimetrica
- Na simétrica, a mesma chave fecha e abre.
- Na assimétrica, a pública fecha e só a privada abre.
- A simétrica é rápida; o problema dela é entregar a chave.
- A combinação das duas se chama híbrida, e está no HTTPS.
- Use o modo autenticado, que percebe quando mexeram no conteúdo.

## assinatura-digital
- A chave privada assina, e a pública confere.
- Mudar uma vírgula no documento invalida a assinatura.
- Assinar não esconde nada.
- Uma trilha encadeada mostra alterações no meio, e precisa de uma cópia fora para mostrar o corte no fim.
- No Brasil há três níveis de assinatura eletrônica, e o mais alto usa a ICP-Brasil.

## conscientizacao-das-pessoas
- O golpe usa pressa, medo, autoridade e vontade de ajudar.
- O sinal mais confiável é o pedido fora do comum, e não o erro de português.
- Confirme por outro canal, que você já conhecia.
- Conte quantas pessoas avisam, e não só quantas clicam.
- Barreiras técnicas e regras de dupla aprovação seguram quando alguém erra.

## modelagem-de-ameacas-com-stride
- Modelar ameaças é responder a quatro perguntas, a começar por o que estamos construindo.
- STRIDE dá seis tipos de problema para procurar em cada parte.
- Cada ameaça termina em um controle, um dono e um teste.
- Junte quem desenvolve, quem opera e quem conhece o trabalho.
- Refaça só o pedaço que mudou, sempre que o desenho mudar.

## arvores-de-ataque
- A raiz é o que não pode acontecer; os galhos são os caminhos.
- OU significa que basta um; E significa que são precisos todos.
- O caminho mais fácil decide a segurança do conjunto.
- Ao fechar um galho, refaça a conta, porque o mais fácil muda de lugar.
- Descreva os caminhos em alto nível; o objetivo é escolher controles.

## desenhar-o-caminho-dos-dados
- Desenhe quem usa, quem processa, onde fica guardado e o que passa entre eles.
- Marque as fronteiras de confiança; é nelas que se confere.
- Cada travessia responde a duas perguntas: está cifrada, e quem está do outro lado?
- Backup, e-mail e planilha exportada também são caminhos.
- Guarde o desenho como texto, junto do código.

## iso-27001-nist-csf-e-cis-controls
- A ISO 27001 descreve um sistema de gestão, e pode ser certificada.
- O NIST CSF 2.0 organiza os resultados desejados em seis funções.
- Os CIS Controls são uma lista prática e priorizada de ações.
- Comece pelo grupo 1 dos CIS Controls e use o CSF para explicar à direção.
- Certificado não é sinônimo de seguro; leia o escopo.

## lgpd
- Dado pessoal é informação de uma pessoa identificada ou que dá para identificar.
- Todo uso precisa de finalidade e de uma das bases legais; consentimento é só uma delas.
- Colete o mínimo, guarde pelo tempo necessário e apague.
- Incidente com risco relevante se comunica à ANPD e às pessoas em três dias úteis.
- A segurança vale desde a concepção do produto.

## etica-e-lei-carolina-dieckmann
- Invadir dispositivo de uso alheio é crime, com reclusão de 1 a 4 anos e multa.
- Desde 2021, a lei não exige mais que uma proteção tenha sido quebrada.
- Produzir ou distribuir programas com o intuito de permitir a invasão tem a mesma pena.
- Autorização se prova por escrito, com escopo e prazo.
- Ética começa onde a lei termina: não olhe o que não precisa e conte o que achou.

## aes-e-modos-de-operacao
- O AES embaralha blocos de 16 bytes com uma chave de 128, 192 ou 256 bits.
- O modo de operação diz como tratar uma mensagem maior do que um bloco.
- No ECB, blocos iguais saem iguais, e o desenho aparece.
- CBC e CTR escondem o desenho, e não percebem alteração.
- Em sistemas novos, use um modo autenticado, como o GCM.

## criptografia-autenticada
- Criptografia autenticada esconde o conteúdo e denuncia alteração.
- O número único nunca se repete com a mesma chave.
- Dados associados prendem o pacote ao seu lugar, como a linha certa da tabela.
- AES-GCM voa com ajuda do processador; ChaCha20 vai bem sem ela.
- Se a conferência falha, nada é entregue, nem um pedaço.

## rsa-e-curvas-elipticas
- As duas se apoiam em contas fáceis de fazer e difíceis de desfazer.
- RSA de 3072 bits e curva de 256 bits têm força parecida.
- Curvas criam chaves na hora e assinam muito mais rápido.
- RSA ainda ganha para conferir.
- Um computador quântico grande quebraria as duas; planeje a troca.

## diffie-hellman
- Cada lado sorteia um segredo e publica só o resultado de uma conta.
- Juntando o próprio segredo com o público do outro, os dois chegam ao mesmo valor.
- Uma chave nova por conversa protege o passado, mesmo se a chave do servidor vazar.
- O resultado passa por uma derivação antes de virar chave.
- Sozinho, não diz com quem você está falando; precisa de assinatura ou certificado.

## hmac-provar-quem-escreveu
- Hash puro qualquer um recalcula; HMAC exige a chave.
- Confira sobre os bytes exatos que chegaram, antes de interpretar.
- Compare em tempo constante.
- Junte a hora e recuse repetições.
- Quem confere também consegue criar; para provar a terceiros, use assinatura.

## numeros-aleatorios-de-verdade
- O gerador comum serve para jogos e simulações, e nunca para segredos.
- Com a mesma semente, sai a mesma sequência.
- Use o gerador do sistema, como secrets, crypto ou getrandom.
- Meça em bits quantas possibilidades existem.
- Código curto precisa de prazo e limite de tentativas.

## argon2-scrypt-e-bcrypt
- Para senhas novas, Argon2id é a primeira escolha.
- Memória cara atrapalha quem usa placas de vídeo para adivinhar.
- Regule medindo no seu servidor, com a carga de um dia cheio.
- O bcrypt só considera 72 bytes.
- Troque de parâmetro no próximo login de cada pessoa.

## aperto-de-maos-do-tls-1-3
- O cliente já manda a metade da chave na primeira mensagem.
- A partir do ServerHello, tudo segue cifrado, inclusive o certificado.
- O CertificateVerify prova que o servidor tem a chave privada.
- O Finished confere se alguém mexeu na conversa.
- Dados em 0-RTT podem ser repetidos; use só para leituras.

## autoridades-certificadoras-e-pki
- PKI é o conjunto de regras, pessoas e chaves que faz um certificado valer.
- A confiança começa em uma lista de raízes que vem com o sistema.
- Qualquer CA da lista pode emitir para qualquer domínio; por isso existem controles públicos.
- Certificate Transparency permite vigiar o que foi emitido em seu nome.
- O registro CAA diz quais CAs podem emitir para você.

## a-sua-propria-autoridade-certificadora
- Uma CA própria serve para nomes internos, laboratório e mTLS.
- Separe a raiz, guardada fora da rede, da intermediária, que trabalha.
- Restrinja os nomes que a CA pode assinar.
- Emita com prazo curto e uso definido.
- Treine a revogação antes de precisar dela.

## mtls
- No mTLS, cliente e servidor apresentam certificado e provam ter a chave.
- Serve bem entre sistemas, e mal para o público em geral.
- Estar autenticado não basta; confira também quem pode fazer o quê.
- Confie só na sua CA, nunca na lista pública.
- Prazo curto exige renovação automática e aviso.

## criptografia-de-ponta-a-ponta
- No HTTPS, o servidor lê; de ponta a ponta, só os aparelhos leem.
- Trocar de chave a cada mensagem protege o que já passou.
- Comparar o número de segurança descobre alguém no meio.
- Quem falou com quem, e quando, continua visível ao serviço.
- Backup na nuvem pode abrir o que a conversa fechou.

## guardar-e-trocar-chaves-kms-e-hsm
- A chave não pode morar ao lado do dado que ela protege.
- No envelope, uma chave mestra fecha as chaves dos dados.
- Trocar a mestra não obriga a cifrar os arquivos de novo.
- O HSM usa a chave sem nunca entregá-la.
- Apagar uma chave é apagar tudo o que ela fechou.

## erros-comuns-ao-usar-criptografia
- O algoritmo raramente é o problema; o uso é.
- Codificar não é cifrar, e cifrar não é autenticar.
- Chave no código é o erro mais comum e o mais fácil de achar.
- Prefira bibliotecas que não deixam escolher errado.
- Grave a versão do formato para conseguir trocar depois.

## criptografia-mal-usada-no-laboratorio
- Dados cifrados deixam sinais, como blocos iguais e números repetidos.
- Um auditor lê uma cópia dos seus registros e aponta esses sinais, sem precisar da chave.
- O melhor teste é o negativo: altere e exija a recusa.
- Mensagens de erro diferentes contam o que aconteceu lá dentro.
- A prática ofensiva fica nas plataformas feitas para isso.

## criptografia-pos-quantica
- Um computador quântico grande quebraria RSA e curvas; AES-256 e SHA-256 resistem.
- O risco já existe para segredos que precisam durar muitos anos.
- ML-KEM combina chaves; ML-DSA e SLH-DSA assinam.
- O NIST planeja desaconselhar RSA e curvas depois de 2030 e proibi-los em seus padrões depois de 2035.
- Comece pelo inventário e por atualizar bibliotecas.

## o-ciclo-de-vida-de-uma-conta
- Conta tem começo, meio e fim, e cada passo precisa de um gatilho.
- A fonte da verdade é o cadastro de pessoas, e não a memória da TI.
- Quem muda de cargo ganha o novo acesso e perde o antigo.
- Ao desligar, corte também sessões, tokens e chaves.
- Compare as duas listas toda semana, de forma automática.

## login-unico-saml-e-openid-connect
- O provedor de identidade confere a pessoa; os aplicativos confiam nele.
- SAML usa XML e é comum em empresas; OpenID Connect usa JSON e OAuth.
- O aplicativo precisa conferir assinatura, emissor, destinatário, validade e pedido.
- Um lugar só para proteger, e um lugar só para cair.
- Sair de um sistema não garante sair de todos.

## oauth-2-passo-a-passo
- OAuth autoriza um aplicativo a agir por você, com limites.
- O fluxo recomendado é o de código, com PKCE.
- O código vale segundos e uma vez só.
- O endereço de volta precisa ser idêntico ao cadastrado.
- Para saber quem é a pessoa, use OpenID Connect, e não o token de acesso.

## passkeys-por-dentro
- Criar e entrar são duas cerimônias, ambas com desafio sorteado.
- O servidor guarda só a chave pública.
- O navegador escreve o endereço do site dentro do que é assinado.
- Uma resposta repetida ou de outro site é recusada.
- Passkey sincronizada facilita a vida; chave física serve melhor a administradores.

## sessoes-e-tokens-guardar-renovar-e-revogar
- No navegador, prefira cookie HttpOnly a guardar token em JavaScript.
- Token de acesso curto, token de renovação trocado a cada uso.
- Um token de renovação usado duas vezes derruba a família inteira.
- Token que não consulta o servidor só morre quando vence.
- Trocar senha ou fator encerra as outras sessões.

## rbac-abac-e-rebac
- RBAC olha o papel, ABAC olha a situação, ReBAC olha a ligação.
- Comece por papéis e some condições só onde faltarem.
- Papel demais é sinal de que falta um atributo.
- A decisão mora em um lugar só do código, e nega por padrão.
- Teste as negativas com o mesmo cuidado das permissões.

## contas-privilegiadas-e-pam
- Conta privilegiada é a que muda regras, apaga dados ou cria outras contas.
- Quem administra tem duas contas, uma comum e uma de administração.
- O poder é emprestado por minutos, com motivo e registro.
- Contas de emergência existem, são testadas e disparam alerta.
- Quem administra não pode apagar o próprio rastro.

## contas-de-servico-e-identidade-de-maquinas
- Cada programa tem a própria conta, com dono humano.
- A melhor credencial é a que não existe parada em lugar nenhum.
- Federação troca a chave guardada por um token curto e assinado.
- A regra de confiança precisa ser exata, sem curinga frouxo.
- Conta de serviço não entra por tela de login.

## revisar-acessos-sem-enlouquecer
- Revisar é perguntar a quem conhece o trabalho se o acesso ainda faz sentido.
- Comece por acessos de alto impacto e sem uso.
- Mostre o último uso e o motivo, em linguagem comum.
- Combinações perigosas passam na frente de tudo.
- Quem não responde perde o acesso, com aviso antes.

## ataques-a-login-e-a-sessao-no-laboratorio
- Cada tipo de insistência deixa um desenho próprio no log.
- Contar só por conta ou só por endereço deixa passar os outros.
- A senha reaproveitada é a causa mais comum; passkey a elimina.
- Trave com atraso e prova extra, sem trancar o dono para fora.
- O número da sessão precisa mudar no momento do login.

## erros-comuns-em-oauth-e-saml
- Quase todo erro é uma conferência que alguém esqueceu.
- O endereço de volta se compara inteiro, letra por letra.
- State e PKCE amarram a resposta ao pedido que você fez.
- Em SAML, use só o pedaço do XML que a assinatura cobre.
- Escreva um teste de recusa para cada item da lista.

## cansaco-de-mfa-e-roubo-de-sessao
- Aviso de aprovar pode ser vencido pela insistência.
- Pedir para digitar o número da tela corta quase toda aprovação distraída.
- Quem copia o cookie entra sem senha e sem MFA.
- Passkey resolve o site falso; sessão curta e aparelho limpo resolvem o resto.
- Aprovação depois de várias recusas é um alerta urgente.

## recuperacao-de-conta-a-porta-dos-fundos
- A recuperação é um login, e precisa ser tão forte quanto o principal.
- O link é sorteado, dura minutos e serve uma vez.
- A resposta é a mesma com conta ou sem conta.
- Avise em todos os canais e segure ações graves por um tempo.
- O suporte precisa de um roteiro que proteja também quem atende.

## detectar-uma-conta-invadida
- Quem entra com a senha certa parece a pessoa; o comportamento é que difere.
- Some sinais fracos em uma janela curta, com pesos.
- Regra de encaminhamento e fator novo são sinais fortes.
- Contenha primeiro as sessões, depois a senha, depois investigue.
- A própria pessoa é a melhor testemunha; ligue para ela.

## owasp-top-10
- Dez categorias de risco, e não dez falhas.
- Feita com dados e com voto da comunidade.
- Serve para começar a conversa.
- Não é norma nem certificado.
- Para testar a fundo, use o ASVS.

## o-top-10-de-2025-item-por-item
- O mesmo portal, dez olhares.
- Cada item tem causa, sinal e correção.
- Negar por padrão resolve boa parte.
- O A10 mora no que você não testou.
- Um defeito costuma tocar vários itens.

## cwe-o-catalogo-dos-erros
- CVE é o caso; CWE é o tipo de erro.
- O código 79 é sempre XSS.
- Há famílias: do geral ao específico.
- A lista de 2026 olha também a exploração.
- Conte os seus e ataque a causa.

## phishing-e-engenharia-social
- O alvo é a pressa, não a inteligência.
- Pare quando houver urgência e segredo.
- Leia o endereço de trás para frente.
- Passkey não funciona em site falso.
- Avisar rápido vale mais do que não errar.

## golpe-do-falso-chefe-e-da-falsa-fatura
- Quase nunca há vírus ou link.
- A conta de e-mail pode ser a verdadeira.
- Dado bancário só muda após ligação.
- Ligue para o número que você já tinha.
- As primeiras horas decidem o dinheiro.

## golpes-brasileiros-pix-whatsapp-e-falsa-central
- Banco não pede transferência de segurança.
- Desligue e ligue você, para o cartão.
- Código de seis números não se conta.
- Pix errado se devolve pelo botão.
- Peça o MED na primeira hora.

## golpes-com-deepfake
- Ver e ouvir deixou de ser prova.
- Defeitos na imagem somem a cada ano.
- Confirme por outro canal, já conhecido.
- Combine uma palavra em casa e no trabalho.
- Decisão grande nunca cabe em uma ligação.

## ataques-a-senhas-e-credential-stuffing
- O reuso é o combustível.
- Cada ataque deixa um rastro diferente.
- Tamanho vale mais do que símbolo.
- Compare com vazamentos ao cadastrar.
- Passkey elimina a categoria inteira.

## sql-injection-entender-e-fechar
- A causa é misturar dado com comando.
- Um apóstrofo inocente já denuncia.
- Parâmetro resolve a raiz.
- Nome de coluna exige lista fixa.
- Conta fraca no banco limita o estrago.

## cross-site-scripting-xss
- O navegador confia na página inteira.
- Texto precisa ser mostrado como texto.
- Cada lugar da página tem o seu escape.
- Prefira textContent a innerHTML.
- CSP segura o que escapou.

## cross-site-request-forgery-csrf
- O navegador manda o cookie sozinho.
- O outro site não lê, mas consegue pedir.
- SameSite corta a maior parte.
- Token prova que a página é a sua.
- GET nunca pode mudar nada.

## quebra-de-controle-de-acesso-e-idor
- Entrar não é poder.
- Quem pede escolhe o número.
- A conferência é por registro, no servidor.
- Coloque o dono dentro da consulta.
- Teste com duas contas, sempre.

## ssrf-o-servidor-que-busca-demais
- O servidor está dentro; a pessoa, fora.
- Prefira lista de destinos permitidos.
- Confira o endereço IP, não só o nome.
- Redirecionamento precisa ser conferido também.
- A saída da rede é a segunda barreira.

## injecao-de-comandos
- O shell interpreta sinais especiais.
- Passe uma lista, e não uma frase.
- Melhor ainda: use a biblioteca.
- Traço no começo vira opção.
- Servidor web abrindo shell é alarme.

## path-traversal
- Dois pontinhos sobem uma pasta.
- Resolva primeiro, confira depois.
- Comparar começo de texto engana.
- Atalho dentro da pasta também sai dela.
- Um número no lugar do nome elimina tudo.

## upload-de-arquivos-maliciosos
- Extensão e tipo vêm de quem envia.
- Confira os primeiros bytes.
- Gere o nome do arquivo.
- Guarde fora da pasta do site.
- Refazer a imagem limpa o que sobrou.

## desserializacao-insegura
- Serializar é virar texto ou bytes.
- Certos formatos carregam instruções.
- Abrir um pickle estranho é executar.
- Troque por JSON com conferência.
- Se precisar manter, assine.

## prompt-injection-e-ataques-a-sistemas-com-ia
- Para o modelo, tudo é texto.
- A ordem pode vir em um documento.
- Não existe filtro que resolva sozinho.
- Limite o que ele alcança e faz.
- Ação grave pede uma pessoa.

## man-in-the-middle
- Quem está no meio lê, muda e repassa.
- Cifrar sem conferir quem é não basta.
- O aviso do navegador é o alarme.
- Desligar a conferência desliga a defesa.
- Passkey resiste até ao site espelho.

## envenenamento-de-dns-e-arp
- ARP acredita em qualquer resposta.
- Endereço do roteador não muda sozinho.
- O switch tem a proteção, desligada.
- DNSSEC assina a resposta.
- HTTPS segura quando a agenda mente.

## dos-e-ddos
- DoS vem de um; DDoS, de milhares.
- Volume se resolve antes do seu link.
- Pedido caro derruba com pouca força.
- Limite por pessoa protege as outras.
- Às vezes é só um dia de matrícula.

## pontos-de-acesso-wi-fi-falsos
- O nome da rede não prova nada.
- O celular entra sozinho onde já entrou.
- HTTPS reduziu muito o estrago.
- Conferir o certificado protege a empresa.
- Compare o ar com o inventário.

## estouro-de-memoria-buffer-overflow
- C não confere o tamanho por você.
- O excesso cai no que estiver ao lado.
- O vizinho pode ser o endereço de volta.
- Proteções transformam invasão em queda.
- Linguagem com conferência evita na raiz.

## ataques-a-cadeia-de-suprimentos
- O alvo é quem você confia.
- Uma peça alcança milhares de sistemas.
- Travar versão evita a surpresa da madrugada.
- Esperar alguns dias filtra muito.
- Saber o que usa define a resposta.

## zero-day
- Zero dias para o fabricante corrigir.
- Raro contra você; comum contra gigantes.
- O n-day atinge muito mais gente.
- Camadas seguram o que não se conhece.
- Prepare a pergunta “temos isso?”.

## como-se-defender-de-cada-um
- As causas são poucas e se repetem.
- Uma defesa costuma servir a vários ataques.
- Cada defesa pede um sinal ao lado.
- Comece pela que cobre mais.
- Revise quando o sistema mudar.

## o-que-e-malware
- Vírus é só um dos tipos.
- Um mesmo programa junta vários papéis.
- Pergunte: chega como, faz o quê, fica onde?
- O nome muda; o comportamento, menos.
- A maioria só faz o que a sua conta pode.

## virus-e-worms
- Vírus gruda em um arquivo.
- Worm passa de máquina a máquina.
- Sem ninguém clicar, minutos bastam.
- Corrigir quase todas protege as outras.
- Separar a rede limita o estrago.

## trojan
- A própria pessoa abre a porta.
- Ele pode fazer o que prometeu, também.
- Baixe da origem, nunca do anúncio.
- O resumo confere se nada mudou.
- A assinatura confere de quem é.

## ransomware-como-funciona-e-como-resistir
- O trancamento é o fim da história.
- Antes, copiam os dados para fora.
- Procuram e apagam as cópias primeiro.
- Escrever muito e rápido é o sinal.
- Cópia fora do alcance decide tudo.

## spyware-keylogger-e-infostealer
- Quietos de propósito.
- O infostealer entra, copia e sai.
- Sessão roubada passa pelo MFA.
- Encerre sessões antes de trocar senha.
- Limpe a máquina antes de tudo isso.

## adware
- Vive de anúncio e de desvio de busca.
- Costuma vir junto de programa grátis.
- Extensão vê tudo o que o navegador vê.
- A boa de ontem pode ser vendida amanhã.
- Menos extensões, menos portas.

## rootkit-e-bootkit
- O sistema responde o que ele quer.
- Compare o de dentro com o de fora.
- Bootkit carrega antes do sistema.
- Secure Boot confere cada etapa.
- Na dúvida, reinstale; não limpe.

## botnets
- Muitos aparelhos, um comando.
- O dono raramente nota algo.
- Câmera e roteador são os preferidos.
- Olhe o que sai, e não só o que entra.
- Reiniciar tira; corrigir impede a volta.

## malware-sem-arquivo-fileless
- As ferramentas usadas são legítimas.
- O estranho é a combinação.
- Quase sempre sobra algum rastro.
- Registre o texto dos scripts.
- Tire o que ninguém usa.

## mineradores-escondidos
- O sintoma é consumo constante.
- Na nuvem, o sintoma é a fatura.
- Ele se disfarça com nome de sistema.
- Matar o processo não resolve.
- Quem entrou para minerar entrou.

## malware-de-celular
- Instale só pela loja oficial.
- Acessibilidade é a permissão mais perigosa.
- Ninguém sério manda APK por mensagem.
- Atualize o sistema, sempre.
- Celular sem atualização não serve para banco.

## wiper-feito-so-para-destruir
- O objetivo é o dano.
- Às vezes finge ser resgate.
- Ataca também as cópias.
- Reconstruir é a única saída.
- A ordem de volta se decide antes.

## como-um-malware-chega-ate-voce
- Quase tudo entra por seis portas.
- A maioria pede ajuda de alguém.
- Falha antiga entra mais que falha nova.
- Conta comum diminui o estrago.
- Os seus registros mostram a sua porta.

## como-um-malware-fala-com-o-dono
- Quem liga é a máquina de dentro.
- Parece navegação comum.
- O ritmo e a novidade denunciam.
- Servidor não precisa navegar.
- Saída negada por padrão corta o fio.

## sinais-de-infeccao
- Lentidão sozinha não prova nada.
- Proteção desligada sozinha é grave.
- Contas dão sinal antes da máquina.
- Compare com ontem e com a vizinha.
- Dois sinais juntos pedem ação.

## antivirus-assinatura-e-comportamento
- Assinatura é rápida e quase não erra.
- Um byte diferente já a engana.
- Comportamento pega o inédito.
- E também acusa gente inocente.
- Desligado, nenhum dos dois ajuda.

## analise-segura-em-sandbox-visao-geral
- Um computador descartável e vigiado.
- Responde o que ele fez, naquele dia.
- Nada aconteceu não quer dizer limpo.
- Serviço público mostra o arquivo a todos.
- Pesquise pelo resumo antes de enviar.

## regras-yara
- Descreve arquivos, não atividades.
- Tem três partes: meta, strings, condition.
- Peça vários detalhes juntos.
- Confira o tipo antes dos trechos.
- Teste contra os arquivos bons.

## o-que-fazer-se-for-infectado
- Corte a rede, não a energia.
- As contas vêm antes da máquina.
- Use outro aparelho para trocar senhas.
- Reinstalar é mais confiável que limpar.
- Descubra a porta antes de voltar.

## casos-que-marcaram-wannacry-notpetya-e-stuxnet
- WannaCry usou falha já corrigida.
- NotPetya fingiu querer resgate.
- Stuxnet estragou máquinas de verdade.
- Os três andaram sozinhos.
- As lições continuam as mesmas.

## o-negocio-do-ransomware
- Quem escreve não é quem invade.
- O acesso é vendido pronto.
- Em 2025, só 28% das vítimas pagaram.
- Pagar não devolve o que foi copiado.
- Quem volta sozinho tira o lucro.

## o-caso-solarwinds-e-o-caso-xz
- SolarWinds: a esteira foi adulterada.
- XZ: a pessoa de confiança era o ataque.
- Os dois arquivos eram assinados.
- Um segundo aparelho e meio segundo denunciaram.
- Curiosidade é um controle de segurança.

## nmap
- Só na rede em que há autorização.
- Aberta, fechada e filtrada são três coisas.
- Salve em XML para comparar.
- A novidade vale mais do que a lista.
- Quem defende precisa ver o que os outros veem.

## wireshark-ver-a-conversa
- Comece pelas conversas, não pelos pacotes.
- Filtro de exibição usa ==; o de captura, não.
- O tempo entre pergunta e resposta acusa.
- O tshark faz o mesmo no terminal.
- Captura tem dado pessoal; trate como tal.

## burp-suite-e-owasp-zap
- Fica no meio, com a sua permissão.
- Tudo o que a tela limita pode ser mudado.
- ZAP é livre; Burp tem versão paga.
- Navegador separado só para testes.
- Certificado dele sai quando o teste acaba.

## metasploit-para-que-serve
- Reúne provas de falhas já conhecidas.
- Responde se a falha é real aqui.
- Existir lá aumenta a sua urgência.
- Só com contrato, em alvo combinado.
- A defesa tem opções mais seguras.

## nuclei
- Cada modelo é uma pergunta em YAML.
- Modelo próprio vigia a regra da casa.
- Leia antes de rodar o dos outros.
- Escolha por etiqueta, nunca tudo.
- Limite a velocidade e o alvo.

## openvas-e-nessus
- Compara o que há com o que se sabe.
- Com credencial, vê por dentro.
- Mil linhas costumam ser dez causas.
- O que não foi visto precisa aparecer.
- Meça o tempo até corrigir.

## hashcat-e-john-auditar-senhas
- Trabalham fora do ar, sem limite.
- O tipo de resumo decide o preço.
- Tamanho multiplica; símbolo soma pouco.
- Auditar exige autorização e sigilo.
- Hoje, recusar na entrada é melhor.

## ffuf-e-listas-de-palavras
- Tenta nomes que outros já usaram.
- Escondido não é protegido.
- Você tem o disco: procure nele.
- Muitos 404 de uma origem é o rastro.
- Um 200 no meio deles é o que importa.

## ghidra-abrir-um-programa-por-dentro
- Vai do programa pronto a um código legível.
- Nomes e comentários não voltam.
- Comece pelos textos e pelas funções usadas.
- Uma pergunta por vez.
- Licença e lei importam.

## cyberchef-o-canivete-dos-dados
- Cada operação é um bloco da receita.
- A saída de um é a entrada do próximo.
- Codificado não é cifrado.
- Roda no navegador, sem enviar nada.
- A receita vira parte da anotação.

## suricata-e-snort
- Os dois leem regras parecidas.
- Suricata também registra o que é normal.
- Teste a regra em captura gravada.
- Comece avisando, só depois bloqueie.
- Tráfego cifrado limita o que se vê.

## zeek-o-diario-da-rede
- Descreve em vez de julgar.
- Uma linha por conversa.
- Um identificador liga os registros.
- Ocupa uma fração da captura completa.
- Serve à investigação e à caça.

## wazuh
- Um agente em cada máquina.
- Junta registros, integridade e inventário.
- A versão 5 mudou a base por inteiro.
- Migrar da 4 é instalar de novo.
- Comece com poucas máquinas e um objetivo.

## splunk-e-elastic-security
- Filtrar, agrupar, limitar, ordenar.
- A pergunta é igual em todos.
- Splunk cobra caro por volume.
- Elastic tem edição gratuita ampla.
- Os dois têm treino oficial grátis.

## osquery-perguntar-ao-computador-em-sql
- Tabelas no lugar de comandos.
- A mesma pergunta em três sistemas.
- Junte tabelas para ligar os fatos.
- Só lê; não altera nada.
- Agendado, conta o que mudou.

## velociraptor
- Uma caçada, todas as máquinas.
- Traz a prova, e não o disco inteiro.
- As perguntas prontas se chamam artefatos.
- Quem controla o servidor controla tudo.
- Instale antes do incidente.

## autopsy-e-volatility
- Disco guarda; memória passa.
- Trabalhe sempre na cópia.
- Apagado costuma continuar lá.
- Confira o resumo antes e depois.
- Uma achou? Confirme com a outra.

## trivy-e-grype
- Primeiro a lista, depois a comparação.
- A lista guardada responde amanhã.
- Bloqueie só o que tem correção.
- O próprio escâner precisa ser conferido.
- Base velha dá falsa tranquilidade.

## semgrep-e-codeql
- Semgrep: a regra parece com o código.
- CodeQL: consulta sobre o caminho do dado.
- Uma regra por erro que já aconteceu.
- Avise no pedido de mudança.
- Nenhum entende a regra do negócio.

## gitleaks
- O histórico guarda tudo.
- Achou: troque a chave primeiro.
- Limpar o histórico vem depois.
- Barrar antes custa muito menos.
- O relatório também é um segredo.

## vault
- Pede-se na hora, em vez de guardar.
- A política diz quem lê o quê.
- Prazo curto: esquecido, vence.
- Toda leitura fica anotada.
- O cofre fora do ar para tudo.

## checkov-e-opa
- Checkov: regras prontas, comece hoje.
- OPA: as suas regras, em Rego.
- Olhe o plano, e não só o texto.
- Toda regra diz como consertar.
- Exceção tem dono e validade.

## gerenciadores-de-senhas
- Uma senha diferente em cada lugar.
- Ele preenche pelo endereço, não pela cara.
- A senha mestra é uma frase longa.
- Guarde os códigos de recuperação em papel.
- Na escola, cofre compartilhado por equipe.

## bibliotecas-de-consulta-cve-nvd-e-exploit-db
- CVE dá o nome; o fabricante, o detalhe.
- NVD deixou de analisar tudo em 2026.
- EPSS é previsão; KEV é fato.
- Nota alta não quer dizer “eu tenho”.
- Prova pública se lê, não se roda.

## montar-o-seu-kit-de-estudos
- Poucas, bem conhecidas.
- Cada uma com um projeto terminado.
- Tudo dentro de máquina virtual.
- Anote desde o primeiro dia.
- Gastar dinheiro não é requisito.

## cheat-sheet-de-seguranca
- Comece pela pergunta.
- Só no que é seu ou autorizado.
- Todo resultado tem um ponto cego.
- Anote versão, data e comando.
- Ferramenta sem dono vira enfeite.

## o-que-faz-o-red-team
- Testa pessoas, processos e tecnologia.
- Tem um objetivo, e não uma lista.
- Poucos sabem que está acontecendo.
- O produto é aprendizado, não a invasão.
- Só vale para quem já tem defesa.

## autorizacao-escopo-e-contrato
- Três papéis: contrato, escopo, autorização.
- O que é de terceiros pede outro sim.
- Escopo em arquivo evita distração.
- Dado encontrado tem regra e prazo.
- Mudou no meio? Mudança por escrito.

## pentest-red-team-e-bug-bounty
- Pentest: ache o que puder, aqui, agora.
- Red Team: chegue lá sem ser visto.
- Bug bounty: qualquer um, o ano todo.
- Varredura automática não é pentest.
- Sem rotina de correção, nenhum serve.

## as-fases-de-um-teste
- Começa e termina em conversa.
- Cada fase tem uma entrega.
- As fases voltam; não é linha reta.
- Conversar e escrever ocupam um terço do tempo.
- O reteste faz parte.

## caixa-preta-cinza-e-branca
- Preta: só o que um estranho sabe.
- Cinza: contas e um mapa.
- Branca: código e configuração.
- Quem ataca tem meses; o teste, dias.
- Na dúvida, cinza.

## regras-de-engajamento-e-contato-de-emergencia
- Uma palavra que para tudo, na hora.
- Telefone que atende, testado antes.
- Diário com hora de cada ação.
- Alerta sem par no diário é real.
- Achou outro invasor? O teste acabou.

## reconhecimento-e-osint
- Só usa o que já está à vista.
- Não deixa rastro nos seus registros.
- Pedaços inocentes formam um mapa.
- A defesa é publicar menos.
- Pessoas merecem cuidado, e não vigilância.

## varredura-e-enumeracao
- Varrer: o que existe e responde.
- Enumerar: o que ele conta sobre si.
- Mensagem de erro também conta.
- Aqui já há rastro para ver.
- Calar a versão ajuda, e não conserta.

## analise-de-vulnerabilidades
- A ferramenta levanta suspeita.
- Quem confirma é gente.
- Versão antiga pode estar corrigida.
- Falha de lógica não aparece em lista.
- Descartar também é resultado.

## exploracao-em-ambiente-autorizado
- Prove com o menor passo possível.
- Dado de verdade não se abre.
- Avise antes do que pode derrubar.
- Cada passo vai para o diário.
- A prova serve ao conserto.

## pos-exploracao-medir-o-impacto
- A pergunta é “e daí?”.
- O alcance se calcula, sem abrir dado.
- Grupo dentro de grupo esconde poder.
- Meça por conta, e não por servidor.
- O resultado é uma decisão, e não um troféu.

## movimentacao-lateral-o-conceito
- A primeira máquina raramente é o alvo.
- Usa portas e senhas legítimas.
- Senha igual em tudo é uma estrada.
- Estação não precisa falar com estação.
- Corte caminhos, e não só portas.

## escalada-de-privilegios-o-conceito
- Vertical: ganhar mais poder.
- Horizontal: virar outra pessoa.
- Configuração frouxa vence falha rara.
- Dono errado de um arquivo basta.
- Audite o que roda como administrador.

## limpar-a-casa-depois-do-teste
- Fotografe antes de começar.
- Anote tudo o que criar.
- Remova, e depois confira.
- Registros do teste não se apagam.
- Dados coletados têm data de destruição.

## testar-aplicacoes-web-com-o-guia-da-owasp
- Doze áreas, cada item com um código.
- Diz o que olhar e por quê.
- “Não testado” é uma resposta válida.
- Metade vira teste automático.
- Cite a versão no relatório.

## testar-apis
- A tela some; a regra tem de ficar no servidor.
- Teste a combinação, e não a função.
- Duas contas do mesmo papel, sempre.
- Resposta com campo a mais também é falha.
- Versão antiga continua respondendo.

## escrever-o-relatorio
- Uma página para quem decide.
- Um achado, uma causa, um conserto.
- Quem conserta precisa repetir.
- Diga também o que está bom.
- O arquivo é um segredo.

## apresentar-para-quem-decide
- Comece pelo pedido, e não pela história.
- Uma história curta vale dez gráficos.
- Traga opções com preço.
- Ninguém sai diminuído da sala.
- Termine com nome e data.

## testar-de-novo-depois-da-correcao
- Repita os mesmos passos.
- Depois tente os vizinhos.
- Confira se nada mais quebrou.
- Transforme em teste automático.
- Quem conserta não é quem confere.

## divulgacao-responsavel
- Tropeçou? Pare aí.
- Avise em particular primeiro.
- Nunca peça dinheiro em troca.
- Combine um prazo, com datas.
- Quem recebe agradece e responde logo.

## bug-bounty-o-primeiro-relatorio
- As regras do programa são a autorização.
- Um alvo por meses, e não dez por dia.
- Impacto primeiro, técnica depois.
- Confira tudo antes de enviar.
- Trate como estudo, e não como salário.

## purple-team-atacar-e-defender-juntos
- Não há segredo entre os lados.
- Um passo, uma pergunta: apareceu?
- Se não apareceu, conserta-se ali.
- Repete-se até o alarme tocar.
- O placar é da casa, e não de um lado.

## certificacoes-e-carreira
- Poucas vagas de entrada; muitas portas laterais.
- Base de redes, sistemas e código.
- Relatório pesa mais que troféu.
- Uma certificação prática basta para começar.
- O dia a dia tem mais escrita que invasão.

## descobrir-dominios-e-subdominios
- O nome sobrevive ao sistema.
- A lista completa está na sua zona DNS.
- Apontar para o vazio é um convite.
- Apague o nome antes do serviço.
- Todo nome tem dono e motivo.

## certificados-publicos-contam-segredos
- Emitiu, publicou: é automático.
- O livro não se apaga.
- Nome de servidor não pode ser segredo.
- Monitore os do seu domínio.
- Certificado inesperado é alerta de verdade.

## buscas-avancadas-e-o-que-ficou-esquecido
- Quatro operadores bastam.
- Sempre com o seu domínio na busca.
- Tirar do ar vem antes de tirar da busca.
- robots.txt anuncia, e não esconde.
- “Qualquer um com o link” é público.

## shodan-e-censys-o-que-esta-exposto
- Procuram máquinas, e não páginas.
- Olhar a ficha não toca no alvo.
- Pergunte pelos seus endereços.
- A foto pode ter semanas.
- Fechar a porta vale mais que sair da lista.

## metadados-em-fotos-e-documentos
- Todo arquivo tem uma parte que não se vê.
- Foto pode trazer o endereço.
- Documento traz nomes e pastas.
- Limpe na publicação, e não na lembrança.
- Tarja por cima não apaga o texto.

## vazamentos-conferir-se-a-empresa-esta-neles
- Vazou lá, e dói aqui.
- Consulte pelo domínio, com prova de posse.
- Senha antiga trocada é caso encerrado.
- Vindo de infostealer é urgente.
- Nunca baixe a lista vazada.

## varredura-com-nmap-no-laboratorio
- O padrão cobre as mil mais comuns.
- UDP é lento e quase sempre esquecido.
- Escutar em 127.0.0.1 é diferente de 0.0.0.0.
- Registre o comando junto do resultado.
- O que não foi perguntado não foi visto.

## descobrir-versoes-e-servicos
- Porta conhecida não garante o serviço.
- Quem fala primeiro se apresenta.
- A versão do cartaz pode estar velha.
- Por dentro, o pacote diz a verdade.
- Desconhecido é prioridade, e não rodapé.

## enumerar-smb-ssh-ftp-e-snmp
- SMB mostra pastas e usuários.
- SSH mostra o que aceita.
- FTP mostra tudo, inclusive a senha.
- SNMP com “public” entrega o mapa.
- Leia a configuração; é mais rápido.

## mapear-uma-aplicacao-web
- Três fontes: código, navegação, registro.
- O que só existe em uma merece pergunta.
- Anote quem pode, e não só o endereço.
- Rota velha continua atendendo.
- O mapa envelhece a cada versão.

## do-achado-a-prioridade
- Alcançável, usada, valiosa, fácil.
- A nota da ferramenta desempata.
- O barato e grave vai primeiro.
- A capacidade da semana é um número.
- O que ficou de fora tem dono e data.

## inventario-nao-se-defende-o-que-nao-se-conhece
- Nenhuma fonte sozinha basta.
- A diferença entre elas é o achado.
- Sem dono, não há conserto.
- Inclua nuvem, contas e contratos.
- Atualiza sozinho, ou morre.

## reduzir-o-que-aparece-de-fora
- Desligar ganha de proteger.
- Painel de administração nunca na internet.
- Saída também é porta.
- Confira de fora, e não na regra.
- Cada exceção vence.

## perceber-que-alguem-esta-olhando
- De fora: conte, e não alerte.
- De dentro: alerte sempre.
- Vertical, horizontal e lento.
- Endereço vazio é uma ótima isca.
- O que importa é o que veio depois.

## montar-o-alvo-e-o-proxy
- O alvo é vulnerável de propósito.
- Só em 127.0.0.1, nunca na rede.
- Sem saída para a internet.
- Navegador separado para testes.
- Prove o isolamento; não suponha.

## entender-a-aplicacao-antes-de-testar
- Primeiro use, depois teste.
- Quem é quem, e o que cada um pode?
- O que vale dinheiro, nota ou segredo?
- Toda etapa pode ser pulada ou repetida.
- Cada seta do desenho vira um teste.

## sql-injection-do-erro-ao-banco-no-laboratorio
- O apóstrofo de um nome já denuncia.
- A mensagem de erro é um professor.
- A conta do banco define o estrago.
- Quatro elos, quatro cortes.
- O erro no registro é um alarme de graça.

## sql-injection-as-cegas
- Esconder o erro não fecha a falha.
- Uma diferença pequena já é resposta.
- Um bit por vez, com paciência.
- O rastro é o volume, e não o conteúdo.
- Tempo máximo por consulta ajuda muito.

## consertar-sql-injection-de-verdade
- Parâmetro em tudo, sem exceção.
- Nome de coluna vem de uma lista.
- Escapar à mão não é conserto.
- Ache com máquina, conserte com gente.
- A esteira impede a volta.

## nosql-injection
- Sem SQL não quer dizer sem injeção.
- O perigo é o tipo do valor.
- Espera texto? Recuse objeto.
- Esquema na porta de entrada.
- Nunca código vindo de fora na consulta.

## xss-refletido-armazenado-e-no-dom
- Refletido: vem no pedido, volta na página.
- Armazenado: fica no banco e atinge todos.
- No DOM: o próprio JavaScript monta.
- Siga da entrada até a saída.
- Teste com um negrito, e nada mais.

## consertar-xss-escapar-sanear-e-csp
- Escape na saída, e não na entrada.
- Cada lugar da página pede um escape.
- Formatação passa por lista de permitidos.
- Endereço de link também se confere.
- A CSP é o cinto, e não o freio.

## injecao-de-modelos-no-servidor-ssti
- Modelo é código; lacuna é dado.
- Nunca monte o modelo com texto de fora.
- O escape de HTML não ajuda aqui.
- Usuário precisa de modelo? Dê lacunas fixas.
- Roda no servidor: o estrago é maior.

## xxe-quando-o-xml-busca-arquivos
- XML tem abreviações: as entidades.
- Uma entidade pode apontar para fora.
- Quem busca é o seu servidor.
- Proíba o DOCTYPE inteiro.
- DOCX, SVG e SAML também são XML.

## path-traversal-e-inclusao-de-arquivos-no-laboratorio
- Ler é uma falha; incluir é pior.
- Quem pede escolhe; não escreve caminho.
- Uma barra que falta no Nginx abre a pasta.
- O sistema pode fechar por fora.
- Três camadas, um teste para cada.

## upload-seguro-do-formulario-ao-disco
- Aceite poucos tipos, e pequenos.
- O nome original é só enfeite.
- Quarentena antes de publicar.
- Some o ZIP antes de abrir.
- Sirva de outro endereço, para baixar.

## idor-no-laboratorio-trocar-um-numero
- Duas contas de teste, nunca de gente real.
- Ler, mudar, apagar e baixar: teste os quatro.
- Um caso basta para provar.
- 404 responde melhor que 403.
- A defesa esquecida mora no anexo.

## autorizacao-que-nao-se-esquece
- Negar é o padrão; abrir é explícito.
- Rota sem regra não sobe.
- Uma função decide, em um lugar só.
- O banco confere de novo.
- O dono da tabela escapa da regra. Cuidado.

## atacar-e-consertar-o-fluxo-de-senha
- A resposta não conta se a conta existe.
- Nem o texto, nem o tempo.
- O link vale uma vez, por pouco tempo.
- Trocou a senha? Derrube as sessões.
- O endereço do link é fixo, não do pedido.

## atacar-e-consertar-jwt
- Ler não é conferir.
- Quem escolhe o algoritmo é você.
- Emissor, destino, tipo e prazo.
- O `kid` só escolhe entre chaves suas.
- Cada recusa vira um teste.

## csrf-no-laboratorio-e-samesite
- O cookie vai junto, sem perguntar.
- Escreva `SameSite`; não confie no padrão.
- `Lax` deixa passar navegação com GET.
- Subdomínio é o mesmo site.
- Pergunte ao pedido de onde ele veio.

## cors-mal-configurado
- CORS afrouxa; não protege.
- Refletir a origem é aceitar todas.
- Lista exata, comparada inteira.
- Nunca aceite `null`.
- `Vary: Origin` ou o cache mistura.

## ssrf-no-laboratorio-e-a-rede-interna
- Conferir uma vez não basta.
- Todo desvio é um endereço novo.
- O nome pode mudar de número no meio.
- A lista do que pode é curta.
- A rede é a segunda fechadura.

## desserializacao-insegura-no-laboratorio
- Alguns formatos guardam instruções.
- O começo do texto entrega o formato.
- JSON com esquema resolve quase tudo.
- YAML: só o leitor seguro.
- Assinar é ponte, e não destino.

## condicoes-de-corrida-gastar-o-mesmo-saldo-duas-vezes
- Ler e depois gravar deixa um vão.
- Dois cliques bastam; não precisa de ataque.
- Uma linha de SQL que confere e grava.
- O banco recusa saldo negativo.
- Cada compra tem um número que não repete.

## falhas-de-logica-comprar-por-valor-negativo
- O pedido é válido; a ideia é que não é.
- O preço vem do servidor, sempre.
- Todo número tem mínimo e máximo.
- Escreva o que nunca pode acontecer.
- Ferramenta não conhece a sua regra.

## cache-e-cabecalhos-envenenar-e-proteger
- Cache responde pela chave, e só por ela.
- Fora da chave, dentro da resposta: perigo.
- Página pessoal não entra no cache.
- Ignore cabeçalhos que você não usa.
- Teste com duas pessoas diferentes.

## request-smuggling-dois-servidores-duas-leituras
- O problema é onde o pedido termina.
- Duas marcas de fim, duas opiniões.
- Pedido ambíguo se recusa, não se conserta.
- HTTP/2 até o fim tira a dúvida.
- Teste só com a ferramenta e a autorização.

## poluicao-de-prototipo-no-javascript
- Objetos herdam de um ancestral comum.
- Mudou o ancestral, mudaram todos.
- O culpado costuma ser um “merge”.
- Use Map para chaves de fora.
- Valide o corpo antes de juntar.

## websocket-testar-e-proteger
- O CORS não vale para WebSocket.
- Confira a origem na abertura.
- Entrou não quer dizer que pode tudo.
- A sessão acabou? A conversa também.
- Cada mensagem é uma entrada de fora.

## waf-o-que-ele-pega-e-o-que-nao-pega
- Ele conhece formatos, não intenções.
- Comece só avisando.
- Cada falso alarme vira exceção pequena.
- IDOR e lógica passam direto.
- Remendo tem data para sair.

## limite-de-tentativas-que-funciona
- Pergunte: limite de quê, por quem?
- Só por IP pune a escola toda.
- Só por conta tranca a vítima fora.
- Some as chaves e cresça a espera.
- O contador precisa ser atômico.

## logs-que-ajudam-no-dia-do-ataque
- Registre decisões, não só erros.
- Quem, o quê, qual objeto, resultado.
- Um número liga tudo de um pedido.
- Segredo nunca; dado pessoal, o mínimo.
- Ensaie as perguntas antes.

## missao-invadir-e-consertar-uma-loja
- Primeiro use, depois leia, depois teste.
- Uma prova para cada defeito.
- A prova falha antes e passa depois.
- Conserte a causa, não o caso.
- Termine com um relatório curto.

## o-top-10-de-apis-da-owasp
- API não tem tela para esconder erro.
- Três dos dez são níveis de permissão.
- A edição vigente é a de 2023.
- Inventário também é segurança.
- Comece pelo objeto, pelo campo e pela função.

## mapear-uma-api-sem-documentacao
- O registro já tem o mapa.
- Troque números por `{id}` e agrupe.
- Rota sem contrato é a sombra.
- Contrato sem uso é o entulho.
- Mapa que não se atualiza vira mentira.

## bola-o-objeto-que-nao-e-seu
- O número veio do cliente: duvide.
- Confira a corrente inteira, elo por elo.
- Lista também precisa de filtro.
- UUID esconde, não autoriza.
- Tarefa em fila esquece quem pediu.

## dados-demais-na-resposta
- A tela esconde; a resposta entrega.
- Liste o que sai, nunca o que não sai.
- Um campo novo não pode vazar sozinho.
- Cada papel, uma forma de resposta.
- Erro também é resposta.

## atribuicao-em-massa-o-campo-que-ninguem-esperava
- O formulário é sugestão; o pedido é livre.
- Nunca copie o corpo inteiro para o objeto.
- Campo a mais é erro, e não silêncio.
- Uma forma por ação, não uma por tabela.
- Quem muda permissão usa outra rota.

## consumo-sem-limite
- Pergunte: quanto custa um pedido?
- Todo tamanho precisa de máximo.
- Limite por custo, não só por quantidade.
- SMS e IA cobram por uso.
- O alarme de gasto toca antes do teto.

## graphql-testar-e-proteger
- Um endereço, infinitas perguntas.
- Permissão mora no campo, não na rota.
- Meça a pergunta antes de responder.
- App próprio? Só perguntas conhecidas.
- Esconder o mapa não é proteção.

## chaves-de-api-criar-guardar-e-trocar
- Chave identifica programa, não pessoa.
- Mostre uma vez, guarde o resumo.
- Prefixo ajuda a achar vazamento.
- Pouco poder, com data para vencer.
- Dentro do aplicativo não é segredo.

## como-se-testa-um-aplicativo-de-celular
- O aparelho é do outro lado.
- Quatro partes: pacote, aparelho, rede e servidor.
- Use uma versão de teste do seu app.
- O servidor não confia no aplicativo.
- Comece sempre pela API.

## o-que-se-acha-dentro-de-um-apk
- APK é um ZIP com nome bonito.
- Embaralhar nomes não esconde textos.
- Segredo no pacote é segredo publicado.
- O manifesto diz quais portas estão abertas.
- Examine o seu antes que outro examine.

## guardar-dados-no-aparelho-com-seguranca
- O dado mais seguro é o que não ficou.
- A chave mora no cofre do aparelho.
- Backup, foto da tela e log também guardam.
- Sair apaga de verdade.
- O servidor pode encerrar à distância.

## interceptar-o-trafego-do-seu-proprio-aplicativo
- Só o seu app, no seu aparelho.
- Teste aceita o proxy; produção não.
- Uma configuração resolve sem gambiarra.
- Fixar certificado tem custo alto.
- Olhe também com quem mais ele fala.

## masvs-a-regua-dos-aplicativos-moveis
- MASVS diz o quê; MASTG diz como testar.
- São oito grupos de controles.
- Resiliência é extra, não base.
- “Não se aplica” precisa de motivo.
- Sem prova, a resposta é não.

## missao-revisar-um-aplicativo-de-ponta-a-ponta
- Quatro exames, um parecer.
- Nem todo achado impede a publicação.
- Separe o que trava do que espera.
- Diga o que não foi olhado.
- Deixe a revisão rodando sozinha.

## servico-exposto-e-senha-padrao
- Porta aberta por acaso é a mais usada.
- Escutar em tudo é o padrão de muita coisa.
- Senha de fábrica é informação pública.
- Banco e painel nunca olham para a rua.
- Exame diário, com lista do esperado.

## vulnerabilidade-conhecida-do-cve-ao-laboratorio
- Leia o aviso do fabricante, não a manchete.
- Três perguntas: temos? alcança? já exploram?
- A distribuição corrige sem mudar o número.
- O registro de mudanças é a prova.
- Prova de conceito só em máquina descartável.

## shell-reverso-entender-para-detectar
- A ligação sai de dentro.
- Firewall só de entrada não vê.
- O sinal: entrada e saída presas à rede.
- Servidor web não abre terminal.
- Saída por lista resolve quase tudo.

## enumerar-um-linux-por-dentro
- Dez perguntas, sempre as mesmas.
- Olhe com os olhos de um usuário comum.
- Segredo legível é o achado número um.
- O retrato de hoje explica o de amanhã.
- Enumerar faz barulho; aproveite.

## escalar-privilegios-no-linux-sudo-e-suid
- Emprestar um programa é emprestar tudo que ele faz.
- Editor com sudo é administrador completo.
- Curinga na regra é porta aberta.
- Todo SUID precisa de motivo.
- Compare com a lista de ontem.

## escalar-privilegios-no-linux-cron-path-e-capabilities
- Confira o arquivo, a pasta e o caminho todo.
- Em tarefa de root, caminho completo.
- PATH com pasta gravável engana.
- Capability é um pedaço do root.
- Alguns pedaços valem o inteiro.

## fechar-os-caminhos-no-linux
- Atualizar vem antes de tudo.
- O serviço só enxerga o que usa.
- O systemd dá nota ao isolamento.
- Uma mudança por vez, com volta.
- O que não se confere volta a abrir.

## enumerar-um-windows-por-dentro
- Oito perguntas dão o retrato.
- Só leitura: nada muda na máquina.
- Quem é administrador local, e por quê?
- Compare com uma máquina igual.
- Ligue o registro que você vai querer.

## escalar-privilegios-no-windows-servicos-e-permissoes
- O alvo é quem roda como SYSTEM.
- Quatro donos: programa, pasta, configuração e registro.
- Caminho com espaço pede aspas.
- Instalador que eleva todo mundo: desligue.
- O vilão costuma ser um programa de terceiros.

## credenciais-na-memoria-e-como-protege-las
- A comodidade deixa provas na memória.
- O risco cresce com quem entrou ali.
- Credential Guard tira o segredo do alcance.
- Administrador de domínio não entra em estação.
- Acesso ao LSASS é alerta alto.

## fechar-os-caminhos-no-windows
- Pessoa comum não é administradora.
- Linha de base pronta, depois ajustes.
- Avisar antes de bloquear.
- Controle de programas é a trava mais forte.
- Meça o que está valendo.

## tuneis-e-pivo-no-laboratorio
- Túnel é uma conversa dentro de outra.
- A ponte usa a confiança da máquina do meio.
- SSH encaminha por padrão; limite.
- Conversa longa e constante chama atenção.
- Segmentar sem regra é só desenho.

## ataques-na-rede-local-e-como-trava-los
- A rede local foi feita para amigos.
- Quem pergunta alto, qualquer um responde.
- Desligue LLMNR, NetBIOS e IPv6 sem dono.
- Assinar o SMB corta o repasse.
- O switch pode ser o fiscal.

## wi-fi-auditar-a-sua-propria-rede
- Audite só a rede que é sua.
- Escutar basta para quase tudo.
- WPS desligado, sem discussão.
- Senha longa vale mais que troca mensal.
- Visitante, câmera e secretaria não se misturam.

## persistencia-onde-o-invasor-se-esconde
- Persistência usa recursos normais do sistema.
- Cinco famílias cobrem quase tudo.
- Vigie a mudança, não o estado.
- Achou um? Procure o segundo.
- Contas e nuvem também persistem.

## missao-de-uma-porta-aberta-ao-administrador-e-a-correcao
- Um ataque é uma corrente de coisas comuns.
- Desenhe tudo antes de consertar.
- Corte o elo que aparece em mais caminhos.
- Prove cada corte.
- Deixe um alarme em cada elo restante.

## dominio-floresta-e-controlador
- O domínio organiza. A floresta separa.
- Todo controlador guarda todas as senhas.
- Confiança tem direção.
- O controlador inclui a cópia e a máquina virtual dele.
- Grupo poderoso não se resume ao Domain Admins.

## kerberos-o-parque-de-diversoes-e-os-ingressos
- A senha prova quem você é uma vez.
- O passe do dia troca por ingressos.
- Cada brinquedo confere sozinho o ingresso dele.
- Relógio errado derruba tudo.
- Quem tem a chave da gráfica imprime qualquer passe.

## ntlm-o-jeito-antigo
- O NTLM prova a senha com desafio e resposta.
- Para ele, o resumo da senha já é a senha.
- Não confere o servidor.
- Primeiro audite, depois restrinja.
- Impressora velha é o caso clássico.

## gpo-regras-para-todos-os-computadores
- A última regra aplicada vence.
- Local, site, domínio, OU.
- Senha em GPO é senha pública.
- Quem edita a GPO manda nas máquinas.
- Mude com teste, cópia e data.

## enumerar-o-dominio
- Ler o diretório é normal, de fábrica.
- O problema é o que está escrito nele.
- Descrição não é lugar de senha.
- Dez computadores por pessoa: zere.
- Uma isca avisa cedo.

## ver-os-caminhos-com-bloodhound
- O defensor lista. O atacante segue setas.
- Permissão sobre conta é poder sobre a conta.
- Meça quantas pessoas chegam ao topo.
- Corte a seta por onde todos passam.
- Rode você, com autorização, todo mês.

## password-spraying
- Poucas senhas, muitas contas.
- O bloqueio por conta não vê.
- Proíba as senhas previsíveis.
- Conte contas distintas por origem.
- Serviço exposto sem MFA é o alvo.

## kerberoasting-e-as-rep-roasting
- Pedir ingresso é direito de todos.
- A tentativa acontece fora da sua rede.
- A defesa é o tamanho da senha.
- gMSA resolve de vez.
- Um ingresso para a isca é alarme.

## pass-the-hash-e-pass-the-ticket
- A prova roubada funciona sem a senha.
- Resumo vale até a troca. Ingresso, até vencer.
- Senha local única mata o efeito dominó.
- Conta local não precisa entrar pela rede.
- Procure entrada certa vinda do lugar errado.

## delegacao-perigosa
- Delegar é agir em nome de outro.
- Sem limite: qualquer pessoa, qualquer serviço.
- Prefira a delegação decidida pelo destino.
- Conta poderosa não se delega.
- Controlador não precisa imprimir.

## certificados-do-dominio-ad-cs
- Certificado é identidade com validade longa.
- Trocar a senha não o cancela.
- Quem pede não pode escolher o nome.
- A autoridade é tão crítica quanto o controlador.
- Modelo sem uso: apague.

## dcsync-e-golden-ticket-o-dominio-perdido
- DCSync: pedir as senhas como se fosse um controlador.
- Golden Ticket: fabricar o passe do dia.
- São consequência, e não começo.
- Trocar a krbtgt duas vezes, com intervalo.
- Replicação fora de um controlador: alerta máximo.

## contas-em-camadas-tiering
- Três camadas: domínio, servidores, estações.
- Conta de cima nunca entra embaixo.
- Uma pessoa, várias contas.
- A regra precisa ser imposta, e não pedida.
- Comece pela camada zero.

## laps-e-senhas-de-administrador-local
- Já vem no Windows.
- Uma senha por máquina, trocada sozinha.
- Quem lê a senha manda na máquina.
- Trocar depois de usar.
- Guarde cópia para o dia sem domínio.

## detectar-ataques-ao-active-directory
- Sem auditoria ligada, não há o que ler.
- Todos os controladores, em um lugar só.
- Comece pelos alertas quase sem ruído.
- Junte os avisos por conta e por origem.
- Teste cada um, com hora marcada.

## entra-id-a-identidade-na-nuvem
- O Entra ID não é um AD na nuvem.
- O alvo mudou: de senha para token.
- Padrões de segurança ligados é o mínimo.
- Aplicativo autorizado também é um acesso.
- A ponte com o domínio é camada zero.

## recuperar-um-dominio-invadido
- Primeiro decida: limpar ou refazer.
- Um controlador de cada domínio, isolado.
- A cópia pode ter o invasor dentro.
- Todas as chaves mudam.
- O plano não pode morar no domínio.

## quem-cuida-do-que-responsabilidade-compartilhada
- O provedor cuida da nuvem.
- Você cuida do que põe nela.
- A linha muda em cada serviço.
- Dado, identidade e configuração são sempre seus.
- Linha sem dono é onde se cai.

## como-se-invade-uma-conta-de-nuvem
- A porta é a identidade, não o firewall.
- Cinco etapas, do acesso ao prejuízo.
- Cada etapa deixa registro.
- Mineração é o barulho; dado é o silêncio.
- Corte cedo e perceba no meio.

## permissoes-demais-no-iam
- Negação explícita sempre vence.
- Algumas permissões dão outras.
- `PassRole` é emprestar o crachá.
- Corte pelo que não foi usado.
- Um teto limita até o administrador.

## armazenamento-aberto-por-engano
- Público pode ser por política, por lista ou por link.
- A trava vale para a conta inteira.
- “Só quem tem o link” é público.
- Site público passa por uma CDN.
- Ligue o registro de leitura antes.

## o-servico-de-metadados-e-o-ssrf
- A máquina pega a credencial em um endereço local.
- Um programa enganado pode buscá-la por outro.
- A versão 2 exige dois passos.
- Exija na conta, não por máquina.
- O papel pequeno limita o estrago.

## chave-vazada-os-primeiros-minutos
- Desative primeiro, apague depois.
- Sessões nascidas da chave continuam vivas.
- Apagar do Git não resolve.
- Procure o que ela criou.
- O melhor plano é não ter chave fixa.

## logs-da-nuvem-cloudtrail-e-parentes
- Mandar fica registrado. Ler, só se você pedir.
- Noventa dias somem depressa.
- Outra conta, sem permissão de apagar.
- Um resumo encadeado mostra adulteração.
- Oito alertas para começar.

## cspm-achar-a-configuracao-errada
- Leitura contínua, comparada a uma régua.
- Quatrocentos avisos não são quatrocentos problemas.
- Combinações valem mais que severidade.
- Conserte no código, e não no console.
- Exceção tem dono e prazo.

## conta-de-aterrissagem-segura-landing-zone
- A conta é a parede mais forte.
- Travas ficam acima do administrador.
- Quatro contas bastam para começar.
- Conta nova já nasce certa.
- A raiz fica no envelope.

## fuga-de-conteiner-no-laboratorio
- Contêiner é um processo com paredes finas.
- A maioria das fugas é configuração.
- Privilegiado é a máquina com outro nome.
- O soquete do Docker vale root.
- Falhas de verdade existem: atualize.

## como-se-invade-um-cluster
- O alvo é a API do cluster.
- Todo pod nasce com um crachá.
- Criar pod pode valer administrador.
- Ler segredos é ler todos do espaço.
- Rede aberta entre pods é o padrão.

## detectar-em-tempo-real-com-falco
- Olha as chamadas ao núcleo.
- Contêiner é previsível: aproveite.
- Regra tem condição, texto e prioridade.
- Exceção estreita, com motivo.
- Avisar não é impedir.

## missao-proteger-um-cluster-furado
- Comece pelo que está exposto.
- Escreva a regra antes do conserto.
- Prove: recusa o ruim, aceita o bom.
- Conserte uma coisa por vez.
- Deixe a trava, e não só o remendo.

## o-top-10-de-llms-da-owasp
- O modelo vai ser enganado: planeje isso.
- A lista fala do sistema, e não só do modelo.
- Poder demais subiu para o terceiro lugar.
- Erro com cara de certo também é risco.
- Use a lista como roteiro de perguntas.

## prompt-injection-direta-e-indireta
- Direta: quem digita é quem ataca.
- Indireta: quem digita é a vítima.
- O modelo recebe tudo como um texto só.
- Filtro ajuda e não resolve.
- Conte quantas portas de texto existem.

## vazar-o-que-o-modelo-nao-devia-contar
- O que ele não recebe, ele não conta.
- Instrução de sigilo não é controle.
- A permissão é a da pessoa.
- Prompt de sistema não é cofre.
- O registro também guarda segredo.

## envenenar-dados-e-documentos-do-rag
- Quem escreve na base escreve na resposta.
- Um documento basta.
- Origem vale mais que semelhança.
- Guarde quem pôs, quando e de onde.
- Saiba tirar, e saiba voltar.

## o-top-10-de-agentes-da-owasp
- Agente é modelo com mãos e memória.
- O objetivo pode ser trocado no caminho.
- Ele usa a identidade de alguém.
- Um erro pequeno se multiplica.
- Tenha botão de parar.

## agentes-com-ferramentas-demais
- O perigo está na combinação.
- Texto de fora, dado privado, saída.
- No máximo duas das três, na mesma sessão.
- Ferramenta genérica vale por dez.
- Sem uso há um mês? Retire.

## enganar-modelos-de-imagem
- Muitos empurrões pequenos somam.
- Confiança alta não é certeza.
- No mundo físico, vale foto e adesivo.
- Meça com imagens ruins, e não só boas.
- Nunca deixe a imagem decidir sozinha.

## separar-instrucao-de-dado
- Marcação é sinal, e não parede.
- Quem lê o estranho não tem ferramentas.
- Entre os dois, só campos fixos.
- O plano é feito antes da leitura.
- O dado carrega a origem consigo.

## dar-pouco-poder-ao-agente
- Toda ação passa por um porteiro em código.
- O porteiro não lê conversa.
- Credencial curta, da tarefa.
- Confirmação mostra o efeito, e não o comando.
- Prefira ações com volta.

## filtrar-a-saida-antes-de-usar
- Resposta de IA é entrada não confiável.
- O filtro depende do destino.
- Imagem em Markdown também envia dados.
- Conferir forma não confere verdade.
- Na dúvida, mostre como texto.

## testar-uma-ia-como-um-red-team
- Autorização e alvo próprio, sempre.
- Teste o sistema, e não só o modelo.
- Uma vez não prova nada.
- Zero falhas em 20 ainda permite 14%.
- Achado vira teste automático.

## ia-para-defender-triagem-e-resumo-de-alertas
- Resumir, sim. Decidir, não.
- Toda afirmação aponta uma linha.
- Contar é trabalho de código.
- O registro também traz texto de estranhos.
- Meça o que ela deixou passar.

## missao-um-assistente-que-nao-entrega-o-cofre
- Suponha o pior modelo possível.
- A segurança mora nas quatro peças em volta.
- Prove com um modelo traidor.
- Meça também a utilidade.
- Desligue uma peça e veja o que cai.

## o-que-faz-o-blue-team
- O trabalho se divide em preparar, vigiar, responder e melhorar.
- Conhecer o normal da casa vale mais do que conhecer todos os ataques.
- Quem defende tem a vantagem do terreno: pode mudar as regras.
- Uma boa semana é aquela em que uma coisa ficou mais difícil de quebrar.
- Meça o tempo para perceber e o tempo para conter.

## soc-centro-de-operacoes-de-seguranca
- SOC é uma função: alguém vigia, alguém decide, alguém responde.
- Níveis servem para passar adiante com contexto, e não para empurrar.
- Terceirizar a vigilância não terceiriza a responsabilidade.
- Comece com horário comercial e plantão para o que é grave.
- Reserve tempo para melhorar regras, ou a fila só cresce.

## triagem-de-alertas-no-soc
- Ordene a fila por gravidade e por importância da máquina.
- Faça as mesmas cinco perguntas em todo alerta.
- Fechar exige um motivo escrito que outra pessoa entenda.
- Alarme falso repetido é tarefa de conserto, e não de paciência.
- Na dúvida entre fechar e passar adiante, passe.

## runbooks-e-playbooks-de-seguranca
- Playbook orienta decisões; runbook lista passos exatos.
- Comece pelos cinco casos que mais acontecem.
- Escreva quem pode decidir, e não só o que fazer.
- Quem nunca viu o sistema precisa conseguir seguir.
- Teste com data marcada e corrija na mesma hora.

## coletar-e-centralizar-logs
- Envie os registros para fora da máquina no momento em que nascem.
- Quem envia não pode ler nem apagar no destino.
- Uma fila em disco segura os registros quando o destino cai.
- O silêncio de uma máquina também é um alerta.
- Decida quanto tempo guardar, e não guarde segredos nos logs.

## siem
- Um SIEM recebe, organiza, relaciona, avisa e guarda.
- Sinais fracos de origens diferentes, juntos, viram um sinal forte.
- Comece por perguntas que você quer responder, e depois ligue as fontes.
- O preço costuma acompanhar o volume; escolha o que entra.
- Sem dono para as regras, o SIEM vira um depósito caro.

## edr-e-xdr
- EDR registra o que os programas fazem e procura comportamento ruim.
- A árvore de processos mostra quem chamou quem.
- Isolar pela rede mantém a máquina ligada para investigar.
- XDR junta computador, e-mail, identidade e rede no mesmo caso.
- Máquina sem agente é ponto cego; meça a cobertura.

## ids-e-ips
- IDS recebe uma cópia do tráfego e avisa; IPS fica no caminho e bloqueia.
- Um erro do IDS incomoda; um erro do IPS derruba serviço.
- Comece avisando e só depois bloqueie, regra por regra.
- Com tráfego cifrado, ainda se vê quem fala com quem.
- Coloque o sensor onde os dados importantes passam.

## mitre-attack
- Tática é o objetivo; técnica é o jeito de alcançá-lo.
- Cada técnica traz exemplos, formas de detectar e formas de reduzir.
- Use para dar nome, achar buracos e priorizar.
- Pintar a matriz inteira de verde não é a meta.
- Comece pelas técnicas mais usadas contra organizações como a sua.

## d3fend
- D3FEND cataloga defesas técnicas em sete grupos.
- O elo entre ataque e defesa é o artefato: o arquivo, a conta, a conexão.
- Serve para comparar produtos sem depender do folheto.
- Ajuda a ver se todas as suas defesas são do mesmo tipo.
- Comece por três ataques prováveis e procure uma defesa de cada grupo.

## gestao-de-vulnerabilidades-cve-cvss-e-epss
- CVE é o nome da falha; CVSS mede gravidade, e não risco.
- EPSS estima a chance de uso nos próximos trinta dias.
- O que está no KEV e exposto na internet vem primeiro.
- O contexto da sua casa muda a ordem mais do que a nota.
- Correção só acaba quando alguém confere que funcionou.

## backup-que-resiste-a-ransomware
- O backup é o primeiro alvo de quem quer resgate.
- A conta que grava só pode acrescentar, nunca apagar.
- Mantenha pelo menos uma cópia fora do alcance da sua rede.
- Restaurar é o teste; copiar é só a metade.
- Meça quanto tempo leva para voltar de verdade.

## honeypots
- O engodo quase não gera alarme falso, porque não tem uso legítimo.
- Comece por iscas simples: uma conta, um arquivo, uma porta.
- Nada real dentro dele, e nenhuma ligação com o que importa.
- Avise a própria equipe que testes internos podem dispará-lo.
- Serve para perceber quem já entrou, e não para impedir.

## spf-dkim-e-dmarc
- SPF lista os servidores que podem enviar pelo domínio.
- DKIM assina a mensagem; mudar uma letra invalida.
- DMARC compara com o remetente visível e diz o que fazer.
- Comece só observando e termine recusando.
- Domínio que não envia e-mail também precisa dos registros.

## proteger-navegadores-e-estacoes
- Atualização automática e reinício valem mais do que qualquer produto.
- Ninguém trabalha o dia todo como administrador.
- Extensões leem tudo; permita só as aprovadas.
- Sessões do navegador são o alvo, e não só a senha.
- Configure uma vez, por política, e não máquina por máquina.

## dlp-impedir-que-os-dados-saiam
- Descubra primeiro onde estão os dados que importam.
- Reconhecer um formato não basta; confira se o valor é válido.
- Avise a pessoa na hora: a maioria dos casos é engano.
- Bloqueie só o que é claro e grave.
- O melhor controle é o dado que você não guardou.

## regras-de-deteccao-com-sigma
- Sigma descreve o que procurar, sem depender do produto.
- Uma regra tem origem do log, seleção, exceção e condição.
- Escreva a exceção com cuidado; é por ela que se escapa.
- Teste com um caso que deve disparar e um que não deve.
- Guarde as regras em Git, com revisão e histórico.

## threat-hunting
- A caça parte de uma hipótese, e não de um alerta.
- Precisa de registros guardados e de saber o que é normal.
- Não achar nada também é um resultado, se ficou escrito.
- Toda caça deve deixar uma regra, um conserto ou um registro novo.
- Duas horas por quinzena já bastam para começar.

## inteligencia-de-ameacas
- Inteligência é informação analisada que ajuda alguém a decidir.
- Cada público precisa de um formato: direção, equipe, ferramenta.
- Indicadores envelhecem rápido; comportamentos duram.
- Listas prontas trazem erro, e podem bloquear gente boa.
- Compartilhar com organizações parecidas é de graça e funciona.

## resposta-a-incidentes
- Prepare antes: papéis, telefones, decisões combinadas.
- Conter vem antes de limpar, e entender vem junto.
- Preserve evidências enquanto age.
- Só restaure depois de fechar a porta de entrada.
- Reveja sem procurar culpados e mude algo concreto.

## pericia-digital-preservar-evidencias
- Colete primeiro o que some primeiro: memória, conexões, processos.
- Trabalhe na cópia e guarde o original sem mexer.
- O hash prova que a cópia é igual e que nada mudou depois.
- Anote quem pegou o quê, quando e por quê.
- Em caso judicial, chame um perito antes de tocar.

## seguranca-no-pipeline
- Cada verificação tem um lugar certo no caminho.
- Bloqueie só o que é novo, grave e bem explicado.
- O pipeline tem chaves poderosas; proteja-o como produção.
- Fixe ações de terceiros pelo código do commit.
- Meça quanto tempo a segurança soma a cada mudança.

## sast-dast-e-sca
- SAST lê código; SCA confere bibliotecas; DAST testa a aplicação ligada.
- Comece por SCA, que dá mais resultado com menos ajuste.
- Os números de duas ferramentas não batem; entenda por quê.
- Nenhum deles entende as regras do seu negócio.
- Trate cada achado: corrigir, aceitar com motivo ou ajustar a regra.

## segredos-fora-do-codigo
- Apagar do arquivo não apaga do histórico.
- Vazou? Revogue primeiro, limpe depois.
- Barre antes do commit e confira de novo no servidor.
- Entregue o segredo na hora de rodar, por um cofre.
- O melhor segredo é o que não existe: credencial temporária.

## cadeia-de-suprimentos-e-sbom
- A maior parte do seu programa é código que você não escreveu.
- O SBOM é a lista de ingredientes, com nome e versão.
- Fixe versões e confira o hash de cada pacote.
- Assinatura diz de onde veio, e não que é bom.
- A lista só ajuda se for guardada e consultada.

## seguranca-de-conteineres-e-kubernetes
- Contêiner divide o núcleo com o servidor; não é uma máquina virtual.
- Sem root, sem capacidades e com disco só de leitura já muda tudo.
- No Kubernetes, aplique o perfil restrito por namespace.
- Rede fechada por padrão, e aberta por necessidade.
- Quem controla o Docker ou o cluster controla os servidores.

## seguranca-na-nuvem
- O provedor protege a base; configuração, acesso e dados são seus.
- Na nuvem, a identidade é a nova parede.
- Bloqueie acesso público na conta inteira e abra exceções.
- Ligue a auditoria no primeiro dia e guarde em outra conta.
- Alerta de gasto também é alerta de segurança.

## quais-logs-valem-a-pena
- Comece pelas perguntas de um incidente e veja que registro responde.
- Identidade, acesso remoto e ações de administrador vêm primeiro.
- Um bom registro diz quem, o quê, onde, quando e se deu certo.
- Volume alto com pouca resposta fica fora ou é resumido.
- Teste agora se a pergunta tem resposta; não espere o incidente.

## sysmon
- O Sysmon registra programas, conexões e arquivos com detalhes.
- No Windows 11 e no Server 2025, é um recurso opcional, desligado de fábrica.
- Ele só registra; não bloqueia nem avisa.
- A configuração decide se ajuda ou se afoga.
- Comece com uma configuração pública e adapte.

## auditd
- O auditd registra a partir do núcleo, e não do programa.
- Regras dizem que arquivo ou ação observar, com uma etiqueta.
- A etiqueta é o que torna a busca simples.
- O modo travado impede mudar as regras até reiniciar.
- Poucas regras boas; registrar tudo deixa a máquina lenta.

## normalizar-logs
- Normalizar é dar o mesmo nome e o mesmo formato às mesmas coisas.
- Use um esquema público em vez de inventar o seu.
- Converta hora, conta e endereço logo na entrada.
- Guarde também a linha original.
- Conte as linhas que não couberam no molde; elas são um alerta.

## relogios-certos-ntp-e-fusos
- Todas as máquinas devem seguir a mesma fonte de hora.
- Grave em UTC, ou sempre com o fuso escrito.
- Ordenar horas como texto engana.
- Relógio errado também quebra certificado, código de MFA e Kerberos.
- Em uma coleta, anote a diferença entre a hora da máquina e a certa.

## do-ataque-ao-rastro
- Separe o que o atacante escolhe do que ele não tem como evitar.
- Descreva a ação em passos e veja qual deles deixa registro.
- Prefira a regra mais perto do inevitável.
- Escreva o que é normal antes de escrever o que é suspeito.
- Se o registro não existe, a tarefa é ligar o registro.

## piramide-da-dor
- Quanto mais fácil trocar, menos tempo a regra dura.
- Hash e IP servem para agir rápido e envelhecem rápido.
- Comportamento é o topo: difícil de trocar.
- Use os dois, com prazo de validade nos de baixo.
- Meça quantas regras suas estão em cada andar.

## regras-de-rede-com-suricata
- Uma regra tem ação, protocolo, origem, destino e opções.
- Use campos do protocolo, como http.uri, em vez de procurar texto solto.
- Limite de contagem evita mil alertas iguais.
- Teste com uma captura que deve disparar e outra que não deve.
- Cada regra tem número próprio e versão.

## detectar-forca-bruta-e-password-spraying
- Contar só por conta não enxerga quem tenta pouco em cada uma.
- Conte por conta, por origem e por origens distintas.
- O alerta que importa é o acerto depois das recusas.
- Muita gente no mesmo endereço pode ser só a escola.
- Senha sozinha é o problema; passkey encerra a categoria.

## detectar-comandos-estranhos
- Atacantes usam programas que já vêm no sistema.
- O parentesco entre processos diz mais do que o nome.
- Raridade é um sinal barato e poderoso.
- Some pontos em vez de procurar uma prova única.
- Restrinja quem pode rodar interpretadores.

## detectar-dados-saindo
- Um limite único para todas as máquinas não funciona.
- Compare hoje com o costume daquela mesma máquina.
- Mediana aguenta dias estranhos melhor do que média.
- Destino novo e hora incomum reforçam o sinal.
- Saída restrita por padrão reduz o problema e o ruído.

## correlacionar-sinais-fracos
- Junte por entidade: a conta, a máquina, o endereço.
- Sinais diferentes valem mais do que o mesmo repetido.
- Pontos perdem valor com o tempo.
- O alerta precisa mostrar a história, e não só o total.
- Poucos sinais bem escolhidos bastam.

## alarme-falso-medir-e-reduzir
- Registre em cada alerta se era real e por que se enganou.
- Meça acerto e horas gastas por regra.
- Corrija a causa mais frequente, com a menor exceção possível.
- Exceção tem dono, motivo e data para acabar.
- Reduzir barulho pode criar cegueira; teste os dois lados.

## testar-deteccoes-com-atomic-red-team
- Uma detecção só existe depois de disparar uma vez.
- Cada teste imita um passo pequeno e tem limpeza prevista.
- Só rode com autorização por escrito, em máquina de teste.
- Quando não toca, descubra em qual elo a corrente partiu.
- Repita depois de cada mudança.

## deteccao-como-codigo
- Cada regra é um arquivo, com histórico e autor.
- Toda regra leva exemplos que disparam e que não disparam.
- A esteira recusa a mudança se um exemplo falhar.
- O SIEM recebe só o que está no repositório.
- Voltar atrás vira uma tarefa de um minuto.

## cobertura-no-attack-sem-se-enganar
- Ter uma regra com a etiqueta não é detectar a técnica.
- Pinte em níveis, do nada ao testado.
- Escolha as técnicas que ameaçam a sua casa.
- Diga em quais máquinas a regra enxerga.
- O número de cobertura não é nota da equipe.

## resposta-automatica-soar
- Comece por juntar contexto; isso não quebra nada.
- Automatize o que é certo, frequente e reversível.
- Contas de emergência ficam fora do bloqueio automático.
- Um limite por hora impede o robô de derrubar a casa.
- Toda ação fica registrada e pode ser desfeita.

## missao-um-soc-em-casa
- Comece pequeno, com uma história completa em vez de dez ferramentas.
- Use a sua rede isolada e dados inventados.
- Termine com um caso escrito, e não com uma tela bonita.
- Cada semana acrescenta uma peça.
- O relatório é o que mostra o seu trabalho a alguém.

## uma-caca-comeca-com-uma-pergunta
- A hipótese precisa poder estar errada.
- Escreva autor, comportamento, lugar e evidência.
- Confira se o registro existe antes de começar.
- Há três jeitos de caçar: por hipótese, por costume e com modelo.
- Não achar nada só vale se você sabe o que olhou.

## cacar-persistencia
- Persistência é um jeito de continuar depois de reiniciar ou trocar a senha.
- Todo sistema tem uma lista finita de lugares que iniciam programas.
- Compare servidores iguais e comece pelo que aparece uma vez só.
- Conta, chave e token também são persistência.
- Achou um? Procure outros antes de remover.

## cacar-movimentacao-lateral
- O invasor raramente cai direto na máquina que quer.
- Cada salto usa uma credencial válida, então a senha certa não tranquiliza.
- Olhe o trio: conta, origem e destino.
- Um caminho novo é comum; vários emendados, não.
- Segmentar a rede reduz os caminhos possíveis.

## cacar-conversas-com-servidores-de-comando
- O programa invasor costuma chamar para fora, em vez de esperar.
- Ritmo regular sozinho não acusa: atualizadores também têm.
- Some ritmo, tamanho e raridade do destino.
- Conteúdo cifrado não esconde o ritmo.
- Bloquear a saída por padrão quebra a conversa.

## da-caca-a-deteccao-permanente
- Uma caça repetida à mão pela terceira vez deveria ser uma regra.
- Teste a regra no passado antes de ligá-la no presente.
- Escolha o limite pelo que ele acha e pelo que ele custa.
- Exceção precisa de motivo, dono e data.
- Nem toda caça vira alerta: algumas viram conserto ou relatório.

## indicadores-ip-dominio-e-hash
- Indicador é um rastro técnico que já apareceu em um ataque.
- Hash é preciso e frágil; IP muda de dono; domínio dura um pouco mais.
- Todo indicador precisa de contexto, fonte, confiança e vencimento.
- Limpe a lista antes de usar: vencidos, internos e compartilhados.
- Procure no passado, e não só daqui para a frente.

## taticas-tecnicas-e-procedimentos
- Tática responde por quê; técnica, como; procedimento, exatamente como.
- Comportamento dura mais do que endereço e arquivo.
- Uma boa detecção mira a técnica, e não um procedimento só.
- Escreva em frases com verbo, e depois ponha o código do ATT&CK.
- A mesma técnica pode servir a mais de uma tática.

## misp-stix-e-taxii
- STIX descreve ameaças em JSON, com objetos ligados entre si.
- TAXII é a API que transporta esses objetos.
- MISP é um programa livre para guardar, relacionar e trocar.
- A marcação TLP diz até onde a informação pode ir.
- Comece com um grupo pequeno e de confiança.

## o-modelo-diamante-e-a-kill-chain
- A kill chain tem sete fases, em ordem.
- Interromper uma fase atrapalha as seguintes.
- O diamante tem quatro pontas ligadas.
- Conhecida uma ponta, as linhas sugerem o que procurar.
- Os dois simplificam; o ATT&CK traz os detalhes.

## ler-um-relatorio-de-ameaca-e-agir
- Comece por quem foi atingido e com quais produtos.
- Separe o que foi visto do que foi suposto.
- Tire do texto comportamentos, e não só endereços.
- Termine em poucas tarefas com dono.
- Descartar um relatório também é um resultado; anote por quê.

## grupos-conhecidos-e-a-armadilha-da-atribuicao
- Atribuir é ligar um ataque a uma pessoa, grupo ou país.
- Pistas podem ser plantadas para acusar outro.
- Cada empresa dá um nome diferente ao mesmo grupo.
- Diga sempre com quanta confiança você afirma.
- Para defender, o comportamento importa mais do que o nome.

## plano-de-resposta-a-incidentes
- O plano decide antes o que ninguém consegue decidir com medo.
- Duas páginas lidas valem mais do que quarenta guardadas.
- Níveis de gravidade dizem quem acordar.
- Autorize por escrito quem pode desligar o quê.
- Guarde uma cópia fora dos sistemas que podem cair.

## papeis-e-contatos-no-incidente
- Uma pessoa coordena, e ela não investiga.
- Papel não é cargo; troca de dono no meio do incidente.
- Quem registra é tão importante quanto quem conserta.
- Turnos evitam que o cansaço crie o segundo incidente.
- Os contatos de fora se combinam antes.

## exercicios-de-mesa
- Ninguém mexe em computador; só se conversa e decide.
- A história chega em pedaços, e cada um complica.
- O objetivo é achar buraco no plano, não na pessoa.
- Leve a direção, porque as decisões difíceis são dela.
- Termine com três consertos, com dono e data.

## confirmar-um-incidente
- Evento é o que aconteceu; incidente é o que faz mal.
- Procure uma explicação comum e tente derrubá-la.
- Duas fontes independentes valem mais do que uma.
- Não espere 100% de certeza para declarar.
- Declarar cedo e cancelar depois é barato.

## conter-sem-destruir-as-provas
- Conter é impedir que piore, e não consertar.
- Isole da rede com a máquina ligada.
- Colha primeiro o que some: processos, conexões, memória.
- Se está cifrando arquivos, a pressa vence.
- Contenha tudo que se conhece de uma vez.

## erradicar-e-recuperar
- Erradicar é tirar a causa, e não só o sintoma.
- Máquina que teve administrador invadido se reinstala.
- O backup pode conter a porta dos fundos.
- Volte por etapas, com vigilância dobrada.
- Troque as senhas depois de limpar, e não antes.

## linha-do-tempo-do-ataque
- A linha do tempo é o documento central do incidente.
- Converta tudo para um fuso só antes de ordenar.
- Meça o erro de cada relógio.
- Separe a hora do fato da hora em que você soube.
- O primeiro evento que você acha quase nunca é o primeiro.

## comunicar-um-incidente
- Uma voz só, com fatos conferidos.
- Diga o que ainda não sabe, com hora para voltar.
- Dê uma tarefa clara a quem foi afetado.
- Avise as pessoas antes de elas lerem na internet.
- Nunca minimize o que ainda pode crescer.

## comunicar-a-anpd
- Comunica-se quando há risco ou dano relevante às pessoas.
- O prazo é de três dias úteis, para a ANPD e para os titulares.
- Conta a partir de saber que dados pessoais foram afetados.
- Falta informação? Comunique e complete em até vinte dias úteis.
- Todo incidente com dados se registra, comunicado ou não.

## ransomware-as-primeiras-horas
- Isole primeiro, e proteja o backup antes de tudo.
- Não apague os arquivos cifrados nem o bilhete.
- Quase sempre os dados também foram copiados.
- Descubra quando começou, para saber de onde restaurar.
- Pagar não garante nada e pode ter consequência legal.

## conta-de-e-mail-invadida
- Encerre as sessões, porque a senha nova não faz isso sozinha.
- Procure regras, encaminhamentos e aplicativos autorizados.
- Confira os dados de recuperação e o segundo fator.
- O e-mail abre as outras contas; veja quais.
- Avise quem recebeu mensagens dela.

## servidor-web-invadido
- Tire do ar com uma página simples, e guarde a cópia.
- Compare o que está publicado com o que está no Git.
- Procure no log quem pediu o arquivo estranho primeiro.
- Trate como vazadas todas as senhas daquele servidor.
- Republique do zero, depois de fechar a entrada.

## funcionario-mal-intencionado
- A maior parte dos casos internos é descuido, e não maldade.
- Investigue o fato, e não a pessoa.
- Envolva jurídico e recursos humanos antes de olhar.
- Compare com o trabalho de quem tem a mesma função.
- Tirar o acesso no dia da saída evita muita coisa.

## fornecedor-invadido
- O incidente é dele, e o risco pode ser seu.
- Descubra onde ele tem acesso antes de pedir explicação.
- Troque as chaves sem esperar a confirmação.
- Pacote de código também é fornecedor.
- O contrato decide em quanto tempo você fica sabendo.

## aprender-sem-procurar-culpados
- Quem tem medo de punição avisa mais tarde.
- Pergunte o que tornou o erro fácil.
- Trate a sorte como um problema a resolver.
- Poucas mudanças, com dono, data e prova.
- Conte a história para quem não estava.

## mttd-e-mttr
- MTTD é o tempo até perceber; MTTR, até responder.
- Combine onde começa e onde termina cada medida.
- Um caso enorme distorce a média; mostre a mediana.
- Separe por tipo de incidente e por quem descobriu.
- Meta de tempo não pode premiar quem fecha sem investigar.

## missao-um-incidente-do-alerta-ao-relatorio
- Gere os arquivos no seu computador e trabalhe só neles.
- Responda uma pergunta antes de abrir a próxima.
- Anote o que sabe, o que acha e o que não sabe.
- O relatório cabe em uma página.
- A solução está no fim; tente antes.

## cadeia-de-custodia
- Anote quem pegou, quando, onde e por quê.
- Calcule o hash antes de qualquer outra coisa.
- Lacre com número; lacre rompido se registra.
- Cada passagem de mão é uma linha nova.
- Buraco na história enfraquece a prova inteira.

## copiar-um-disco-sem-alterar-nada
- Copie o disco inteiro, inclusive o espaço vazio.
- Use um bloqueador de escrita no original.
- O hash do original e o da cópia têm de bater.
- Trabalhe na segunda cópia, nunca no original.
- Disco criptografado e ligado: copie antes de desligar.

## ordem-de-volatilidade
- Comece pelo que some mais rápido.
- Memória e conexões vêm antes do disco.
- Colher também altera; anote o que você fez.
- Leve suas ferramentas e grave fora da máquina.
- Registros com prazo curto somem mesmo com tudo ligado.

## sistema-de-arquivos-e-arquivos-apagados
- Apagar risca o índice; o conteúdo fica até ser coberto.
- O espaço livre é onde moram os apagados.
- Pare de usar o disco para não cobrir nada.
- Sem índice, procura-se pelo formato do arquivo.
- Em SSD, a recuperação quase nunca funciona.

## linha-do-tempo-com-plaso
- Plaso junta datas de registros, arquivos e navegadores.
- Primeiro extrai para um arquivo; depois, filtra e exporta.
- Corte por hora; uma máquina gera milhões de linhas.
- Data de cópia engana; prefira a imagem do disco.
- Extraia uma vez só; filtre quantas vezes quiser.

## rastros-no-windows
- Comece pela pergunta, e não pela lista de arquivos.
- 4624 é entrada; o tipo diz se foi local ou remota.
- Prefetch mostra execução; Amcache, presença.
- O arquivo baixado carrega a marca de onde veio.
- O registro apagado também deixa um evento.

## rastros-no-linux
- Leia da cópia do disco, e não do servidor ligado.
- Entradas: auth.log e wtmp.
- Para voltar: contas, chaves, cron e systemd.
- Compare os programas com o pacote original.
- Histórico do terminal é pista fraca.

## memoria-com-volatility
- A memória some ao desligar; copie antes.
- Volatility lê a cópia e remonta processos e conexões.
- pslist segue a lista; psscan procura em tudo.
- O que está em um e não no outro merece atenção.
- A cópia da memória contém senhas; proteja-a.

## navegador-e-mail-e-documentos
- O histórico do navegador é um banco SQLite.
- Cada programa conta o tempo a partir de um ano diferente.
- Leia os carimbos do e-mail de baixo para cima.
- Só confie no carimbo que o seu servidor pôs.
- Metadados ajudam, e qualquer um pode editá-los.

## pericia-de-rede
- Fluxo é a conta de telefone; pacote é a gravação.
- Comece pelo resumo das conversas.
- Intervalos iguais demais sugerem um programa.
- Sem criptografia, dá para recuperar o arquivo.
- Com TLS, ainda sobram nomes, tamanhos e horários.

## pericia-na-nuvem
- Você investiga registros e cópias, e não aparelhos.
- O prazo dos registros é curto; salve-os no primeiro dia.
- Máquina suspeita: snapshot e isolamento, sem apagar.
- Siga a chave: tudo na nuvem é uma chamada de API.
- O que não estava ligado antes não existe.

## pericia-em-celulares
- Celular moderno trancado é um cofre de verdade.
- Aparelho ligado e já destravado uma vez guarda mais.
- A cópia de segurança é, muitas vezes, a melhor fonte.
- Mexer no celular alheio exige consentimento ou juiz.
- Mensagem apagada raramente volta.

## o-laudo-que-se-sustenta
- Outra pessoa, com o mesmo material, chega ao mesmo resultado.
- Separe o que foi visto do que você conclui.
- Diga o que não foi possível verificar.
- Escreva para quem não é da área.
- Cada afirmação aponta para a prova dela.

## missao-o-computador-que-sabia-demais
- Tudo é inventado e cabe em 8 MB.
- Comece pelo hash e trabalhe em uma cópia.
- Confira o que o arquivo é, e não a terminação do nome.
- Duas fontes valem mais que uma.
- A melhor resposta inclui o que não se sabe.

## um-laboratorio-que-nao-vaza
- Use uma máquina virtual, e nunca o seu computador.
- Rede sem saída, provada com teste.
- Snapshot limpo antes; volta a ele depois.
- Sem pasta, área de transferência nem conta compartilhada.
- Contêiner não basta para código malicioso de verdade.

## conseguir-amostras-seguras-para-estudo
- Comece com programas inofensivos feitos para treino.
- O EICAR testa o antivírus sem risco algum.
- Repositórios reais só depois do laboratório provado.
- Guarde trancado, sem poder executar, com o hash.
- Nunca pratique com o arquivo de um colega.

## analise-estatica-strings-hash-e-cabecalhos
- Olhar sem executar é o primeiro passo, sempre.
- O comando file diz o que é, apesar do nome.
- Pesquise o hash; não envie o arquivo.
- Textos dentro do programa contam a intenção.
- Pouco texto legível também é uma pista.

## arquivos-pe-e-elf
- PE é o formato do Windows; ELF, o do Linux.
- O cabeçalho é um mapa das partes do programa.
- Código, dados e textos ficam em seções separadas.
- Seção com escrita e execução juntas é estranha.
- A data de compilação ajuda e pode ser forjada.

## empacotados-e-ofuscados
- Empacotar é comprimir o programa e abrir na memória.
- Entropia perto de 8 indica compressão ou criptografia.
- Poucos textos e poucas importações são sinais.
- Disfarces simples se desfazem com dez linhas.
- Se o programa abre a si mesmo, deixe-o abrir.

## documentos-e-scripts-maliciosos
- Leia o arquivo com ferramenta, sem abrir no programa.
- Macro que roda ao abrir é o primeiro sinal.
- Documento também busca coisas em outro endereço.
- No PDF, procure ações automáticas e JavaScript.
- Desfaça as camadas de um script sem executá-lo.

## analise-dinamica-arquivos-processos-e-rede
- Só execute depois de provar as paredes.
- Fotografe antes, rode, fotografe depois.
- Olhe arquivos, processos e rede ao mesmo tempo.
- O sistema também se mexe; conheça o ruído.
- Nada aconteceu? Falta tempo, rede ou um gatilho.

## fingir-a-internet
- Sem resposta, muitos programas ficam quietos.
- Um servidor falso responde a tudo, dentro do laboratório.
- Comece pelo DNS: é a primeira pergunta.
- Anote o pedido inteiro; ele vira indicador.
- Mude a resposta e veja o que muda.

## ler-assembly-com-o-ghidra
- Descompilador propõe C a partir das instruções.
- Comece por um texto ou função conhecida, e não pela main.
- Renomear é o trabalho; ler vem de graça.
- O C mostrado é um palpite; na dúvida, leia o Assembly.
- Pare quando a sua pergunta estiver respondida.

## usar-um-depurador
- O depurador executa; só use no laboratório.
- Ponto de parada congela no lugar escolhido.
- Deixe o programa abrir os próprios segredos.
- Registradores guardam os parâmetros da função.
- Mudar uma resposta revela o outro caminho.

## extrair-indicadores
- Indicador é algo que se pode procurar.
- Separe o que é da amostra do que é do sistema.
- Escreva endereços de um jeito que não vira link.
- Diga a confiança e a validade de cada um.
- Comportamento dura mais do que hash.

## escrever-yara-que-nao-erra
- YARA descreve arquivos por textos, bytes e condições.
- Um texto comum sozinho acusa meio mundo.
- Combine traços raros e exija mais de um.
- Teste em arquivos bons antes de publicar.
- Teste também em uma versão nova da amostra.

## o-relatorio-de-analise
- Primeiro parágrafo: o que é e o que fazer hoje.
- Escreva para três leitores, em partes separadas.
- Marque o que foi observado e o que é suposição.
- Diga o que não foi testado.
- Um relatório curto lido vale mais que um longo guardado.

## missao-desmontar-uma-amostra-inofensiva
- A amostra só fala com a própria máquina.
- Compile sem ler o código, ou peça a alguém.
- Formule uma hipótese antes de executar.
- Se nada acontecer, procure a condição.
- Termine com regra testada e uma página de relatório.

## seguranca-no-ciclo-de-desenvolvimento
- Mudar no papel é barato; mudar em produção, caro.
- Cada fase tem uma pergunta de segurança.
- Nem toda tarefa precisa de análise; escolha as sensíveis.
- Comece com três hábitos, e não com trinta.
- O que não tem dono e data não acontece.

## requisitos-de-seguranca-e-asvs
- Um requisito bom pode ser reprovado.
- O ASVS já escreveu centenas deles para você.
- Escolha o nível pelo estrago possível.
- Ligue cada requisito a um teste.
- Escreva também o que não pode acontecer.

## modelar-ameacas-com-o-time
- Quem construiu participa; ameaça não se terceiriza.
- Desenhe em dez minutos, mesmo feio.
- Uma pergunta por seta do desenho.
- Cada ameaça sai com uma decisão e um dono.
- Guarde junto do código e reveja quando mudar.

## padroes-seguros-por-padrao
- O jeito fácil precisa ser o jeito seguro.
- Elimine o tipo de falha, e não cada falha.
- O inseguro pode existir, com nome que assusta.
- Quem esquece de configurar fica protegido.
- Meça quantos usam a peça da casa.

## validar-entradas-e-codificar-saidas
- Na entrada, aceite o que se espera; recuse o resto.
- Na saída, codifique para o lugar de destino.
- Validar não substitui codificar, nem o contrário.
- Valide no servidor; no navegador é só gentileza.
- Não conserte entrada errada: recuse e explique.

## tratar-erros-sem-contar-segredos
- Para fora, mensagem simples e um código.
- Para dentro, o detalhe inteiro, com o mesmo código.
- Na dúvida, a porta fica fechada.
- Mensagens diferentes contam quem tem conta.
- O tempo de resposta também fala.

## guardar-segredos-na-aplicacao
- O melhor segredo é o que não existe.
- Arquivo montado vaza menos que variável de ambiente.
- Embrulhe o valor para ele não se imprimir.
- Aceite dois segredos durante a troca.
- Cada ambiente e cada serviço com o seu.

## memoria-segura-por-que-rust-ajuda
- Em C, quem programa cuida da memória na mão.
- Usar um espaço já devolvido é falha clássica e grave.
- Rust recusa esse erro antes de o programa existir.
- Python, Java e Go também protegem, de outro jeito.
- Rust não impede erro de lógica nem de permissão.

## dependencias-escolher-e-atualizar
- Pergunte primeiro se você precisa dela.
- Olhe quem mantém, e não só as estrelas.
- Trave versão e hash em um arquivo.
- Atualize pouco e sempre, com testes.
- Versão recém-lançada pode esperar uns dias.

## revisao-de-codigo-com-olhos-de-seguranca
- Comece pela pergunta: quem pode chamar isto?
- O perigo maior costuma ser o que falta.
- Siga o dado, da entrada até o fim.
- Mudança pequena recebe revisão melhor.
- Comente o código, com motivo e sugestão.

## fuzzing-jogar-lixo-ate-quebrar
- Milhares de entradas estranhas, geradas sozinhas.
- Comece de um exemplo bom e estrague aos poucos.
- Procure travas, quedas e respostas impossíveis.
- Toda entrada que quebra vira um teste fixo.
- Use no que lê dados de estranhos.

## testes-de-seguranca-automatizados
- Teste o que não pode acontecer.
- Uma tabela cobre papéis, ações e respostas.
- Rota nova sem linha na tabela reprova.
- Toda falha corrigida ganha o seu teste.
- São rápidos: rodam a cada mudança.

## security-champions
- É alguém do time, com interesse no assunto.
- Voluntário, com tempo reservado de verdade.
- Ponte: leva dúvidas, traz novidades.
- Não vira o culpado por toda falha.
- Reconheça em público e na avaliação.

## programa-de-recompensa-e-canal-de-denuncia
- Primeiro o canal; o dinheiro vem depois, se vier.
- Dois campos bastam no security.txt: contato e validade.
- Diga o que pode ser testado e prometa não processar.
- Responda em poucos dias, mesmo sem solução.
- Agradeça quem avisa, ainda que esteja enganado.

## desenhar-uma-esteira-segura
- Rápido primeiro, demorado depois.
- Cada etapa responde a uma pergunta só.
- O que foi testado é o que vai ao ar.
- Quem constrói não tem a chave de publicar.
- Até dez minutos, ou o time contorna.

## barrar-segredos-antes-do-commit
- O lugar mais barato é antes do commit.
- O gancho local ajuda; ele pode ser pulado.
- A esteira repete a conferência, sem exceção.
- Ensine a ferramenta o formato das suas chaves.
- Vazou? Troque primeiro, limpe depois.

## sast-sem-afogar-o-time
- Cobre só o código novo; o antigo vira plano.
- Poucas regras, de alta certeza, para começar.
- Toda mensagem diz como consertar.
- Exceção tem motivo escrito e revisão.
- Teste a regra com casos bons e ruins.

## sca-a-biblioteca-vulneravel
- Confere o que está travado, inclusive as indiretas.
- Rode no pedido de mudança e também todo dia.
- A mesma falha tem vários nomes; junte-os.
- Três perguntas: tem correção, é usada, é explorada?
- Biblioteca nova é o melhor momento de barrar.

## dast-contra-o-ambiente-de-teste
- Olha de fora, como um visitante faria.
- Só no ambiente de teste, que é seu.
- Comece pelo modo passivo, que só observa.
- Dê a ele um usuário e a lista de rotas.
- O que ele acha costuma ser configuração.

## analisar-terraform-e-manifestos
- Infraestrutura é código: dá para revisar antes.
- Uma linha errada vale para cem máquinas.
- As regras prontas cobrem o comum, não a sua casa.
- Confira o plano, e não só os arquivos.
- Verifique também o que já está no ar.

## escanear-e-assinar-imagens
- Apagar em outra camada não apaga nada.
- Menos programas dentro, menos avisos.
- Escaneie antes de publicar e depois, todo dia.
- Assine o digest, e nunca a etiqueta.
- Assinar só serve se alguém conferir.

## quando-quebrar-o-build
- Barre o que é novo, certo, grave e tem conserto.
- O resto avisa, com prazo.
- Exceção tem dono, motivo e data de validade.
- Deve haver uma saída de emergência, registrada.
- Meça quantas vezes barrou à toa.

## como-se-invade-um-pipeline
- A esteira é produção: tem chaves e publica.
- Etiqueta muda de lugar; o número completo, não.
- Código de estranho nunca roda perto de segredo.
- Observe saídas de rede e execuções fora de hora.
- Se suspeitar, troque todas as chaves que ela via.

## trocar-chaves-fixas-por-oidc
- Chave que não existe não vaza.
- A esteira prova quem é, e recebe acesso curto.
- A nuvem confere emissor, destino, sujeito e prazo.
- Condição larga demais entrega acesso a estranhos.
- Migre um trabalho por vez e apague a chave.

## sbom-na-pratica
- A lista serve para responder rápido, e não para enfeitar.
- Gere na construção, a cada versão.
- Guarde junto do que ela descreve.
- Compare duas: o que entrou de novo?
- Lista velha engana mais que lista nenhuma.

## slsa-de-onde-veio-este-arquivo
- Proveniência é a certidão de nascimento do arquivo.
- Diz o código, a máquina e o hash do resultado.
- Quem assina é a esteira, e não a pessoa.
- Nível maior: mais difícil de falsificar.
- Só protege se alguém conferir antes de usar.

## sigstore-e-cosign
- A identidade assina; não há chave para perder.
- O certificado vale dez minutos.
- O caderno público prova a hora da assinatura.
- Ao conferir, diga QUEM deveria ter assinado.
- O que vai ao caderno público fica para sempre.

## pacotes-falsos-typosquatting-e-confusao-de-dependencia
- Instalar um pacote é executar código de estranhos.
- Copie o nome da documentação, nunca da memória.
- Nome interno precisa de dono também lá fora.
- Uma fonte por pacote, dita com todas as letras.
- Scripts de instalação desligados por padrão.

## vex-vulneravel-mas-nao-exploravel
- Ter a peça é diferente de estar em perigo.
- São quatro situações, com nomes fixos.
- “Não afetado” exige um motivo da lista.
- A afirmação vale para uma versão do produto.
- Errar aqui esconde um problema de verdade.

## politica-como-codigo-com-opa-e-kyverno
- A regra vira arquivo, com revisão e teste.
- A mesma regra vale na esteira e na entrada.
- Comece avisando; só depois recuse.
- A mensagem diz como consertar.
- Se o porteiro cair, o que acontece? Decida antes.

## trocar-segredos-sem-parar-nada
- Por um tempo, a velha e a nova valem juntas.
- A ordem é criar, distribuir, conferir e desligar.
- Desligue só quando ninguém mais usar a velha.
- No vazamento, a pressa vence o conforto.
- Treine em dia calmo: na crise, será automático.

## juntar-os-achados-e-priorizar
- Um lugar só, com o mesmo formato.
- A mesma falha, vista por três, é uma.
- Exposição e exploração pesam mais que a nota.
- Todo item tem dono e data.
- Agrupe pelo conserto, e não pela falha.

## missao-uma-esteira-que-barra-cinco-ataques
- Junta as peças do módulo em um só lugar.
- Roda inteira no seu computador.
- Cada barreira pega um tipo de problema.
- A mudança boa precisa passar, e rápido.
- Uma esteira verde não é prova de segurança.

## politica-norma-e-procedimento
- Política: o porquê e a direção, em uma página.
- Norma: a regra, que dá para conferir.
- Procedimento: o passo a passo de quem faz.
- Todo documento tem dono e data de revisão.
- Regra que ninguém consegue cumprir ensina a descumprir.

## nist-csf-2-0-por-funcoes
- Governar, identificar, proteger, detectar, responder, recuperar.
- Ele diz o que alcançar, e não como.
- Perfil atual menos perfil alvo é o seu plano.
- Todo mundo investe em proteger e esquece o resto.
- É gratuito, voluntário e não tem certificado.

## iso-27001-o-caminho-da-certificacao
- Ela certifica um jeito de cuidar, e não um produto.
- O escopo decide o tamanho e a utilidade.
- Cada um dos 93 controles: uso ou não, e por quê.
- Auditoria interna vem antes da de fora.
- O certificado dura três anos, com visitas anuais.

## cis-controls-por-onde-comecar
- Uma lista de ações, em ordem de importância.
- Comece pelo grupo 1: 56 ações.
- As duas primeiras são listas do que você tem.
- Não se protege o que não se sabe que existe.
- É grátis e não tem certificado.

## pci-dss-para-quem-recebe-cartao
- Vale para quem guarda, processa ou transmite cartão.
- Não encostar no número é a melhor defesa.
- O código de segurança nunca se guarda.
- Mesmo com página de terceiro, há deveres.
- Procure cartões em registros e planilhas.

## soc-2-explicado
- É um relatório de auditoria, feito por contadores.
- Tipo 1 é uma foto; Tipo 2 é um filme.
- Segurança é obrigatória; o resto, escolha.
- Ao receber um, vá direto às exceções.
- Há deveres que ele deixa para você.

## calcular-e-tratar-riscos-na-pratica
- Risco é um acontecimento, com chance e estrago.
- Use faixas: menor, provável e maior.
- Simular mostra o ano ruim, que a média esconde.
- Quatro saídas: reduzir, passar, evitar, aceitar.
- Aceitar é decisão de quem responde por ela.

## risco-de-fornecedores
- Separe por importância antes de perguntar.
- Poucas perguntas, com prova, valem mais que cem.
- O contrato decide o que acontece no dia ruim.
- Lembre dos fornecedores do seu fornecedor.
- Planeje a saída antes de entrar.

## continuidade-de-negocios-bia-rto-e-rpo
- RTO: em quanto tempo precisa voltar.
- RPO: quanto trabalho se aceita perder.
- Quem responde é o negócio, e não a TI.
- A promessa só vale depois de medida.
- Tenha um jeito de funcionar no papel.

## seguro-cibernetico
- Serve para o ano ruim, e não para o dia a dia.
- Ele não substitui cópias nem segundo fator.
- Leia as exclusões antes das coberturas.
- Responda ao questionário com provas.
- Avise a seguradora antes de contratar socorro.

## metricas-que-a-diretoria-entende
- Todo número precisa mudar alguma decisão.
- Compare com a meta e com o mês passado.
- Porcentagem sem a base engana.
- Mostre o que piorou, na primeira linha.
- Termine com um pedido claro.

## lgpd-para-quem-desenvolve
- Antes da coluna, a pergunta: para quê?
- Cada uso tem um motivo previsto em lei.
- Consentimento é só um deles, e pode ser retirado.
- Dado tem data para sair do banco.
- Quem programa decide mais do que imagina.

## mapear-os-dados-pessoais
- Siga o dado: entra, fica, circula, sai, some.
- Pergunte às pessoas e confira nas máquinas.
- O nome da coluna mente; olhe o conteúdo.
- Planilha na área de trabalho também conta.
- Mapa sem atualização vira ficção.

## anonimizar-e-pseudonimizar
- Pseudônimo tem volta; anônimo não deveria ter.
- Hash simples de CPF se desfaz por tentativa.
- Sem nome, a combinação ainda identifica.
- Generalize até haver vários iguais.
- Anônimo hoje pode deixar de ser amanhã.

## privacidade-desde-o-projeto
- A pergunta entra no desenho, e não na véspera.
- Peça menos, guarde menos, mostre menos.
- O padrão protege quem não mexe em nada.
- Risco alto pede um relatório de impacto.
- Quase sempre o resultado é mais simples.

## direitos-do-titular-na-pratica
- Confirme quem pede, sem exigir demais.
- Declaração completa em até quinze dias.
- Um programa junta; uma pessoa revisa.
- Apagar tem exceções previstas em lei.
- Todo pedido recebe resposta, até o negado.

## auditoria-evidencias-e-achados
- Auditar é comparar a regra com o que aconteceu.
- Prova boa vem do sistema, com data.
- A amostra se sorteia; ninguém escolhe.
- Achado bem escrito tem cinco partes.
- Conserte a causa, e não só o caso.

## montar-um-programa-de-conscientizacao
- Escolha comportamentos, e não assuntos.
- Pouco, sempre e na hora certa.
- Facilite o certo antes de cobrar.
- Conte quem avisou, e não quem errou.
- O exemplo da direção vale mais que o cartaz.

## seguranca-para-empresa-pequena
- Pequena também é alvo: o golpe é automático.
- E-mail e banco primeiro.
- Uma cópia que ninguém consegue apagar.
- Combinem uma regra para pagamentos.
- Uma folha na parede vale por um manual.

## por-que-cameras-e-roteadores-sao-alvos
- Toda "coisa conectada" é um computador.
- Ela fica ligada sempre e ninguém olha.
- A senha de fábrica é a porta mais usada.
- O dono raramente percebe o abuso.
- Lista, senha, atualização e rede própria.

## olhar-um-firmware-por-dentro
- Firmware é o sistema inteiro em um arquivo.
- Dá para abrir e ler sem executar.
- Procure contas, chaves, portas e versões.
- Senha dentro do arquivo é senha pública.
- Assinatura impede a troca por um falso.

## mqtt-e-bluetooth-riscos-e-protecao
- MQTT é um mural central de recados.
- Sem senha, qualquer um lê e escreve.
- Cada aparelho só acessa o seu assunto.
- No Bluetooth, o perigo mora no pareamento.
- Atualize também o fone e o teclado.

## uma-rede-separada-para-as-coisas
- Coisas de um lado, pessoas do outro.
- Quem inicia a conversa faz a diferença.
- Comece proibindo e libere o necessário.
- Regra sem teste é só intenção.
- Em casa, a rede de convidados já ajuda.

## scada-e-clp-quando-o-ataque-mexe-no-mundo
- CLP lê sensores e mexe em válvulas.
- SCADA é a tela de quem opera.
- Aqui a ordem é pessoas, processo, dados.
- Muitos protocolos antigos não pedem senha.
- A última barreira é física, de propósito.

## o-modelo-purdue
- Os andares vão do motor ao escritório.
- Cada andar só conversa com o vizinho.
- Entre fábrica e escritório há uma sala.
- Nada atravessa a sala sem parar nela.
- Zonas e conduítes detalham o desenho.

## vigiar-sem-parar-a-fabrica
- Escutar não atrapalha a máquina.
- Rede industrial é repetitiva, e isso ajuda.
- Aprenda o normal antes de procurar o estranho.
- Ler é comum, escrever é raro.
- Todo alerta precisa de dono e telefone.

## seguranca-fisica-portas-crachas-e-pendrives
- Quem toca na máquina pula muitas defesas.
- Pense em camadas, da rua ao servidor.
- Gentileza na porta é a falha mais comum.
- Pendrive achado vai para a TI, fechado.
- O registro dos crachás conta histórias.

## rfid-e-nfc
- O cartão não tem pilha, o leitor alimenta.
- Número fixo é nome, e nome se repete.
- Cartão bom prova que sabe um segredo.
- MIFARE Classic já foi quebrado, troque.
- Pagamento usa um código novo por compra.

## carros-e-drones-visao-geral
- Conte as portas de entrada do aparelho.
- A tela de música não manda no freio.
- A chave que abre de longe pede distância.
- Atualização precisa de assinatura e versão.
- Drone tem regra de voo e de privacidade.

## emular-um-adversario-com-o-attack
- Emular é repetir o comportamento conhecido.
- O roteiro nasce de relatório, não da cabeça.
- Cada passo vira uma ação inofensiva.
- Antes de agir, escreva o rastro esperado.
- Tudo o que se cria tem hora para sair.

## planejar-um-exercicio-de-purple-team
- O resultado é aprendizado, não placar.
- Autorização escrita vem antes de tudo.
- Alguém tem o poder de parar na hora.
- Rode, olhe, conserte e rode de novo.
- Sai da sala com dono e data por tarefa.

## medir-o-que-foi-detectado
- Ver no registro não é ser avisado.
- Cinco degraus, do nada ao bloqueio.
- Marque a hora do passo e a do aviso.
- Compare o mesmo passo nos dois meses.
- Um teste que passa vale para aquele teste.

## missao-o-ataque-de-phishing-dos-dois-lados
- Quem recebeu, clicou, digitou e foi usado.
- O cabeçalho mostra se o remetente mentiu.
- Trocar a senha não basta, há sessões.
- Procure a regra que esconde respostas.
- Uma barreira no meio corta o resto.

## missao-ransomware-simulado-e-recuperacao
- Cópia não testada é só esperança.
- Um arquivo-isca avisa cedo e barato.
- Escolha a cópia de antes do estrago.
- Prove com resumo criptográfico, não no olho.
- Cronometre: esse número vai para a diretoria.

## missao-a-web-o-servidor-e-o-dominio
- Cada sistema só viu um pedaço.
- Acerte os relógios antes de comparar.
- Siga a conta, não a máquina.
- Conta de serviço não abre sessão de gente.
- Cinco portas simples cortariam o caminho.

## missao-a-chave-de-nuvem-que-vazou
- Apagar o commit não traz a chave de volta.
- Desative primeiro, investigue em seguida.
- Procure o que a chave criou, não só leu.
- Olhe todas as regiões, até as vazias.
- O melhor conserto é não ter chave fixa.

## missao-capture-a-bandeira-do-codex
- Um arquivo Python monta tudo.
- São cinco perguntas, do fácil ao médio.
- Tudo é defesa: ler, comparar, decidir.
- O conferidor não revela a resposta.
- Travou por vinte minutos? Leia a dica.

## por-onde-comecar-sem-experiencia
- Segurança é a segunda camada de algo.
- O que você já sabe conta, dê nome a isso.
- Suporte, redes e desenvolvimento levam lá.
- Escolha uma área para os seis primeiros meses.
- Candidate-se antes de se sentir pronto.

## um-plano-de-estudos-de-doze-meses
- Poucas horas certas vencem muitas soltas.
- Três meses de base antes da ferramenta.
- Cada mês termina com algo pronto.
- Metade do tempo é fazer, não assistir.
- Semanas de folga já entram na conta.

## portfolio-laboratorio-relatorios-e-ctfs
- Três projetos bastam, se bem contados.
- Mostre o problema antes da ferramenta.
- Conte também o que deu errado.
- Nada de dado, alvo ou segredo real.
- A primeira tela do README decide.

## certificacoes-da-entrada-ao-avancado
- Certificação prova base, não experiência.
- Uma de entrada basta para começar.
- Some prova, estudo, câmbio e renovação.
- Leia as vagas da sua cidade antes de pagar.
- Confira a versão da prova no site oficial.

## ingles-comunidade-e-eventos-no-brasil
- Ler inglês técnico vem antes de falar.
- Duzentas palavras cobrem muita coisa.
- Evento bom para começar é o pequeno.
- Ajudar é o jeito mais fácil de entrar.
- Uma palestra curta abre muitas portas.

## curriculo-e-entrevista-tecnica
- Uma página, com verbo e resultado.
- Adapte as palavras a cada anúncio.
- Só escreva o que consegue explicar.
- Pense em voz alta na pergunta difícil.
- Você também está entrevistando a empresa.

## trabalhar-por-conta-propria
- Sem contrato e autorização, não comece.
- Venda um resultado, e não horas de medo.
- Preço inclui imposto, férias e silêncio.
- Consultoria não cabe no MEI.
- Guarde pouco dado do cliente, e apague.

## saude-mental-em-plantoes-e-incidentes
- Gente cansada erra mais, isso é técnico.
- Plantão é escala, não disponibilidade eterna.
- Conte quantas vezes o telefone acorda alguém.
- Incidente longo tem turno e hora de dormir.
- Pedir ajuda cedo é parte do trabalho.

## cheat-sheet-de-nmap-e-redes
- Só na sua rede, ou com autorização escrita.
- Aberta, fechada e filtrada são diferentes.
- Olhe por dentro e por fora, e compare.
- Guarde a varredura de hoje para amanhã.
- Nome, rota, porta e aplicação, nessa ordem.

## cheat-sheet-de-testes-em-aplicacoes-web
- Teste a sua aplicação, em ambiente de teste.
- Autorização primeiro, falha elegante depois.
- Pergunte ao servidor, nunca à tela.
- Cada achado vira um teste automático.
- O conserto na raiz vale mais que o filtro.

## cheat-sheet-de-linux-e-windows-para-investigacao
- Primeiro o que some, depois o que fica.
- Anote a hora de cada comando.
- Grave a saída em outro lugar.
- Compare com uma máquina saudável.
- Máquina invadida pode mentir para você.

## cheat-sheet-de-resposta-a-incidentes
- Respire, anote a hora, chame alguém.
- Conter vem antes de entender tudo.
- Isole da rede, não desligue da tomada.
- Uma pessoa decide, outra anota.
- O prazo da ANPD é de três dias úteis.

## cheat-sheet-de-cabecalhos-e-configuracoes-seguras
- Copie, entenda e só então aplique.
- CSP entra primeiro em modo de aviso.
- HSTS longo é difícil de desfazer.
- No SSH, teste antes de fechar a janela.
- Confira de fora, no ambiente real.

## portas-e-servicos-mais-comuns
- Para a internet, quase só 80 e 443.
- Banco de dados nunca fica exposto.
- Acesso remoto passa por VPN ou portal.
- O número é um costume, não uma garantia.
- Porta desconhecida merece um dono.

## eventos-do-windows-que-importam
- Muitos só aparecem se você ligar antes.
- O tipo de entrada muda o sentido do 4624.
- O 1102 quase nunca é inocente.
- Olhe a sequência, não o número solto.
- Guarde fora da máquina que gerou.

## glossario-de-ciberseguranca
- Uma frase por termo, sem jargão.
- Agrupado por assunto, não só por letra.
- O nome em inglês vem junto.
- Cada grupo leva aos artigos.
- Não entendeu? Pergunte, todo mundo pergunta.

## loja-com-devsecops
- A loja é nossa, roda só na nossa máquina, e as falhas foram plantadas por nós.
- Cada falha tem um teste, que falha antes da correção e passa depois.
- A esteira procura segredos, padrões perigosos e bibliotecas com falha conhecida.
- No fim, uma chave vaza de propósito, e medimos quanto tempo leva para conter.

## loja-com-devsecops-ameacas
- O modelo responde o que temos, o que pode dar errado, o que faremos e se funcionou.
- A linha mais importante do desenho separa o que veio de fora do que é nosso.
- Cada ameaça ganha uma defesa e um teste, ou uma decisão escrita de aceitar.
- O código segue o desenho: a borda desconfia, e o núcleo decide.

## loja-com-devsecops-entrada
- A busca vai ao banco por um lugar marcado, e nunca colada na pergunta.
- Texto de visitante vira texto na página, com os cinco sinais trocados.
- O nome da foto precisa caber numa lista estreita do que é permitido.
- O erro completo fica no diário, e o visitante recebe uma frase.

## loja-com-devsecops-identidade
- Cada pedido confere o dono, e pedido alheio responde o mesmo que pedido inexistente.
- Cinco senhas erradas fecham a porta por quinze minutos.
- O cookie da sessão fica fora do alcance do código da página.
- A chave que assina as sessões tem nome, e por isso pode ser trocada.

## loja-com-devsecops-esteira
- A primeira porta são os nossos testes, e as outras três são ferramentas.
- A regra de fábrica não conhecia o formato da nossa chave, e escrevemos uma.
- Dois padrões perigosos viraram regra, e o erro explica como corrigir.
- Bibliotecas são comparadas com a lista pública de falhas conhecidas.

## loja-com-devsecops-imagem
- A imagem base tinha treze falhas graves, e uma linha no Dockerfile as levou a zero.
- A lista do que há dentro é gerada e assinada junto.
- Uma etiqueta a mais na imagem já basta para a assinatura não valer.
- O contêiner roda sem poder nenhum e com o disco trancado.

## loja-com-devsecops-incidente
- A ordem é guardar a prova, entender, conter, recuperar e aprender.
- O diário mostrou uma ação de gerente sem nenhuma entrada antes dela.
- Trocar a chave derrubou a sessão falsa e também as verdadeiras, e isso foi escolhido.
- A troca de rotina mantém todo mundo dentro, e por isso pode ser frequente.

## loja-com-devsecops-testes-e-entrega
- Os mesmos dez testes rodam contra as duas versões da loja.
- O teste sobe a loja na própria máquina e não sabe apontar para outro lugar.
- A defesa quase não pesa nas páginas, e o que pesa na entrada é a senha lenta, de propósito.
- Falha nova encontrada vira teste antes de virar correção.
