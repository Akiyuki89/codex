## o-que-e-nuvem-na-aws
- Nuvem é computador de verdade, em um prédio de verdade, alugado por segundo.
- O que muda é pedir por um programa e receber em minutos.
- Ela troca compra antecipada por conta mensal.
- A nuvem facilita crescer, e também facilita gastar.

## iaas-paas-e-saas-na-aws
- IaaS entrega máquina; PaaS entrega lugar para o código; SaaS entrega o programa pronto.
- Quanto mais pronto, menos trabalho e menos escolha.
- A maior parte da AWS fica no meio, com serviços gerenciados.
- O mesmo sistema costuma misturar os três.

## pagar-pelo-uso-na-aws
- Quase toda conta soma tempo, espaço, pedidos e tráfego.
- Ligado e parado cobra igual; só o serverless zera sem uso.
- Entrar na AWS é de graça; sair para a internet é cobrado.
- O preço muda por região, e São Paulo é das mais caras.

## o-que-e-a-aws
- A AWS é a empresa de nuvem da Amazon.
- São mais de 200 serviços; você vai usar uma dúzia.
- Tudo é uma API: console, CLI e código chamam a mesma coisa.
- Os serviços são peças separadas que você combina.

## como-a-nuvem-nasceu
- Cada etapa nasceu de um desperdício da etapa anterior.
- A virtualização permitiu fatiar uma máquina entre vários donos.
- S3 e EC2, em 2006, transformaram servidor em chamada de API.
- As etapas antigas continuam em uso, e com razão.

## nuvem-publica-privada-e-hibrida-na-aws
- Pública é dividir o prédio; não é deixar os dados à vista.
- Privada é ter a estrutura só para uma empresa.
- Híbrida liga as duas, por lei, latência ou transição.
- Multicloud custa caro e precisa de um motivo escrito.

## quando-a-nuvem-nao-compensa-na-aws
- Uso constante e previsível é onde a nuvem perde em preço.
- Muito tráfego de saída pesa mais que as máquinas.
- Site pequeno cabe em uma hospedagem de preço fixo.
- A conta honesta inclui o salário de quem cuida.

## regioes-da-aws
- Cada região funciona sozinha: se uma cai, as outras seguem.
- O dado não sai da região sem você mandar.
- São Paulo é sa-east-1 e tem três zonas.
- Preço e lista de serviços mudam de uma para outra.

## zonas-de-disponibilidade-na-aws
- Uma zona é um ou mais prédios com energia e rede próprias.
- Duas máquinas na mesma zona podem cair juntas.
- A letra da zona muda de conta para conta; o ID não muda.
- Três zonas é o padrão para produção.

## edge-locations-e-local-zones-na-aws
- Edge location guarda cópias e recebe visitas; não roda o seu sistema inteiro.
- O CloudFront, o Route 53 e o WAF trabalham ali.
- Local Zone tem máquinas de verdade em cidades sem região.
- Escolha a borda para conteúdo; Local Zone, para latência de milissegundos.

## como-escolher-a-regiao-na-aws
- A ordem é lei, distância, serviço disponível e preço.
- Para cliente no Brasil, comece por São Paulo.
- A Virgínia é mais barata e mais longe.
- Mudar de região depois dá trabalho: escolha com calma.

## servicos-globais-regionais-e-zonais-na-aws
- Zonal cai com a zona; regional aguenta a perda de uma.
- Global não quer dizer que existe em todo lugar.
- O nome do bucket é mundial, e os arquivos moram em uma região.
- A administração de vários serviços globais fica na Virgínia.

## dentro-de-um-datacenter-da-aws
- Energia tem rede, bateria e gerador, nessa ordem.
- O desafio diário é tirar o calor das máquinas.
- Disco nunca sai inteiro do prédio.
- Peça quebra todo dia, e o sistema conta com isso.

## latencia-entre-regioes-e-azs-na-aws
- Dentro da zona, menos de um milissegundo; entre zonas, poucos.
- Entre continentes, a velocidade da luz cobra dezenas de milissegundos.
- O que mata é repetir a viagem: conte as idas e voltas.
- Meça do lugar do seu cliente, e não do seu escritório.

## o-que-a-aws-cuida-e-o-que-voce-cuida
- Prédio, máquina física e rede entre eles são da AWS.
- Dados, permissões e configuração são sempre seus.
- Quase todo vazamento vem do lado do cliente.
- A certificação da AWS não certifica o seu sistema.

## como-a-divisao-muda-por-servico-na-aws
- No EC2, tudo acima da máquina física é seu.
- No Fargate e na Lambda, o sistema operacional sai da sua lista.
- No banco gerenciado, a cópia é dela, e testar a volta é seu.
- Dependência vulnerável no seu código é sempre sua.

## os-seis-pilares-na-aws
- Operação, segurança, confiabilidade, desempenho, custo e sustentabilidade.
- Os pilares brigam entre si: melhorar um custa em outro.
- Segurança e operação não entram em troca.
- O framework dá perguntas, e não uma arquitetura pronta.

## fazer-uma-revisao-da-arquitetura-na-aws
- Revise um sistema por vez, com quem cuida dele.
- A ferramenta é gratuita e guarda as respostas.
- O resultado é uma lista curta com dono e data.
- Repita a cada seis meses ou antes de uma mudança grande.

## os-30-servicos-da-aws-mais-usados
- Dez serviços sustentam quase todo sistema.
- Outros vinte entram quando aparece a necessidade.
- Aprenda pelo problema, e não pela lista.
- Permissão e rede vêm antes de qualquer serviço vistoso.

## o-caminho-de-estudo-desta-trilha-na-aws
- Todo mundo começa por conta, permissão, rede e custo.
- Depois escolha: programar, operar ou projetar.
- Construa algo pequeno a cada módulo.
- Os projetos reais juntam tudo, e é neles que se aprende.

## ler-a-documentacao-da-aws-sem-se-perder
- Cada serviço tem guia do usuário, referência da API e referência da CLI.
- Limites, preços e permissões ficam em páginas separadas.
- A versão em inglês é a que está em dia.
- Confira a data: tutorial velho é a maior armadilha.

## glossario-da-aws
- As siglas se repetem: aprenda vinte e leia quase tudo.
- Conta, região e zona dizem onde; IAM e ARN dizem quem e o quê.
- Role, policy e principal são a base da segurança.
- Use Ctrl+F nesta página quando travar em uma palavra.

## criar-a-conta-na-aws
- A conta é um cofre separado: recursos, pessoas e fatura ficam dentro dela.
- No plano gratuito você não é cobrado, e ele acaba em 6 meses ou quando o crédito termina.
- Use um e-mail que não dependa de uma pessoa só.
- Ligue a segunda etapa de login antes de criar qualquer coisa.

## usuario-root-e-mfa-na-aws
- O root é o e-mail que abriu a conta, e pode tudo, até fechá-la.
- Nenhuma política do IAM limita o root da própria conta.
- A segunda etapa de login é obrigatória e aceita até oito dispositivos.
- Nunca crie chave de acesso para o root.

## primeiro-acesso-de-administrador-na-aws
- Cada pessoa tem o próprio acesso; ninguém divide senha.
- O IAM Identity Center é o caminho recomendado para pessoas.
- aws login e aws sso login dão credencial que vence sozinha.
- Chave fixa no computador ficou para casos sem outra saída.

## alertas-de-custo-com-aws-budgets
- Crie o orçamento no primeiro dia, antes do primeiro servidor.
- Avise pelo gasto real e também pela previsão do mês.
- O Budgets avisa; por padrão, ele não desliga nada.
- Os dados de custo chegam com horas de atraso.

## nivel-gratuito-o-que-esta-incluido-na-aws
- Conta nova recebe US$ 100 e pode ganhar mais US$ 100 cumprindo tarefas.
- Mais de 30 serviços têm uma cota mensal gratuita que não vence.
- Gratuito tem limite: passou, cobra (no plano pago).
- NAT Gateway, IPv4 público e balanceador são os sustos mais comuns.

## conhecer-o-console-na-aws
- A busca no alto é mais rápida que qualquer menu.
- Recurso sumiu? Quase sempre é a região errada.
- Cada clique no console é uma chamada de API por baixo.
- Aprenda no console, crie de verdade com código.

## arn-o-endereco-de-cada-recurso-na-aws
- O ARN tem seis partes separadas por dois-pontos.
- Serviços globais deixam região ou conta em branco.
- Em política, o asterisco no fim muda tudo.
- Bucket e objetos do bucket são ARNs diferentes.

## o-primeiro-arquivo-no-s3
- Bucket é a caixa; objeto é o arquivo com nome completo.
- O nome do bucket é único no mundo inteiro.
- Pasta não existe: é parte do nome do arquivo.
- Todo bucket nasce privado e criptografado.

## o-primeiro-servidor-no-ar-na-aws
- Imagem, tamanho, rede e porta: as quatro escolhas.
- User data é o script que roda no primeiro ligar.
- Sem porta aberta no security group, ninguém entra.
- Parar não zera a conta: o disco continua cobrando.

## a-primeira-funcao-sem-servidor-na-aws
- Você entrega o código; a AWS liga a máquina só na hora do pedido.
- A função precisa de um papel do IAM que diga o que ela pode.
- Tudo o que ela escreve na tela vai para o CloudWatch Logs.
- Sem chamada, sem cobrança de processamento.

## apagar-tudo-e-conferir-que-nao-sobrou-custo-na-aws
- Etiquete tudo o que criar, e a faxina vira uma busca.
- Apague de fora para dentro: balanceador, servidor, disco, rede.
- Os esquecidos são disco solto, IP parado, snapshot e NAT.
- Confira em todas as regiões e olhe a fatura dois dias depois.

## emular-a-aws-no-computador-com-moto-e-localstack
- O emulador fala a mesma língua da API da AWS.
- A variável AWS_ENDPOINT_URL aponta a CLI e os SDKs para ele.
- O Moto é leve e sobe em segundos; o LocalStack executa funções Lambda.
- Use sempre credenciais inventadas no emulador.

## o-que-o-emulador-nao-mostra-na-aws
- Permissão costuma passar no emulador e falhar na AWS.
- Não há rede, latência, queda nem limite de verdade.
- Recurso aparece na lista e pode não existir.
- Teste em camadas: memória, emulador e uma conta de testes.

## o-que-sao-as-cotas-na-aws
- Cota é um teto por conta e por região.
- Umas sobem com um pedido; outras são fixas e mudam o seu projeto.
- Conta nova começa com tetos baixos.
- Ponha alarme em 80% da cota que o seu sistema usa.

## pedir-aumento-de-limite-na-aws
- Peça pelo Service Quotas; o que não estiver lá, pelo suporte.
- Aumento pequeno costuma sair sozinho; grande passa por uma pessoa.
- Conte o caso com números: quanto usa, quanto vai usar e quando.
- Modelo de pedido salvo vale para toda conta nova da organização.

## planos-de-suporte-na-aws
- O plano Basic é gratuito e cobre conta, fatura e limites.
- Falar com um engenheiro sobre problema técnico exige plano pago.
- A gravidade do chamado define o tempo de resposta.
- Um bom chamado traz horário, região, identificador e o que já foi testado.

## a-chave-vazou-o-que-fazer-na-primeira-hora-na-aws
- Desative a chave primeiro; entender como vazou fica para depois.
- Apagar o arquivo do repositório não resolve: robôs leem em segundos.
- Credencial temporária criada com a chave continua valendo.
- Procure em todas as regiões o que foi criado.

## a-fatura-assustou-como-agir-na-aws
- Olhe por serviço, depois por tipo de uso e por dia.
- Estanque antes de otimizar.
- Um engano pode render crédito se você pedir cedo e mostrar a correção.
- Descubra por que nenhum alerta tocou.

## usuarios-grupos-e-papeis-na-aws
- Usuário é uma identidade fixa, com senha ou chave que não vence sozinha.
- Grupo junta usuários para receberem as mesmas permissões.
- Papel não tem senha: quem pode assumi-lo recebe uma credencial que vence.
- Hoje, pessoas entram pelo Identity Center, e programas usam papéis.

## anatomia-de-uma-politica-em-json-na-aws
- Cada frase da política diz efeito, ação, recurso e condição.
- Version é a data da linguagem, e não a data de hoje.
- Listar um bucket e ler os arquivos dele pedem recursos diferentes.
- NotAction com Allow libera tudo o que você esqueceu de citar.

## politicas-de-identidade-e-de-recurso-na-aws
- A de identidade fica no usuário, grupo ou papel, e diz o que ele pode.
- A de recurso fica no bucket, fila ou chave, e diz quem entra.
- Na mesma conta, uma das duas permitindo já resolve.
- Entre contas diferentes, as duas precisam permitir.

## condicoes-do-iam
- Condition compara dados do pedido: região, IP, etiqueta, horário, MFA.
- Chaves diferentes somam com E; valores da mesma chave somam com OU.
- Chave ausente reprova as comparações positivas e aprova as negativas.
- IfExists quer dizer: se a informação vier, confira; se não vier, aceite.

## permissions-boundaries-na-aws
- O limite é um teto: ele não dá permissão nenhuma.
- Vale o que está no limite e também na política da identidade.
- Serve para deixar a equipe criar papéis sem virar administradora.
- Sem a condição que obriga o limite, a delegação tem um furo.

## como-a-aws-decide-permitir-ou-negar
- Tudo começa negado.
- Um Deny explícito, em qualquer política, encerra a conversa.
- SCP, RCP, limite e sessão são tetos: precisam deixar passar.
- No fim, alguém tem de dizer Allow.

## ler-e-corrigir-uma-politica-larga-demais-na-aws
- Leia primeiro o que o programa faz, e só depois a política.
- Troque ação por ação e recurso por recurso, nessa ordem.
- iam, sts, kms, secretsmanager e lambda com asterisco são as mais graves.
- Publique a versão nova mantendo a antiga pronta para voltar.

## iam-passrole-a-permissao-que-pouca-gente-entende
- PassRole é a permissão de entregar um papel a um serviço.
- Sem ela, criar a função funciona até a linha do papel, e falha.
- Com asterisco, quem publica código pode usar o papel mais forte da conta.
- Aponte o papel exato e o serviço que vai recebê-lo.

## aws-sts
- O STS entrega credenciais que param de funcionar na hora marcada.
- São três valores: chave, segredo e token de sessão.
- A sessão dura de 15 minutos a 12 horas; ao passar de papel em papel, no máximo 1 hora.
- Uma credencial emitida não se cancela: barra-se o papel com uma política.

## assumir-um-papel-em-outra-conta-na-aws
- A conta de destino cria o papel e diz em quem confia.
- A conta de origem dá permissão de assumir aquele papel.
- As duas metades são obrigatórias, e cada uma falha do seu jeito.
- O acesso termina apagando um papel, e não caçando chaves.

## o-problema-do-representante-confuso-e-o-external-id-na-aws
- O intermediário tem acesso a muitos clientes e pode confundir um com outro.
- O external ID é um código do fornecedor, único por cliente, conferido pelo papel.
- Quem gera o código é o fornecedor, e não você.
- Entre serviços da AWS, a proteção se chama aws:SourceArn e aws:SourceAccount.

## oidc-acesso-sem-chave-para-o-github-actions-na-aws
- O GitHub assina um token dizendo de qual repositório e branch veio o trabalho.
- A AWS confere a assinatura e compara o campo sub com a política do papel.
- Repositórios criados depois de 15 de julho de 2026 usam um sub com números.
- Um asterisco largo no sub abre a conta para outros repositórios.

## papeis-para-ec2-ecs-e-lambda
- O papel é ligado ao lugar onde o programa roda, e não ao código.
- No EC2, o papel entra dentro de um instance profile.
- No ECS há dois papéis: o que prepara a task e o que o seu código usa.
- O SDK acha e renova a credencial sozinho.

## service-linked-roles-e-papeis-de-servico-na-aws
- Papel de serviço é seu: você cria, edita e é responsável por ele.
- Service-linked role é do serviço: a AWS define as permissões e você não muda.
- Ele fica no caminho aws-service-role e começa por AWSServiceRoleFor.
- SCPs não atingem service-linked roles.

## aws-organizations
- Uma organização tem uma conta de gestão e várias contas-membro.
- A fatura é uma só, e os descontos por volume somam tudo.
- SCPs e serviços de segurança passam a valer para todas de uma vez.
- Na conta de gestão não se roda nada, porque SCP não a alcança.

## aws-control-tower
- O Control Tower monta contas, login, registros e regras seguindo um modelo.
- Os controles são de três tipos: impedir, detectar e barrar na criação.
- Não tem preço próprio, e os serviços que ele liga são cobrados.
- Desde a versão 4.0, dá para usar só os controles, sem a estrutura completa.

## varias-contas-por-que-separar-na-aws
- Entre contas, nada é permitido até alguém permitir dos dois lados.
- Separar por ambiente vem primeiro, e por sistema depois.
- A conta separa também as cotas e a fatura.
- O custo é de organização, e não de dinheiro: contas são gratuitas.

## unidades-organizacionais-ous-na-aws
- Uma OU agrupa contas que obedecem às mesmas regras.
- A política de cima vale para tudo o que está embaixo.
- Desenhe pela regra, e não pelo organograma da empresa.
- Mover uma conta de OU troca as regras dela na hora.

## landing-zone-a-fundacao-de-uma-empresa-na-aws
- É o conjunto de contas, acessos, registros, rede e regras de base.
- Ela se monta antes dos sistemas, porque depois custa muito mais.
- Comece pequena: três ou quatro contas e cinco decisões.
- Tudo em código, para que a décima conta nasça igual à primeira.

## criar-contas-automaticamente-na-aws
- A chamada que cria a conta é assíncrona: pede-se e acompanha-se.
- A conta nasce com um papel de administrador que a conta de gestão assume.
- O trabalho de verdade é o enxoval que vem depois da criação.
- Fechar conta tem limite mensal e 90 dias de espera.

## compartilhar-recursos-com-aws-ram
- O RAM empresta um recurso, e o dono continua sendo um só.
- O uso mais comum é emprestar sub-redes da conta de rede.
- Dentro da organização, não precisa de convite.
- O serviço não custa nada; o recurso emprestado é cobrado do dono.

## o-que-e-uma-scp
- A SCP define o máximo que uma conta pode fazer, e não concede nada.
- Ela vale para todos da conta-membro, inclusive administradores e root.
- Não alcança a conta de gestão nem os service-linked roles.
- Cada nível do caminho, da raiz até a conta, precisa permitir.

## escrever-a-primeira-scp
- Mantenha a FullAWSAccess e escreva só negações.
- Região, registros e saída da organização são as três primeiras.
- A de região precisa de exceção para os serviços globais.
- Teste em uma conta de ensaio, depois em uma OU, e só então na raiz.

## resource-control-policies-rcps-na-aws
- A SCP limita as suas identidades; a RCP limita os seus recursos.
- A RCP alcança pedidos de contas de fora, que a SCP não vê.
- Você só escreve negações; a permissão geral já vem pronta.
- Vale para uma lista de serviços, e não para todos.

## politicas-declarativas-na-aws
- Você declara o estado desejado, e o próprio serviço o mantém.
- Vale também para recursos novos do serviço que ainda nem existem.
- Alcança a conta de gestão e os service-linked roles, ao contrário da SCP.
- A mensagem de erro pode ser escrita por você.

## scp-e-iam-quem-vence
- Ninguém vence: as duas precisam concordar.
- A SCP nunca concede; o IAM nunca ultrapassa a SCP.
- Um Deny em qualquer uma encerra a discussão.
- Quando a SCP parece não funcionar, veja se é a conta de gestão.

## o-que-o-aws-config-registra
- O Config tira uma foto do recurso a cada mudança e guarda a sequência.
- CloudTrail diz quem fez; Config diz como ficou.
- Cobra por foto: recurso que muda muito pesa na fatura.
- Não impede nada, só registra e compara com regras.

## regras-gerenciadas-e-proprias-na-aws
- Regra gerenciada vem pronta; você só escolhe os parâmetros.
- Regra própria é escrita em Guard ou em uma Lambda.
- O resultado é um de três: conforme, não conforme ou não se aplica.
- Pacotes de conformidade instalam dezenas de regras de uma vez.

## correcao-automatica-na-aws
- Há dois caminhos: remediação do Config com SSM, ou EventBridge com Lambda.
- Comece só avisando, passe ao botão, e só depois ao automático.
- O conserto deve ser estreito, repetível sem dano e deixar rastro.
- Se o Terraform recria o erro, o conserto é no Terraform.

## barrar-antes-de-criar-controles-proativos-na-aws
- Detectar acha depois; o controle proativo recusa antes.
- CloudFormation Hooks avaliam a criação feita por CloudFormation, CDK, SAM e Cloud Control.
- Terraform comum e console passam por fora dos hooks.
- Desde novembro de 2026 há controles prontos da AWS, ligados em modo de aviso.

## menor-privilegio-na-pratica-na-aws
- Ninguém acerta a permissão justa de primeira; chega-se a ela medindo.
- Comece folgado em testes, leia o uso real e aperte antes da produção.
- Aperte primeiro o que apaga, o que abre para fora e o que mexe no IAM.
- Uma permissão sem uso há meses é risco sem contrapartida.

## iam-access-analyzer
- Aponta recursos abertos para fora da conta ou da organização.
- Não espia acessos: prova, lendo a política, quem conseguiria entrar.
- Valida políticas e compara a nova com a antiga no pipeline.
- Acesso externo é gratuito; acesso não usado e interno são pagos.

## controle-por-etiquetas-abac-na-aws
- A regra compara a etiqueta da pessoa com a do recurso.
- Equipe nova ou recurso novo não exige política nova.
- Quem pode trocar etiqueta pode trocar de dono: proteja-as.
- Nem toda ação aceita condição por etiqueta.

## conta-de-emergencia-break-glass-na-aws
- É um segundo caminho, independente do login normal.
- Não depende do provedor de identidade nem do Identity Center.
- Usar é permitido; usar em silêncio, não.
- Treine duas vezes por ano, ou ele não vai funcionar.

## testar-politicas-antes-de-publicar-na-aws
- Política é código: erra, e pode ser testada como código.
- Primeiro a escrita, depois a decisão, depois a conta de ensaio.
- Teste o que deve passar e, com mais cuidado, o que não deve.
- O simulador ajuda, e tem limites conhecidos.

## mapa-de-contas-e-ous-na-aws
- Uma folha de consulta: três tamanhos de empresa, três mapas.
- Toda OU existe porque uma regra diferente vale nela.
- Dados e serviços têm conta certa; a de gestão fica vazia.
- O mapa escrito só vale se um programa o compara com a realidade.

## caminho-de-uma-permissao-passo-a-passo-na-aws
- Um pedido atravessa identidade, tetos, concessão, recurso, rede e chave.
- Cada porta tem uma mensagem própria quando recusa.
- Abrir uma por uma evita o remendo de dar administrador.
- Fechar uma por uma mostra que nenhuma delas é enfeite.

## user-pools-cadastro-e-login-no-cognito
- Um user pool guarda os clientes do seu site: e-mail, senha e dados.
- Ao entrar, o cliente recebe três tokens assinados.
- Ele é para clientes; funcionários entram pelo Identity Center.
- Algumas escolhas da criação não mudam depois.

## identity-pools-no-cognito
- User pool diz quem é; identity pool empresta credencial da AWS.
- Serve quando o aplicativo fala direto com S3, DynamoDB ou IoT.
- A política usa o código da pessoa para prender cada uma na sua pasta.
- Com uma API no meio, você provavelmente não precisa dele.

## login-social-e-mfa-no-cognito
- O Cognito fala com Google, Apple e empresas, e entrega sempre os mesmos tokens.
- Cadastro por senha e por Google com o mesmo e-mail viram duas contas.
- Prefira aplicativo de código ou passkey; SMS custa e é o mais fraco.
- O MFA do Cognito vale só para quem entra pelo próprio Cognito.

## validar-o-token-na-api-no-cognito
- Confira assinatura, emissor, prazo, tipo e cliente, sempre os cinco.
- A chave pública vem de um endereço do próprio user pool, e fica em memória.
- Use o access token na API, e não o de identidade.
- Token válido diz quem é, e não o que pode: isso é outra conferência.

## passkeys-e-login-sem-senha-no-cognito
- O Cognito aceita passkey e código por e-mail ou SMS como primeiro fator.
- Exige o plano Essentials ou Plus.
- O domínio registrado na passkey não se muda depois: escolha bem.
- Passkey só se cadastra com a pessoa já dentro.

## personalizar-o-cognito-com-gatilhos
- O Cognito chama uma Lambda sua em pontos fixos do caminho.
- Ela recebe um evento, muda a resposta e o devolve inteiro.
- Tem 5 segundos para responder, e erro nela impede o login.
- Serve para barrar, acrescentar dados ao token e migrar usuários.

## um-login-para-todas-as-contas-no-identity-center
- Funcionário entra uma vez e escolhe a conta e o papel em um portal.
- As pessoas vêm do diretório da empresa ou de uma lista própria.
- Por baixo, ele cria papéis comuns do IAM em cada conta.
- Saiu da empresa? Desliga-se em um lugar, e cai em todas.

## conjuntos-de-permissoes-no-identity-center
- Um conjunto é um modelo; cada conta recebe a sua cópia como papel.
- Ele junta políticas da AWS, políticas suas, uma embutida e um limite.
- Mudou o conjunto? É preciso reaplicar nas contas.
- Poucos conjuntos, com nome do trabalho, e não da pessoa.

## identity-center-na-aws-cli
- Um login no navegador vale para todos os perfis da mesma sessão.
- O arquivo de configuração não tem segredo e pode ir para o repositório da equipe.
- Programas que usam os SDKs atuais leem o mesmo perfil.
- Quando vencer, um comando renova.

## chaves-gerenciadas-pela-aws-e-por-voce
- O KMS guarda chaves que nunca saem dele; você pede que ele as use.
- Quase tudo na AWS já é cifrado, com ou sem chave sua.
- A chave sua serve para controlar, auditar, compartilhar e destruir.
- Cada chave sua custa por mês; as outras, não.

## criptografia-de-envelope-no-kms
- O arquivo é cifrado no seu computador com uma chave descartável.
- O KMS cifra só a chave, que é pequena, e ela viaja junto do arquivo.
- Para abrir, pede-se ao KMS que abra a chave, e então o arquivo.
- É assim que S3, EBS e os outros fazem por dentro.

## politicas-e-rotacao-de-chaves-no-kms
- Sem a política da chave, nenhuma política do IAM funciona sobre ela.
- Separe quem administra a chave de quem a usa.
- Rotação troca o material e guarda os antigos; nada é recifrado.
- Rotação não conserta vazamento.

## criptografia-em-cada-servico-da-aws
- Em repouso protege o disco; em trânsito, o caminho.
- S3, DynamoDB, SQS, Lambda e logs já nascem cifrados.
- EBS, RDS e EFS pedem uma decisão na criação.
- A dor clássica é cifrar depois o que nasceu aberto.

## cloudhsm-e-chaves-fora-da-aws
- O KMS comum já usa equipamento dedicado a guardar chaves.
- Importar material, CloudHSM e chave externa dão mais controle e mais trabalho.
- Com chave externa, se o seu equipamento cair, o dado da AWS fica fechado.
- Quase sempre quem pede isso é um contrato ou uma norma.

## aws-secrets-manager
- O programa pede a senha na hora, com o papel dele, e ela não fica no código.
- Cada mudança vira uma versão; a anterior continua acessível.
- Guarde em memória por alguns minutos: a conta e a velocidade agradecem.
- US$ 0,40 por segredo ao mês, mais os pedidos.

## parameter-store-na-aws
- Guarda valores pequenos em caminhos, como arquivos em pastas.
- O tipo padrão é gratuito, até 10.000 parâmetros de 4 KB.
- SecureString cifra o valor; os outros tipos, não.
- Leia tudo ao ligar; 40 leituras por segundo acabam rápido.

## secrets-manager-ou-parameter-store
- Os dois cifram com o KMS e obedecem ao IAM: a segurança é parecida.
- O Secrets Manager cobra para trocar senhas, replicar e gerar.
- O Parameter Store é gratuito, e ótimo para configuração.
- Usar os dois juntos é comum, e o programa pode ler tudo por uma porta só.

## rotacao-automatica-de-senhas-na-aws
- A troca tem quatro passos: criar, aplicar, testar e só então valer.
- Bancos da AWS e dezenas de parceiros trocam sem código seu.
- Com dois usuários alternados, nenhum programa fica sem acesso.
- Teste a troca em testes, com o sistema rodando.

## aws-waf
- Examina pedidos HTTP no CloudFront, no ALB, no API Gateway e em outros.
- As regras são lidas em ordem, e a primeira que decide encerra.
- Comece contando, sem bloquear, e leia os registros.
- O preço muda em 1º de fevereiro de 2027: passa a ser por recurso protegido.

## aws-shield
- O Standard é gratuito, automático e cobre ataques de rede.
- O Advanced custa US$ 3.000 por mês por organização, com um ano de contrato.
- A defesa principal é a arquitetura: borda na frente, origem escondida.
- Ataque também vira fatura: ponha teto na escala e alarme no custo.

## regras-gerenciadas-e-limite-de-requisicoes-na-aws
- As regras gerenciadas cobrem os golpes conhecidos e se atualizam sozinhas.
- Ponha exceção em uma regra, e nunca no grupo inteiro.
- O limite conta pedidos por endereço em uma janela de 1 a 10 minutos.
- Páginas caras e de login merecem um limite próprio, mais baixo.

## robos-cadastro-falso-e-roubo-de-conta-na-aws
- Nem todo robô é ruim: buscadores e monitores precisam passar.
- Muitas contas tentadas de um mesmo lugar é o sinal do roubo de conta.
- Challenge testa o navegador sem incomodar; CAPTCHA incomoda.
- A melhor defesa da conta é não depender só da senha.

## amazon-guardduty
- Lê registros que já existem; não instala nada e não deixa o sistema mais lento.
- Entrega achados com tipo, gravidade e recurso atingido.
- Não bloqueia: sem alguém avisado, o achado dorme na tela.
- Liga-se em todas as regiões, até nas que você não usa.

## amazon-inspector
- Procura falhas conhecidas em máquinas, imagens de contêiner e funções.
- Refaz a conta sozinho quando uma falha nova é publicada.
- A nota leva em conta se a máquina é alcançável e se há ataque em uso.
- Mil achados costumam ter dez consertos.

## amazon-macie
- Examina objetos do S3 atrás de CPF, cartão, senha e chave.
- Mostra também bucket público, sem criptografia ou compartilhado.
- A amostragem automática é o jeito barato de começar.
- Achar é metade: a outra é apagar, mover ou proteger.

## aws-security-hub-cspm
- Roda centenas de checagens de configuração e dá uma nota.
- Junta achados de GuardDuty, Inspector, Macie e dos seus programas.
- Usa as fotos do AWS Config: sem ele, não há checagem.
- São dois serviços de nome parecido: o CSPM e o novo Security Hub.

## amazon-detective-e-security-lake
- O Detective mostra a ligação entre pessoas, papéis, máquinas e endereços.
- O Security Lake junta registros de várias fontes em um formato só.
- Nenhum dos dois detecta: eles servem depois do alerta.
- Em conta pequena, CloudTrail e Athena resolvem.

## responder-a-um-alerta-na-aws
- Conter vem antes de entender tudo, e guardar a prova vem antes de limpar.
- Isolar não é desligar: desligar apaga a memória.
- Cada tipo de alerta tem o seu roteiro, escrito antes.
- Anote a hora de tudo, desde o primeiro minuto.

## perimetro-de-dados-identidade-recurso-e-rede-na-aws
- São três cercas: quem pede, o que é pedido e de onde.
- SCP, RCP e política do endpoint cuidam de um lado cada uma.
- Uma credencial roubada fora da sua rede deixa de servir.
- Serviços da AWS e parceiros precisam de exceções escritas.

## zero-trust-na-aws-com-verified-access
- Cada pedido é conferido: quem é, em que aparelho, para qual sistema.
- Dispensa VPN para sistemas web internos.
- A regra é escrita em Cedar, e sem regra nada passa.
- O preço é por sistema e por hora: some antes de ligar trinta.

## certificados-privados-e-mtls-na-aws
- No mTLS, os dois lados mostram certificado, e não só o servidor.
- O Private CA emite e revoga certificados só da sua empresa.
- ALB, API Gateway e CloudFront sabem conferir o do cliente.
- O preço fixo é alto: veja se um arquivo de CA seu já resolve.

## lista-de-seguranca-para-uma-conta-nova-na-aws
- Comece pelo root: MFA, sem chave, e guardado.
- Quase tudo do primeiro dia é gratuito.
- Alguns ajustes são por região e precisam ser repetidos.
- Lista feita uma vez envelhece: confira por programa.

## o-que-e-uma-rede-na-nuvem-na-aws
- Rede é o combinado de endereços e caminhos que deixa um computador falar com outro.
- Na nuvem, os cabos são da AWS e o desenho é seu: endereços, divisões, portas e saídas.
- O isolamento é feito pelo servidor físico, que embrulha cada pacote com a etiqueta da sua rede.
- A rede em si não custa nada. NAT, endereço público, balanceador e tráfego custam.

## enderecos-ip-e-cidr-na-aws
- CIDR é um endereço seguido de uma barra e um número: 10.0.0.0/16.
- O número diz quantos bits ficam parados. Quanto maior o número, menor a faixa.
- Na AWS, a faixa de uma rede vai de /28 (16 endereços) a /16 (65.536).
- Em cada sub-rede, cinco endereços são da AWS. Num /24 sobram 251.

## o-que-e-uma-vpc
- VPC é uma rede particular, dentro de uma região, com a faixa de endereços que você escolher.
- Ela atravessa todas as zonas da região. As sub-redes ficam cada uma em uma zona.
- Nasce fechada: sem portão, nada entra e nada sai para a internet.
- Duas VPCs não se enxergam, nem na mesma conta, até que você as ligue.

## sub-redes-publicas-e-privadas-na-aws
- Sub-rede é um pedaço da faixa da VPC, preso a uma zona de disponibilidade.
- Pública é a que tem rota para o Internet Gateway. Não existe um botão público.
- Na pública ficam o balanceador e o NAT. Programas e bancos ficam nas privadas.
- Use três camadas em três zonas: pública, aplicação e dados.

## tabelas-de-rotas-na-aws
- Cada linha diz: para tal faixa, vá por tal caminho.
- Quando duas linhas servem, vence a mais específica, a de barra maior.
- A linha local, que liga a rede inteira por dentro, existe sempre.
- Sub-rede sem tabela própria usa a principal. Deixe a principal sem saída.

## passo-a-passo-vpc-com-3-azs
- Três camadas (pública, aplicação, dados) em três zonas dão nove sub-redes.
- Cada zona tem o seu NAT e a sua tabela de rotas, para uma queda não levar as outras.
- O endpoint do S3 é de graça e tira o tráfego dele do NAT.
- Em teste, um NAT só corta a maior parte da conta. É uma variável no código.

## planejar-os-enderecos-na-aws
- A faixa da rede não muda depois. O plano vem antes da primeira VPC.
- Um /16 para cada rede, sem repetir em nenhuma conta, região ou escritório.
- Dentro dela, sub-redes de aplicação grandes, públicas e de dados pequenas, e metade vazia.
- Quem gasta endereço é contêiner, função em rede, balanceador e endpoint.

## interfaces-de-rede-eni-na-aws
- ENI é uma placa de rede virtual: endereço privado, endereço público, MAC e security groups.
- Os filtros ficam na ENI, e não no servidor.
- Ela pode sair de um servidor e entrar em outro, na mesma zona, levando o endereço.
- Balanceador, Lambda em rede, RDS e endpoints criam ENIs na sua sub-rede.

## o-caminho-de-um-pacote-dentro-da-vpc
- Na ida: filtro da placa, filtro da sub-rede, rota, filtro da outra sub-rede, filtro da outra placa.
- Na mesma sub-rede, o filtro da sub-rede não é consultado.
- A volta passa de novo pela ACL e pela rota, mas o security group já a libera.
- Timeout é pacote barrado no caminho. Connection refused é pacote que chegou.

## internet-gateway-na-aws
- É a peça que liga a VPC à internet, nos dois sentidos.
- Um por VPC, de graça, sem limite de banda e sem zona.
- Só funciona para quem tem endereço público. Ele troca público por privado, um para um.
- Ligar o portão não abre nada: ainda faltam a rota, o endereço e o filtro.

## nat-gateway-na-aws
- Deixa servidores privados começarem conversas com a internet, sem aceitar visitas.
- Cobra por hora ligado e por GB que passa. Em São Paulo, US$ 0,093 em cada um.
- Um por zona, ou um regional, que se espalha sozinho pelas zonas em uso.
- Antes de criar o segundo, ponha endpoints de S3 e DynamoDB, que são de graça.

## elastic-ip-na-aws
- É um endereço IPv4 público que não muda quando o servidor é parado ou trocado.
- Todo IPv4 público custa US$ 0,005 por hora, em uso ou não: perto de US$ 3,65 por mês.
- O limite inicial é de cinco por região.
- Para site e API, aponte um nome para o balanceador. Endereço fixo é para quem exige lista de liberação.

## ipv6-e-egress-only-gateway-na-aws
- IPv6 tem endereços de sobra. Na AWS, a VPC ganha um /56 e cada sub-rede um /64, de graça.
- Todo endereço IPv6 comum é alcançável pela internet, se houver rota e filtro aberto.
- O egress-only gateway deixa sair e não deixa entrar. Não cobra hora nem GB.
- Filtro e rota de IPv6 são separados dos de IPv4. Esquecer um deles é o erro comum.

## security-groups-e-network-acls-na-aws
- Security group fica na placa, só tem regras de permitir e libera a resposta sozinho.
- Network ACL fica na sub-rede, tem permitir e negar, em ordem, e esquece a conversa.
- Nas regras, cite outro security group em vez de endereços.
- Deixe a ACL aberta e trabalhe com os grupos. Use a ACL para bloquear.

## aws-network-firewall
- Olha dentro do tráfego: nome do site, protocolo e assinaturas de ataque conhecidas.
- O uso mais comum é dizer para quais domínios os servidores podem sair.
- Fica em sub-redes próprias, e as rotas mandam o tráfego passar por ele.
- É caro para sistema pequeno. O DNS Firewall cobre boa parte por centavos.

## vpc-flow-logs
- Anota origem, destino, portas, bytes e se passou ou foi barrado.
- Não guarda o conteúdo da conversa.
- Serve para três perguntas: quem foi barrado, quem gasta banda e quem andou onde não devia.
- Paga-se pelo volume. Mande para o S3, filtre e defina um prazo.

## descobrir-por-que-nao-conecta-reachability-analyzer-na-aws
- Você diz origem, destino e porta. Ele responde se há caminho e, se não, quem bloqueia.
- Ele raciocina sobre a configuração, e não manda tráfego nenhum.
- Cada análise custa US$ 0,10.
- Antes dele, quatro testes gratuitos resolvem a maioria dos casos.

## gateway-endpoints-na-aws
- É uma linha na tabela de rotas que leva ao S3 ou ao DynamoDB por dentro da AWS.
- Não custa nada, nem por hora nem por GB.
- Só existe para esses dois serviços e só vale dentro da própria VPC.
- É a primeira coisa a fazer numa VPC com NAT.

## interface-endpoints-na-aws
- É uma ENI na sua sub-rede com endereço interno, que leva a um serviço da AWS.
- Com DNS privado ligado, o programa não muda: o mesmo nome passa a dar um endereço interno.
- Custa US$ 0,021 por hora por zona, mais US$ 0,01 por GB, em São Paulo.
- Poucos endpoints saem mais baratos que o NAT. Dez deles, não.

## aws-privatelink
- Quem oferece publica um serviço. Quem consome cria uma placa na própria rede.
- As redes não se ligam: só aquele serviço atravessa, e num sentido só.
- Funciona entre contas e com faixas de endereços repetidas.
- É a tecnologia por trás dos interface endpoints da AWS.

## vpc-peering
- Liga duas VPCs, da mesma conta ou não, da mesma região ou não.
- Não cobra por hora. Só o tráfego entre zonas ou regiões.
- Não é transitivo: se A fala com B e B com C, A não fala com C.
- As faixas de endereços não podem se sobrepor.

## aws-transit-gateway
- Cada rede se liga uma vez ao centro, em vez de se ligar a todas as outras.
- Aceita VPCs, VPN, Direct Connect e outros Transit Gateways.
- Tem tabelas de rotas próprias: é nelas que se separa produção de teste.
- Cobra por ligação, por hora, e por GB. Em São Paulo, US$ 0,09 e US$ 0,02.

## vpc-peering-ou-transit-gateway
- Peering não cobra por hora, e cresce mal: o número de ligações explode.
- Transit Gateway cobra por ligação e por GB, e cresce em linha reta.
- Até três ou quatro redes, peering. De cinco em diante, ou com VPN, o centro.
- Dá para usar os dois: o centro para tudo, e peering no par que troca muitos dados.

## amazon-vpc-lattice
- Um serviço chama outro pelo nome, mesmo que estejam em redes e contas diferentes.
- Não precisa de rota, peering nem de faixas de endereços diferentes.
- Cada chamada pode ser assinada e conferida pelo IAM.
- Cobra por serviço, por hora, por GB e por pedido acima do incluído.

## rede-global-com-aws-cloud-wan
- É a evolução do Transit Gateway para muitas regiões.
- Você escreve uma política, e a AWS monta os roteadores e as ligações.
- Segmentos separam ambientes no mundo inteiro, como produção e teste.
- Só compensa com três regiões ou mais, ou muitos escritórios.

## aws-site-to-site-vpn
- Liga a rede do escritório à da AWS, por cima da internet comum.
- Cada conexão vem com dois túneis, em lugares diferentes. Configure os dois.
- Um túnel padrão passa até 1,25 Gbps.
- Custa US$ 0,05 por hora, mais a saída de dados.

## aws-direct-connect
- É uma ligação física que não passa pela internet.
- Ganha-se atraso estável e saída de dados mais barata.
- No Brasil, há pontos no Rio de Janeiro e em São Paulo.
- Leva semanas ou meses, não vem cifrado e um cabo só é um ponto único de falha.

## aws-client-vpn
- Cada pessoa instala um programa e entra na VPC pela internet, com conexão cifrada.
- Identifica por certificado, Active Directory ou pelo login único da empresa.
- Cobra por sub-rede ligada e por pessoa conectada, por hora.
- Para administrar servidor, o Session Manager costuma bastar e não cobra.

## amazon-route-53
- Faz três coisas: registra domínios, responde por eles e vigia destinos.
- Zona hospedada é a pasta com os registros de um domínio.
- Comprar o domínio e responder por ele são coisas separadas. Domínio .com.br se compra no Registro.br.
- Custa US$ 0,50 por zona por mês, mais as consultas.

## tipos-de-registro-e-alias-na-aws
- A dá um endereço, CNAME dá outro nome, MX diz para onde vai o e-mail, TXT prova posse.
- CNAME é proibido no domínio raiz, e balanceador da AWS só tem nome.
- O alias resolve: fica no raiz, segue o endereço sozinho e não cobra consulta.
- Alias só aponta para recursos da AWS ou registros da mesma zona.

## politicas-de-roteamento-na-aws
- O DNS pode escolher a resposta conforme quem pergunta.
- Peso divide o tráfego. Latência manda para a região mais rápida. Geolocalização obedece a país.
- Failover troca quando o principal cai. Multivalor devolve vários endereços saudáveis.
- A divisão é por resposta de DNS, e não por pedido. Nunca é exata.

## health-checks-e-troca-automatica-de-destino-na-aws
- Verificadores espalhados pelo mundo testam o seu endereço a cada 10 ou 30 segundos.
- Destino doente some das respostas de DNS, se outro registro puder assumir.
- O tempo total de troca é a detecção mais o TTL.
- Desde o fim de 2026, também testa endereços privados, dentro da VPC.

## dns-privado-e-resolver-na-aws
- Zona privada responde só para as VPCs que você ligar a ela.
- Toda VPC já tem um servidor de DNS no segundo endereço da faixa.
- Resolver endpoints deixam o escritório e a VPC perguntarem um ao outro.
- O DNS Firewall bloqueia nomes, e custa pouco.

## aws-certificate-manager
- Emite certificados públicos sem cobrar e instala em balanceador, CloudFront e API Gateway.
- Prove que o domínio é seu com um registro CNAME, e não o apague nunca.
- Para a CloudFront, o certificado tem de estar na Virgínia, us-east-1.
- Um curinga cobre um nível só: não vale para o domínio raiz nem para sub de sub.

## application-load-balancer-alb
- Recebe HTTP e HTTPS, termina o TLS e distribui os pedidos entre servidores saudáveis.
- Lê host, caminho e cabeçalhos: um balanceador atende vários sistemas.
- Precisa de sub-redes em duas zonas ou mais. Não tem endereço IP fixo.
- Custa por hora ligado, mais o uso medido em LCU.

## network-load-balancer-nlb
- Trabalha com TCP, UDP, TLS e QUIC. Não entende HTTP nem caminhos.
- Tem um endereço fixo por zona, e aceita Elastic IP.
- Aguenta milhões de conexões e picos súbitos sem aquecimento.
- Por padrão, cada zona só manda para os alvos da própria zona.

## gateway-load-balancer-na-aws
- Serve para colocar equipamentos virtuais de segurança no caminho do tráfego.
- As rotas mandam tudo a um endpoint, e ele entrega a um dos firewalls.
- O pacote vai e volta sem alteração, e o destino não sabe do desvio.
- Só faz sentido se você usa um firewall de mercado. Sem isso, há opções gerenciadas.

## target-groups-e-health-checks-na-aws
- Target group é a lista de alvos: servidores, endereços, uma Lambda ou um ALB.
- O balanceador testa cada alvo e só manda pedidos aos que respondem bem.
- Se todos estão doentes, ele manda para todos.
- Teste raso não vê defeito. Teste fundo demais derruba tudo junto.

## regras-redirecionamentos-e-login-no-alb
- As regras são lidas pela prioridade, da menor para a maior. A primeira que serve vence.
- Dá para decidir por host, caminho, método, cabeçalho, consulta e endereço de origem.
- Ações: encaminhar, dividir por peso, redirecionar, responder direto, exigir login.
- Login no ALB protege ferramentas internas sem mudar o código delas.

## sessoes-fixas-desligamento-suave-e-timeouts-na-aws
- Sessão fixa prende cada pessoa a um servidor por um cookie. É remendo, e não solução.
- Ao sair, o servidor para de receber gente nova e termina quem já estava.
- O padrão dessa espera é 300 segundos, longo demais para a maioria das APIs.
- O tempo de conexão ociosa do seu programa precisa ser maior que o do balanceador.

## amazon-cloudfront
- Guarda cópias do seu conteúdo em centenas de pontos pelo mundo.
- Também acelera o que não se guarda, porque o resto do caminho vai pela rede da AWS.
- Uma distribuição junta várias origens: fotos do S3, API do balanceador.
- Sair por ela custa menos que sair direto, e há planos de preço fixo.

## cache-e-invalidacao-no-cloudfront
- A chave do cache diz quando dois pedidos são "o mesmo". Quanto menor, mais acerto.
- O prazo vem do Cache-Control da origem, dentro dos limites da política.
- Arquivo com nome que muda a cada versão não precisa de invalidação.
- Invalidar por etiqueta existe desde abril de 2026. As primeiras mil por mês são livres.

## cloudfront-functions-e-lambda-edge
- CloudFront Functions roda em menos de um milissegundo, com JavaScript, perto de cada pessoa.
- Lambda@Edge roda Node ou Python por até 30 segundos, em pontos regionais.
- Redirecionar, reescrever endereço e mexer em cabeçalho: a primeira.
- Mudar imagem, falar com banco ou gerar página: a segunda, ou uma Lambda comum.

## origem-privada-cabecalhos-e-planos-do-cloudfront
- OAC faz o bucket aceitar só a sua distribuição.
- VPC origin deixa o balanceador sem endereço público nenhum.
- Uma política de cabeçalhos protege o site sem mudar o código.
- Há planos de preço fixo, do grátis ao de US$ 1.000 por mês, sem cobrança de excedente.

## aws-global-accelerator
- Dá dois endereços IP que valem no mundo todo e nunca mudam.
- A pessoa entra na rede da AWS no ponto mais próximo e segue por ela.
- Serve para TCP e UDP, e troca de região em segundos, sem depender de DNS.
- Não guarda cópia de nada. Para site e arquivos, é a CloudFront.

## os-7-rs-da-migracao-na-aws
- Nem todo sistema merece ser levado. Alguns se desligam, outros ficam.
- Rehost é levar igual. Replatform troca peças. Refactor muda o desenho.
- Numa mudança grande, leve primeiro e melhore depois.
- A escolha é por sistema, e não para a empresa inteira.

## avaliar-o-que-migrar-primeiro-na-aws
- Comece pelo inventário: o que roda, onde, para quem e com que dados.
- As dependências escondidas são o que quebra a migração, e a rede as revela.
- O primeiro sistema deve ser útil, pequeno e com poucas ligações.
- Migration Hub e Application Discovery Service encerram em 31 de janeiro de 2027.

## virada-e-plano-de-volta-na-aws
- Virada é o momento em que as pessoas passam a usar o sistema novo.
- Ela se ensaia, com cronômetro, até caber na janela.
- Defina antes o número que faz voltar atrás, e quem decide.
- Depois que o sistema novo grava, a volta deixa de ser de graça.

## calcular-o-custo-de-migrar-na-aws
- São três contas: o que se paga hoje, o que se pagará, e o período com os dois ligados.
- O custo de hoje inclui energia, troca de máquina e horas de gente.
- Compare com o uso real, e não com o tamanho das máquinas atuais.
- Às vezes a resposta certa é não migrar.

## migrar-em-ondas-na-aws
- Sistemas que conversam muito viajam na mesma onda.
- A primeira onda é pequena e serve para acertar o método.
- Antes da primeira, a base precisa existir: contas, rede, acesso, registros.
- Cada onda termina de verdade: antigo desligado, lições anotadas.

## como-o-dms-funciona
- Copia tudo uma vez e, enquanto isso, anota o que muda. Depois aplica as mudanças sem parar.
- Lê o diário de transações do banco de origem, e não as tabelas.
- Não leva índices secundários, chaves estrangeiras, usuários nem sequências.
- Para bancos do mesmo tipo, a ferramenta nativa ou a migração homogênea do DMS costuma ser melhor.

## migrar-com-o-banco-no-ar-com-dms
- A cópia leva horas ou dias, e a loja não para. Só a virada pede uma pausa.
- Antes: binlog em ROW, retenção de dias e chave primária em todas as tabelas.
- Durante: olhe o atraso e a validação, linha por linha.
- Na virada: pare a escrita, espere o atraso zerar, acerte as sequências e troque.

## trocar-de-tipo-de-banco-com-dms
- Dados o DMS converte. Estrutura e código guardado no banco pedem outra ferramenta.
- O DMS Schema Conversion traduz o esquema e diz o que não conseguiu.
- As consultas dentro do seu programa também mudam, e ninguém lembra delas.
- Faça pelo ganho de longo prazo, e não junto com a mudança de endereço.

## replicar-servidores-com-aws-mgn
- Serve para levar servidores iguais, sem reinstalar nada.
- O agente copia discos em segundo plano. O servidor não para.
- As cópias ficam em discos baratos até você ligar uma máquina de teste.
- O serviço dá 90 dias livres por servidor. Os recursos que ele cria são cobrados.

## testar-e-virar-a-chave-com-aws-mgn
- Ligar uma máquina de teste não para a replicação nem o servidor original.
- Teste numa rede isolada, ou a cópia manda e-mails e cobra clientes de verdade.
- Na virada, pare os programas antes de ligar a definitiva.
- "Finalizar" apaga a replicação. Só clique depois de conferir tudo.

## aws-transform-modernizar-com-agentes
- É um serviço com agentes para projetos grandes de mudança: VMware, Windows, mainframe e código.
- A análise e boa parte das conversões não têm preço. A versão sob medida cobra por minuto de agente.
- O agente propõe, e gente aprova. Sem testes, não há como saber se ele acertou.
- Substitui o Migration Hub para quem está começando.

## copiar-arquivos-em-grande-volume-com-datasync
- Copia de servidores de arquivos, outras nuvens e serviços da AWS para S3, EFS e FSx.
- Divide o trabalho em paralelo, confere a integridade e repete só o que mudou.
- Precisa de um agente perto dos arquivos, quando eles estão fora da AWS.
- Cobra por GB copiado. Para pouca coisa, o comando sync basta.

## agendar-sincronizacoes-com-datasync
- A tarefa aceita um horário em cron, sempre em UTC.
- O intervalo mínimo é de uma hora. Não é ferramenta de tempo real.
- Cada rodada copia só o que mudou, mas lista tudo de novo.
- Avisar quando falha é parte do agendamento. A AWS pode desligar uma agenda que só falha.

## tipos-de-storage-gateway
- É uma máquina virtual na sua empresa que fala os protocolos antigos e guarda no S3.
- S3 File Gateway mostra um bucket como pasta de rede.
- Volume Gateway mostra discos, e Tape Gateway imita uma biblioteca de fitas.
- O FSx File Gateway não aceita clientes novos desde outubro de 2024.

## quando-usar-o-storage-gateway
- Serve para ligar o que não se pode mudar na empresa ao armazenamento da AWS.
- Não é para copiar uma vez, nem para servidores que já estão na AWS.
- Precisa de alguém que cuide da máquina, do cache e do link.
- Ponha uma data para rever: ele costuma ser ponte, e não destino.

## sftp-gerenciado-com-transfer-family
- O parceiro usa o programa de SFTP de sempre. O arquivo cai no seu bucket.
- Cada usuário fica preso à própria pasta, com a própria chave.
- Cobra por hora enquanto o servidor existir, mesmo parado. Perto de US$ 219 por mês.
- Conectores fazem o inverso: buscam e entregam no SFTP dos outros.

## entregar-arquivos-direto-no-s3
- Seu servidor só autoriza. O arquivo vai direto ao S3.
- A autorização vale por minutos, para um nome e um tipo de arquivo.
- O formulário assinado limita também o tamanho. O link comum, não.
- Para empresas com conta na AWS, um papel do IAM é melhor que link.

## quando-a-internet-nao-da-conta-no-data-transfer-terminal
- Faça a conta do tempo antes de tudo. Ela costuma decidir sozinha.
- O Snowball não aceita clientes novos desde novembro de 2025.
- O Data Transfer Terminal é uma sala com portas de 100 Gbps, paga por hora.
- Não há nenhuma no Brasil. Daqui, quase sempre é melhor contratar banda ou esperar.

## como-funciona-a-visita-no-data-transfer-terminal
- Reserva-se pelo console, com data, hora e o nome de quem vai.
- Leva-se o próprio equipamento: servidor, discos, placa de 100 Gbps e o transceptor certo.
- Não há técnico para montar por você. Ensaie antes, cronometrando.
- Cada hora custa centenas de dólares. O tempo se ganha em casa.

## levar-um-sistema-da-hospedagem-comum-para-a-aws
- Primeiro decida se vale. Uma hospedagem barata que atende bem é difícil de bater.
- Três coisas mudam de casa: arquivos, banco e DNS. O e-mail costuma ficar onde está.
- Suba e teste o site novo antes de tocar no domínio.
- Na AWS, atualização e backup passam a ser seus.

## sair-da-aws-como-nao-ficar-preso
- Todo sistema fica preso a alguma coisa. A questão é saber a quê, e por quanto.
- Dados em formato aberto e infraestrutura em código são o que mais conta.
- A AWS dá crédito da saída de dados para quem encerra, com pedido ao suporte.
- Rodar em duas nuvens ao mesmo tempo costuma custar mais que o risco que evita.

## amazon-lightsail
- Um plano junta máquina, disco, IP e tráfego por um valor mensal fixo.
- Em São Paulo a cota de tráfego é metade da anunciada, e o excedente custa US$ 0,15 por GB.
- Os planos pequenos entregam só uma fração do processador o tempo todo.
- Instância parada continua sendo cobrada. Para parar de pagar, é preciso apagar.

## quando-sair-do-lightsail
- Saia por um motivo medido: processador no teto, escala automática, rede ou permissões.
- Antes de sair, veja se um plano maior resolve.
- O instantâneo do Lightsail vira uma AMI e um volume no EC2.
- No EC2, endereço, firewall e tráfego passam a ser problema e custo seus.

## criar-a-primeira-instancia-no-ec2
- Uma instância é um computador virtual alugado por segundo, com mínimo de um minuto.
- Seis escolhas: AMI, tipo, sub-rede, security group, papel e disco.
- Não abra a porta 22 para o mundo. Entre pelo Session Manager.
- A máquina é só uma parte da conta: disco e IPv4 também são cobrados.

## familias-e-tamanhos-do-ec2
- O nome diz família, geração, processador, extras e tamanho.
- M tem 4 GB por vCPU, C tem 2 e R tem 8. Escolha pela proporção.
- Cada degrau de tamanho dobra a máquina e o preço.
- Rede e disco também crescem com o tamanho, e o "até" no nome da rede engana.

## amis-da-aws
- AMI é sistema, programas e a receita dos discos, prontos para virar instância.
- O número vale em uma região só. Copiar gera outro número.
- Apagar a AMI não apaga os instantâneos dela por conta própria.
- Nunca fixe no código uma AMI que ninguém atualiza.

## conectar-com-session-manager-no-ec2
- A instância liga para a AWS. Nenhuma porta de entrada precisa existir.
- Quem entra é decidido no IAM, e cada sessão fica registrada.
- Três requisitos: agente, permissão e caminho de saída na rede.
- TargetNotConnected quer dizer que um dos três falta.

## user-data-preparar-ao-ligar-no-ec2
- Roda como administrador, só na primeira vez que a máquina liga.
- Limite de 16 KB. Script maior vai para o S3.
- O resultado fica em /var/log/cloud-init-output.log.
- Nunca ponha senha: quem entra na máquina lê o texto inteiro.

## metadados-da-instancia-imdsv2-no-ec2
- Um endereço que só existe dentro da máquina entrega dados dela e as credenciais do papel.
- A versão 1 responde a qualquer GET. Um site descuidado pode ser enganado para pedir por alguém.
- A versão 2 exige um PUT com cabeçalho antes, e isso barra esse golpe.
- Em contêiner, o limite de saltos precisa ser 2.

## graviton
- É um processador ARM feito pela AWS, presente nas famílias com "g" no nome.
- Custa menos por hora que o equivalente Intel da mesma geração.
- Python, Node, Java e PHP costumam rodar sem mudança. Binário compilado para x86 não roda.
- O erro clássico é exec format error.

## instancias-com-credito-de-cpu-t3-e-t4g-no-ec2
- A família T garante uma fração do processador e guarda o que sobra em créditos.
- Um crédito é uma vCPU a 100% por um minuto.
- No modo padrão, sem créditos a máquina fica lenta. No ilimitado, ela cobra a mais.
- T3, T4g, T8i e T9g já nascem no modo ilimitado.

## ligar-parar-hibernar-e-encerrar-no-ec2
- Parar guarda o disco e solta o servidor. Encerrar devolve tudo.
- Parada, a máquina não cobra processador, e o disco continua cobrando.
- O IP público muda quando ela liga de novo. O privado fica.
- Hibernar guarda a memória no disco, e precisa ser pedido na criação.

## placement-groups-e-rede-rapida-no-ec2
- Cluster junta as máquinas para conversarem rápido.
- Spread separa cada uma em um rack. São até 7 por zona.
- Partition separa grupos inteiros, para bancos distribuídos.
- Não custa nada, e a maioria dos sistemas não precisa.

## imagens-prontas-com-ec2-image-builder
- Um pipeline parte de uma imagem base, aplica componentes, testa e publica.
- Imagem que falha no teste não é distribuída.
- O serviço é gratuito. Paga-se a máquina temporária, os instantâneos e os registros.
- Sem regra de limpeza, as versões antigas acumulam custo.

## publicar-uma-aplicacao-no-elastic-beanstalk
- Você manda o código. O Beanstalk cria EC2, balanceador, escala e registros na sua conta.
- O serviço não cobra nada. Você paga o que ele cria.
- O programa precisa escutar na porta da variável PORT.
- Desde setembro de 2026 há dois modos: Standard, em EC2, e Cluster, em EKS.

## ambientes-e-atualizacoes-no-elastic-beanstalk
- A política decide quantas máquinas trocam por vez, e se as antigas ficam de reserva.
- All at once derruba o site por instantes. Immutable troca só depois de provar.
- Blue/green usa dois ambientes e troca o endereço no fim.
- Configuração vai junto do código, em .ebextensions.

## hospedar-um-front-end-com-amplify
- O Amplify detecta o framework, constrói e publica com CDN e HTTPS.
- Em novembro de 2026 saiu a Gen 3, com planos mensais. O Amplify Hosting antigo continua.
- Cada mudança ganha um endereço de prévia antes de ir para produção.
- No plano gratuito, ao bater o limite o site pausa. Não há cobrança surpresa.

## back-end-com-amplify
- Na Gen 3, o back-end é Postgres, login e uma API criada a partir das tabelas.
- O navegador fala direto com a API. Quem protege os dados é a regra dentro do banco.
- Tabela sem regra de linha entrega os dados de todos a qualquer pessoa logada.
- Na Gen 2, a base é AppSync com DynamoDB, e não há migração automática entre as duas.

## enviar-e-baixar-imagens-no-ecr
- O ECR guarda imagens de contêiner, privadas, com acesso decidido pelo IAM.
- O login do Docker vale 12 horas.
- Só sobem as camadas que o depósito ainda não tem.
- Etiqueta imutável impede que a versão 1.4.0 mude de conteúdo.

## analise-de-vulnerabilidades-e-limpeza-no-ecr
- A análise básica é grátis e olha o sistema. A avançada olha também as suas bibliotecas.
- Imagem limpa hoje pode ter falha amanhã, sem mudar um byte.
- A regra de limpeza apaga por idade ou quantidade, e ensaia antes.
- Conte versões por prefixo, para não apagar a produção com os testes.

## cluster-task-definition-e-service-no-ecs
- Task definition é a receita, task é o prato, service é quem mantém os pratos no balcão.
- Cada mudança na receita cria uma revisão nova. A antiga continua guardada.
- O papel de execução é do ECS, para ligar a tarefa. O papel da tarefa é do seu programa.
- O ECS em si não cobra. Você paga a máquina ou o Fargate.

## containers-sem-servidor-aws-fargate
- Cada tarefa roda em uma máquina virtual só dela, que a AWS liga e apaga.
- Paga-se por vCPU e por GB, por segundo, com mínimo de um minuto.
- Processador e memória só combinam em pares permitidos.
- Com uso alto e constante, instâncias saem mais baratas.

## rede-e-balanceamento-no-ecs
- No modo awsvpc, cada tarefa tem placa de rede, IP e security group próprios.
- O target group precisa ser do tipo ip.
- A tarefa só aceita tráfego do balanceador, citando o security group dele.
- Sem saída para a internet, são quatro endpoints para a tarefa ligar.

## escalar-e-atualizar-um-servico-no-ecs
- Target tracking funciona como um termostato: você dá o alvo, e ele ajusta a quantidade.
- Subir é rápido, descer é devagar, de propósito.
- minimumHealthyPercent e maximumPercent definem quantas tarefas existem durante a troca.
- Não fixe a quantidade no Terraform se a escala é automática.

## criar-um-cluster-no-eks
- A AWS cuida do plano de controle em três zonas. Os nós e os programas são com você.
- O cluster custa US$ 0,10 por hora, vazio ou cheio.
- Versão fora do suporte padrão custa seis vezes mais.
- Quem cria o cluster entra. Os outros precisam de uma access entry.

## node-groups-fargate-e-auto-mode
- Auto Mode cria, atualiza e apaga os nós conforme os pods pedem.
- Node group gerenciado é um grupo de máquinas que você dimensiona.
- Fargate dá uma máquina por pod, e não aceita DaemonSet, ARM nem disco EBS.
- O Auto Mode cobra cerca de 12% a mais sobre o preço da máquina.

## permissoes-para-pods-no-eks
- Sem configurar nada, o pod pode acabar usando o papel do nó, igual para todos.
- Pod Identity liga um papel do IAM a uma service account do Kubernetes.
- Vale para pods novos: reinicie depois de criar a associação.
- RBAC manda dentro do cluster. IAM manda na AWS. São duas portas.

## gatilhos-da-lambda
- Chamada síncrona: quem chama espera a resposta e decide se tenta de novo.
- Chamada assíncrona: a Lambda guarda o pedido em uma fila interna e responde na hora.
- Por leitura: a própria Lambda busca lotes em filas e streams.
- O formato do evento muda conforme a origem. Registre um de verdade antes de escrever o código.

## memoria-tempo-limite-e-concorrencia-na-lambda
- Mais memória traz mais processador. Às vezes a conta nem muda.
- O tempo limite padrão é 3 segundos, e o máximo, 30 minutos.
- Concorrência é quantas chamadas rodam ao mesmo tempo, e não por segundo.
- Concorrência reservada é ao mesmo tempo uma garantia e um teto.

## cold-start-da-lambda
- Cold start é criar uma cópia nova: baixar o código, ligar a linguagem, rodar o preparo.
- Ele acontece na primeira chamada e toda vez que faltam cópias livres.
- O que fica fora do handler roda uma vez por cópia, e é reaproveitado.
- Desde 2025, o preparo também é cobrado.

## layers-e-imagens-de-conteiner-na-lambda
- Zip: até 50 MB enviado e 250 MB aberto, contando as layers.
- Imagem de contêiner: até 10 GB, guardada no ECR.
- Layer é uma pasta compartilhada entre funções, aberta em /opt.
- Biblioteca com parte compilada precisa ser a do Linux, e da arquitetura certa.

## lambda-dentro-da-vpc
- Por padrão, a função já chega à internet e aos serviços da AWS. Ela não está na sua rede.
- Só ponha na VPC se precisar alcançar algo privado, como um RDS.
- Dentro da VPC, sub-rede pública não dá internet para a Lambda.
- Sem NAT e sem endpoint, toda chamada para fora espera até estourar o tempo.

## erros-novas-tentativas-e-dlq-na-lambda
- Chamada assíncrona: a Lambda tenta 3 vezes ao todo, e depois descarta se você não pediu para guardar.
- Lote da fila: um item ruim faz o lote inteiro voltar, a menos que você diga qual falhou.
- Na fila SQS, a DLQ é da fila, e não da função.
- Tentar de novo só é seguro se fazer duas vezes dá o mesmo resultado.

## versoes-aliases-e-publicacao-gradual-na-lambda
- $LATEST é o rascunho, e muda a cada envio.
- Versão é uma cópia congelada, com número. Nunca muda.
- Alias é um nome que aponta para uma versão. É ele que o resto do sistema deve chamar.
- Um alias pode dividir as chamadas entre duas versões, com peso.

## url-de-funcao-e-resposta-em-streaming-na-lambda
- A URL não custa nada além da própria função.
- AuthType NONE é aberta para o mundo. AWS_IAM exige chamada assinada.
- Desde outubro de 2025, são duas permissões: InvokeFunctionUrl e InvokeFunction.
- O streaming é nativo em Node.js, e cobra enquanto a resposta está saindo.

## lambda-managed-instances-e-funcoes-duraveis
- Managed Instances: EC2 na sua conta, cuidadas pela AWS, para tráfego alto e constante.
- Uma cópia atende várias chamadas ao mesmo tempo. O código precisa aguentar isso.
- Funções duráveis guardam cada passo pronto e podem durar até um ano.
- Ao retomar, o código roda do começo e pula o que já foi feito.

## rest-api-http-api-e-websocket-api-no-api-gateway
- O API Gateway é a porta de entrada das suas APIs: endereço, login, limites e encaminhamento.
- HTTP API: mais barata e direta. REST API: mais recursos. WebSocket API: conversa aberta.
- A REST API custa quase três vezes a HTTP API.
- A função precisa responder no formato certo, ou o cliente recebe 502.

## autorizadores-no-api-gateway
- O autorizador roda antes da sua função. Pedido recusado não custa execução.
- Login por token: use o autorizador JWT, sem escrever código.
- Regra própria: uma Lambda que responde sim ou não.
- 401 é "não sei quem você é". 403 é "sei, e você não pode".

## limites-chaves-e-planos-de-uso-no-api-gateway
- O padrão é de 10.000 pedidos por segundo, somando todas as APIs da conta na região.
- Ponha um limite por rota, para uma não derrubar as outras.
- Chave de API identifica o parceiro e conta o uso. Ela não prova quem ele é.
- Cliente educado, ao receber 429, espera e tenta de novo.

## dominio-proprio-e-estagios-no-api-gateway
- Estágio é uma versão publicada da API, com endereço e ajustes próprios.
- Domínio próprio exige certificado do ACM na mesma região da API.
- O mapeamento liga um caminho do domínio a uma API e um estágio.
- Ambientes separados merecem contas separadas, e não estágios da mesma API.

## validar-transformar-e-guardar-em-cache-no-api-gateway
- Validar: o pedido torto volta com 400, e a função não acorda.
- Transformar: mudar o formato na ida e na volta, ou falar direto com um serviço da AWS.
- Cache: guardar a resposta por até uma hora. Cobra por hora, com ou sem uso.
- Os três existem na REST API. Na HTTP API, só ajustes de cabeçalho e parâmetro.

## aws-appsync-graphql-gerenciado
- O cliente pede exatamente os campos que quer, em uma chamada só.
- Cada campo é ligado a uma fonte por um resolvedor pequeno, em JavaScript.
- Assinaturas avisam as telas abertas quando algo muda.
- AppSync Events é outro produto: canais de mensagem, sem GraphQL.

## filas-e-definicoes-de-job-no-aws-batch
- Definição de job é a receita: imagem, tamanho, comando, tentativas.
- A fila guarda os pedidos e o ambiente fornece as máquinas.
- Um array job é um pedido que vira até 10.000 tarefas numeradas.
- O Batch em si é grátis. Paga-se o que rodou.

## batch-lambda-ou-ecs
- Lambda: trabalhos curtos que chegam um a um, com horas de silêncio.
- ECS: o que fica ligado esperando pedidos, ou passa o dia consumindo uma fila.
- Batch: montes de trabalho com fim, que podem esperar na fila.
- Misturar os três no mesmo sistema é normal.

## service-connect-e-descoberta-de-servicos-no-ecs
- Um serviço chama o outro por um nome curto, como http://estoque.
- Um proxy ao lado de cada tarefa sabe quais cópias estão vivas.
- Não há cobrança própria. Você paga a CPU e a memória do proxy.
- Só enxerga os nomes quem foi publicado depois deles, dentro do mesmo namespace.

## capacity-providers-e-fargate-spot
- Spot é a capacidade ociosa da AWS, com desconto, que ela pode pedir de volta.
- O aviso vem dois minutos antes, como SIGTERM.
- Base são as tarefas garantidas. Peso é a proporção do que vier depois.
- O Fargate não troca Spot por normal quando o Spot falta.

## tarefas-agendadas-e-avulsas-no-ecs
- run-task liga uma tarefa fora de qualquer serviço. Ela roda, termina e some.
- O EventBridge Scheduler chama isso na hora marcada, com fuso horário.
- Ninguém repete nem avisa se o programa falhar. Isso é com você.
- Serve muito bem para a migração de banco antes da publicação.

## entrar-no-conteiner-com-ecs-exec
- Só funciona em tarefas ligadas depois de habilitar.
- O papel da tarefa precisa de quatro permissões do ssmmessages.
- A sessão é de root, mesmo que o programa rode com outro usuário.
- Não funciona com o disco raiz só de leitura.

## segredos-e-variaveis-de-ambiente-na-task-no-ecs
- environment é texto aberto na receita. secrets guarda só o endereço do segredo.
- Quem busca o valor é o papel de execução, antes de o programa ligar.
- Trocou o segredo? As tarefas no ar continuam com o antigo.
- Variável de ambiente é visível para quem entra no contêiner e para ferramentas de erro.

## logs-com-firelens-no-ecs
- O programa só imprime na tela. Quem leva embora é o log driver.
- awslogs manda tudo para o CloudWatch, e resolve a maioria dos casos.
- FireLens põe um Fluent Bit ao lado, que filtra, separa e manda para vários lugares.
- Uma linha deve ser um JSON completo. Erro em dez linhas vira dez registros.

## publicacao-blue-green-e-canario-no-ecs
- O ECS faz blue/green, canário e linear sem o CodeDeploy.
- A versão nova sobe inteira e é testada por uma porta que o público não usa.
- Depois da virada, a antiga fica ligada pelo bake time, pronta para voltar.
- Durante a publicação você paga as duas.

## voltar-sozinho-circuit-breaker-de-publicacao-no-ecs
- Sem ele, o ECS tenta ligar a versão quebrada para sempre.
- O limite padrão é metade das tarefas desejadas, no mínimo 3 e no máximo 200 falhas.
- Ele volta para a última publicação que terminou bem.
- O comando de espera do CI fica verde mesmo depois de uma volta. Confira a versão.

## ecs-express-mode-do-conteiner-ao-endereco
- Você entrega a imagem. O ECS monta cerca de dez peças e um endereço HTTPS.
- Não há taxa própria. Paga-se o que foi criado, e o balanceador pesa.
- Até 25 serviços da mesma VPC dividem um balanceador.
- As peças são suas. Dá para ajustar depois, sem recomeçar.

## ecs-managed-instances
- Fica entre o Fargate e o EC2 que você cuida.
- Serve para placa de vídeo, máquina específica ou muitas tarefas por máquina.
- A taxa é de cerca de 12% sobre a máquina. Ela sozinha não fica mais barata que o Fargate.
- Toda máquina é trocada a partir de 14 dias. Tarefa mais longa que isso não serve.

## rede-de-pods-com-o-vpc-cni
- No EKS, o pod tem um IP da sua VPC, e não um IP inventado.
- O tipo da máquina limita quantos pods cabem nela.
- Cada nó guarda IPs de reserva, e por isso a sub-rede acaba antes do esperado.
- Com blocos de 16 endereços, uma máquina pequena chega a 110 pods.

## ingress-e-gateway-api-no-eks
- Um programa no cluster lê o seu YAML e cria o balanceador na AWS.
- Ingress e HTTPRoute viram ALB. Service do tipo LoadBalancer vira NLB.
- Sem agrupar, cada Ingress cria um ALB, e cada um tem preço fixo.
- Ingress sem ADDRESS quase sempre é etiqueta de sub-rede ou permissão.

## discos-e-arquivos-no-eks
- EBS é um disco de um nó por vez, preso a uma zona.
- EFS é uma pasta que muitos pods abrem juntos, em qualquer zona, a quase quatro vezes o preço.
- Use WaitForFirstConsumer, ou o disco nasce na zona errada.
- Apagar o PVC apaga o disco, a menos que você peça para reter.

## atualizar-o-cluster-sem-parar-no-eks
- Uma versão menor por vez: plano de controle, add-ons e, por fim, os nós.
- Com a versão vencida, o cluster custa seis vezes o preço normal.
- Os upgrade insights mostram quem ainda usa API que vai sumir.
- Há volta por sete dias, e ela não desfaz tudo.

## autoescala-de-pods-e-de-nos-no-eks
- O HPA muda o número de pods. O Auto Mode ou o Karpenter muda o número de nós.
- Os dois se apoiam no request. Sem request, nenhum funciona direito.
- Do pico ao pod atendendo, conte de um a três minutos quando falta máquina.
- Para fila, escale pelo tamanho dela, e não pela CPU.

## gitops-no-eks-com-argo-cd
- O que está no Git é o que roda. Mudança feita à mão é desfeita.
- O Argo CD gerenciado roda do lado da AWS, e não nos seus nós.
- O CI não precisa de acesso ao cluster. Ele só muda um arquivo.
- O endereço do cluster é o ARN, e não kubernetes.default.svc.

## custo-por-time-no-eks
- A AWS cobra por máquina, e várias equipes dividem cada uma.
- Cada pod paga pelo maior entre o que reservou e o que usou.
- O rateio da AWS aparece no relatório detalhado, e não no Cost Explorer.
- A sobra costuma ser a maior linha. Ela precisa de um dono.

## imagem-pequena-segura-e-para-arm-na-aws
- Apagar um arquivo em outra camada não diminui a imagem.
- No Fargate, a imagem é baixada do zero em cada tarefa.
- exec format error é imagem de um processador rodando em outro.
- Usuário comum e disco travado são duas linhas na task definition.

## ecs-eks-lambda-ou-ec2-qual-usar
- Comece pelo que dá menos trabalho e atende: Lambda ou Fargate.
- EKS se paga quando há muitos serviços, ou Kubernetes em outros lugares.
- EC2 é para o que os outros não aceitam.
- Um contêiner bem feito muda de casa sem reescrever o programa.

## do-docker-compose-ao-ecs
- O compose descreve uma máquina. O ECS espalha por várias.
- Cada serviço seu vira uma task definition e um serviço do ECS.
- Banco, cache e fila não vão em contêiner. Viram RDS, ElastiCache e SQS.
- O antigo comando do Docker que publicava no ECS foi descontinuado.

## app-runner-o-que-mudou-na-aws
- Conta nova não consegue mais criar serviço no App Runner.
- Quem já usa continua, com correções de segurança e sem novidades.
- A AWS recomenda o ECS Express Mode no lugar.
- O preço parado muda: o App Runner cobrava só a memória.

## estrutura-de-uma-funcao-que-da-para-testar-na-lambda
- O handler só traduz: evento entra, resposta sai.
- A regra do negócio não importa nada da AWS.
- O acesso ao banco fica em um objeto que o teste troca por um de mentira.
- Configuração errada deve quebrar na partida, e não no meio do pedido.

## powertools-for-aws-lambda
- Cada ferramenta entra sozinha; não é um framework.
- O Logger escreve JSON, com o número do pedido em toda linha.
- O Metrics cria métrica escrevendo no log, sem chamada de rede.
- Existe em Python, TypeScript, Java e .NET.

## idempotencia-em-funcoes-na-lambda
- O mesmo evento chega duas vezes: isso é normal na AWS.
- A chave precisa ser do pedido, e não da tentativa.
- Primeiro se anota "estou fazendo", depois se faz.
- O serviço de fora também precisa receber a mesma chave.

## processar-lotes-e-falhas-parciais-na-lambda
- Lote maior é menos chamadas e menos conta.
- Sem avisar quem falhou, o lote inteiro volta.
- Na fila FIFO, pare no primeiro erro do grupo.
- No stream, um item ruim trava a fila de trás: limite as tentativas.

## conexao-com-banco-a-partir-da-lambda
- Abra a conexão fora do handler: ela dura enquanto a cópia durar.
- Cada cópia da função segura uma conexão, usando ou não.
- A conexão parada cai; o código precisa saber reabrir.
- Teto de concorrência é grátis; RDS Proxy é cobrado e aguenta mais.

## snapstart-na-lambda
- A AWS prepara a função ao publicar e guarda uma foto da memória.
- Cada cópia nova nasce da foto, e não do zero.
- Tudo o que foi criado no preparo sai igual em todas as cópias.
- Em Java não há custo extra; em Python e .NET, há.

## ajustar-memoria-pelo-custo-na-lambda
- Mais memória traz mais processador, e às vezes a conta nem sobe.
- Função que espera a rede não melhora com memória.
- Acima de um processador, programa de uma tarefa só para de acelerar.
- Meça em vários tamanhos, com um evento de verdade.

## testar-funcoes-no-computador-na-lambda
- Uma função é só uma função: dá para chamar direto, em Python ou Node.
- O SAM gera eventos de exemplo de mais de vinte serviços.
- O contêiner local imita a Lambda, mas não as permissões.
- Para o último passo, sam sync publica em segundos em uma conta de teste.

## limites-que-aparecem-em-producao-na-aws
- Arquivo grande não passa pela função: passa pelo S3.
- O limite de tempo que dói é o do API Gateway, e não o da Lambda.
- A escala tem velocidade máxima: mil cópias novas a cada dez segundos.
- Alguns tetos sobem com um pedido; outros são parede.

## concorrencia-reservada-e-provisionada-na-aws
- Reservada: lugar garantido e teto, sem custo.
- Provisionada: cópias já prontas, pagas por hora.
- Provisionada só existe em versão ou alias, nunca no rascunho.
- Passou do número provisionado, o excesso cai na partida a frio.

## filas-entre-funcoes-na-aws
- Função que espera outra função paga duas vezes pelo mesmo segundo.
- A fila responde na hora e guarda o trabalho.
- O teto do gatilho protege o que vem depois.
- O número que importa é a idade da mensagem mais velha.

## quando-serverless-fica-caro-na-aws
- Serverless é imbatível com pouco uso ou uso em ondas.
- Com movimento alto e constante, o contêiner fica mais barato.
- Muitas vezes o caro é o API Gateway ou o log, e não a função.
- Some o trabalho das pessoas antes de trocar.

## padroes-e-armadilhas-de-serverless-na-aws
- A função que só repassa dados pode não precisar existir.
- Guarde primeiro, processe depois.
- Fluxo com mais de dois passos pede um condutor.
- Uma função para tudo e uma para cada linha são os dois extremos ruins.

## tipos-de-volume-do-ebs
- EBS é um disco ligado à máquina pela rede.
- Na dúvida, gp3: rápido o bastante e barato.
- Disco grande e meio vazio pede gp3a, que cobra só o usado.
- O volume mora em uma zona; a máquina precisa estar na mesma.

## snapshots-do-ebs
- O primeiro snapshot é inteiro; os outros guardam só a diferença.
- Apagar um do meio não quebra os outros.
- A AWS não faz cópia sozinha: você precisa agendar.
- Disco recém-restaurado começa lento, até os dados chegarem.

## aumentar-um-volume-do-ebs-sem-parar
- O disco cresce com um comando, sem desligar nada.
- Depois é preciso crescer a partição e o sistema de arquivos.
- Só aumenta: diminuir exige disco novo.
- Há limite de quatro mudanças em 24 horas.

## iops-e-vazao-do-ebs
- IOPS conta viagens; vazão conta o peso carregado.
- Vazão é IOPS vezes o tamanho de cada leitura.
- A instância também tem um teto, e ele costuma ser menor.
- Latência alta com fila cheia é sinal de limite atingido.

## instance-store
- É um disco físico dentro do servidor, e não na rede.
- Reiniciar mantém os dados; parar apaga tudo.
- Não há cobrança separada: vem no preço da máquina.
- Serve para cache, rascunho e dado que tem cópia em outro lugar.

## efs-um-disco-para-varios-servidores
- Muitas máquinas leem e gravam na mesma pasta.
- Não há tamanho para escolher: cresce e encolhe sozinho.
- Cada zona tem uma porta de entrada, com firewall próprio.
- Cada operação passa pela rede: muitos arquivos pequenos pesam.

## classes-e-modos-de-desempenho-do-efs
- Arquivo parado pode ir sozinho para uma classe mais barata.
- Ler da classe fria é cobrado por GB.
- Vazão elástica é a escolha comum; provisionada, para uso constante.
- O modo Max I/O ficou para trás: use o de uso geral.

## fsx-para-windows-lustre-ontap-e-openzfs
- Windows: pasta compartilhada com usuários do Active Directory.
- Lustre: velocidade extrema para cálculo e treino de modelos.
- ONTAP e OpenZFS: para quem já usa esses sistemas na empresa.
- Você paga por capacidade contratada, com um mínimo.

## ebs-efs-ou-fsx
- Um programa, uma máquina: EBS.
- Vários servidores, a mesma pasta: EFS.
- Arquivo de cliente em sistema novo: S3.
- FSx quando há um motivo com nome: Windows, Lustre, NetApp, ZFS.

## classes-de-armazenamento-e-ciclo-de-vida-no-s3
- Quanto mais barato guardar, mais caro ou demorado é buscar.
- Cada classe fria tem um tempo mínimo, cobrado mesmo se você apagar.
- Uma regra de ciclo de vida move e apaga sozinha, pela idade.
- Não sabe como será o uso? Intelligent-Tiering decide por você.

## versionamento-e-protecao-contra-exclusao-no-s3
- Com versões, trocar e apagar deixam de destruir o conteúdo.
- Apagar só põe uma marca por cima; tirar a marca desfaz.
- Cada versão antiga é cobrada: ponha prazo nelas.
- Quem pode apagar versões ainda pode destruir tudo.

## politicas-de-bucket-e-bloqueio-de-acesso-publico-no-s3
- Bucket novo nasce privado, com a trava de acesso público ligada.
- A política do bucket fica no bucket e diz quem pode o quê.
- Um "negar" vence qualquer "permitir".
- Arquivo para o cliente sai por CloudFront ou link temporário.

## links-temporarios-presigned-urls-no-s3
- O link carrega uma assinatura: quem o tem, entra, até a hora marcada.
- Criar o link é uma conta local: nenhum pedido vai à AWS.
- Ele vale o que vale quem assinou, e morre com a credencial.
- Serve para baixar e para enviar direto, sem passar pelo servidor.

## site-estatico-com-s3-e-cloudfront
- O bucket fica fechado; só o CloudFront lê dele.
- Arquivo com código no nome fica guardado por um ano; o HTML, não.
- Endereço sem arquivo por trás precisa de uma pequena função.
- Publique os arquivos primeiro e o HTML por último.

## upload-em-partes-no-s3
- Acima de 100 MB, envie em partes; acima de 5 GB, é obrigatório.
- Caiu no meio? Só a parte que falhou é reenviada.
- Partes de envio abandonado são cobradas e não aparecem na lista.
- O comando aws s3 cp já faz tudo isso sozinho.

## replicacao-e-eventos-do-s3
- A replicação copia o que chega depois de ligada, não o que já existia.
- Ela não é backup: o que for trocado também é copiado.
- O evento chega ao menos uma vez, e às vezes duas.
- Função que grava no mesmo bucket pode disparar a si mesma.

## object-lock-arquivos-que-ninguem-apaga-no-s3
- A versão travada não pode ser apagada até a data marcada.
- No modo de conformidade, nem a conta raiz consegue.
- A trava não impede gravar uma versão nova por cima.
- Comece com prazo curto: não há como voltar atrás.

## escrita-condicional-e-consistencia-do-s3
- Gravou e recebeu o OK: quem ler em seguida já vê o novo.
- Dois gravando juntos: vale o último, e o outro se perde em silêncio.
- "Só se não existir" e "só se não mudou" resolvem isso.
- Não há operação que troque dois arquivos de uma vez.

## inventario-storage-lens-e-operacoes-em-lote-no-s3
- Storage Lens mostra a conta inteira em um painel, de graça no básico.
- Inventário entrega a lista de todos os arquivos, por dia ou semana.
- Operações em lote aplicam uma ação a cada linha de uma lista.
- Listar com um laço funciona até uns milhões de arquivos.

## s3-express-one-zone
- Responde em poucos milésimos, até dez vezes mais rápido.
- Os dados ficam em uma zona só: se ela se perder, eles vão junto.
- É outro tipo de bucket, sem versões, eventos de bucket nem replicação.
- Vale para muitas leituras pequenas, perto do cálculo.

## s3-files-o-bucket-como-pasta-de-rede
- O bucket aparece como uma pasta, para várias máquinas.
- Só o que está em uso vai para a camada rápida, e é cobrado por isso.
- O que você grava chega ao S3 cerca de um minuto depois.
- Renomear pasta grande copia objeto por objeto.

## s3-tables
- Guarda tabelas Iceberg, consultadas em SQL pelo Athena e outros.
- Junta arquivos pequenos e apaga versões velhas sem você pedir.
- As permissões são por tabela, e não por arquivo.
- Não é banco de dados para site: é para análise.

## s3-vectors
- Guarda listas de números que representam textos e imagens.
- Responde quais são as mais parecidas com a sua pergunta.
- Não há servidor: paga-se por guardar, gravar e perguntar.
- Poucas consultas por segundo; para muitas, use outro serviço.

## criar-um-banco-gerenciado-no-rds
- A AWS instala, corrige, copia e troca a máquina; o SQL continua seu.
- O banco fica em sub-rede privada e só aceita a aplicação.
- A senha nasce no Secrets Manager: ninguém digita, ninguém vê.
- Parado, ele volta sozinho em 7 dias, e o disco cobra o tempo todo.

## multi-az-e-replicas-de-leitura-no-rds
- Multi-AZ: cópia igual em outra zona, parada, pronta para assumir.
- Réplica de leitura: cópia um pouco atrasada, aberta para consultas.
- A troca no Multi-AZ costuma levar de 60 a 120 segundos.
- Ler na réplica logo depois de gravar pode mostrar o passado.

## backups-e-restauracao-no-rds
- Foto diária mais diário de mudanças: dá para voltar a qualquer segundo.
- Guarda de 0 a 35 dias; pela CLI, o padrão é só 1 dia.
- Restaurar nunca sobrescreve: nasce outro banco, com outro endereço.
- Snapshot manual fica até você apagar, e cobra.

## rds-proxy
- Abrir conexão é caro; o proxy mantém algumas abertas e empresta.
- Serve a Lambda e a tudo o que abre e fecha sem parar.
- Na troca de máquina, ele segura o cliente e reconecta por trás.
- Comando que muda a sessão prende a conexão: é o pinning.

## atualizar-a-versao-com-blue-green-no-rds
- O banco novo nasce como cópia e acompanha o atual.
- Você testa a versão nova com os dados de verdade.
- A troca para as gravações por menos de um minuto, na maioria dos casos.
- O banco antigo fica guardado, mas não recebe o que veio depois.

## ajustar-parametros-e-achar-consultas-lentas-no-rds
- Parâmetros moram em um grupo; o grupo padrão não se edita.
- Alguns valem na hora, outros só depois de reiniciar.
- O Database Insights mostra o que o banco está esperando.
- Um índice certo costuma valer mais que o dobro de máquina.

## entrar-no-banco-sem-senha-autenticacao-por-iam
- O token é feito no seu computador e vale 15 minutos para entrar.
- Dentro do banco, o usuário ganha o papel rds_iam.
- A política do IAM diz qual usuário de qual banco.
- Conexão aberta não cai quando o token vence.

## como-o-aurora-guarda-os-dados
- Fala PostgreSQL ou MySQL; o que muda é o disco por baixo.
- Seis cópias em três zonas; grava com quatro, lê com três.
- As réplicas leem o mesmo disco, por isso atrasam pouco.
- O disco cresce e encolhe sozinho, até 256 TiB.

## aurora-serverless
- Você marca o mínimo e o máximo; ele anda entre os dois.
- Um ACU são cerca de 2 GB de memória, com processador junto.
- Mínimo zero faz o banco dormir; acordar leva uns 15 segundos.
- Uso constante o dia inteiro sai mais caro que máquina fixa.

## aurora-global-database
- Uma região grava; até dez outras leem.
- A cópia é feita pelo disco e costuma atrasar menos de um segundo.
- Troca planejada não perde nada; troca de emergência pode perder segundos.
- Alguém ou algum código precisa mandar trocar.

## aurora-dsql
- Não há instância, versão para atualizar nem failover para ensaiar.
- Ninguém espera trava: o conflito aparece na hora de confirmar.
- O código precisa saber repetir a transação inteira.
- Fala PostgreSQL, mas não tudo: confira a lista antes.

## endpoints-failover-e-clones-do-aurora
- Um endereço leva a quem grava; outro reparte entre quem lê.
- A troca costuma levar menos de 60 segundos, muitas vezes menos de 30.
- Sem réplica, a máquina precisa ser recriada, e demora bem mais.
- O clone divide o disco com o original e paga só o que mudar.

## tabelas-itens-e-chaves-no-dynamodb
- Tabela guarda itens; cada item tem os campos que quiser.
- A partition key diz em que gaveta; a sort key, a posição nela.
- Só os campos da chave são obrigatórios.
- Número, texto e lista têm marcas: S, N, L, M.

## escolher-a-partition-key-no-dynamodb
- Ela precisa ter muitos valores e movimento parecido entre eles.
- Cada partição aguenta 3.000 leituras e 1.000 gravações por segundo.
- Data do dia, status e cidade são chaves ruins na tabela.
- A sort key composta responde a várias perguntas.

## indices-gsi-e-lsi-no-dynamodb
- O GSI é uma cópia com outra chave; crie e apague quando quiser.
- O LSI divide a gaveta com a tabela e só nasce junto com ela.
- Item sem o campo do índice não entra: dá para usar a favor.
- Cada gravação paga a tabela e mais cada índice afetado.

## consultar-com-query-e-evitar-scan-no-dynamodb
- Query exige a partition key e lê só aquela gaveta.
- Scan lê a tabela inteira, e cobra por tudo o que leu.
- O filtro age depois da leitura: a resposta encolhe, a conta não.
- Cada resposta traz até 1 MB; o resto vem na página seguinte.

## capacidade-sob-demanda-e-provisionada-no-dynamodb
- Gravação conta de 1 em 1 KB; leitura, de 4 em 4.
- Leitura eventual custa metade; transação custa o dobro.
- Sob demanda é o ponto de partida certo para quase todos.
- Provisionada compensa em uso alto e constante.

## streams-e-ttl-no-dynamodb
- O stream guarda cada mudança por 24 horas, em ordem por chave.
- Ele traz o antes e o depois, se você pedir.
- O TTL apaga sem custo, mas pode levar alguns dias.
- Item vencido ainda aparece nas leituras: filtre.

## modelagem-em-tabela-unica-no-dynamodb
- Não existe JOIN: o que se lê junto se guarda junto.
- PK e SK viram nomes genéricos, com um prefixo de tipo.
- Comece por uma lista de perguntas, e não por entidades.
- Várias tabelas separadas também são uma escolha válida.

## transacoes-no-dynamodb
- Junta até 100 operações, em uma ou mais tabelas da região.
- Cada item pode levar uma condição; uma falha cancela tudo.
- Custa o dobro das unidades, mesmo quando é cancelada.
- O token de repetição vale por 10 minutos.

## escrita-condicional-e-trava-otimista-no-dynamodb
- A condição é conferida no mesmo instante da gravação.
- attribute_not_exists evita gravar por cima.
- Um número de versão pega quem editou ao mesmo tempo.
- Para somar, use ADD: nem precisa ler antes.

## particao-quente-e-como-espalhar-no-dynamodb
- Uma chave aguenta 1.000 gravações e 3.000 leituras por segundo.
- O DynamoDB isola sozinho a chave quente, mas não passa do teto.
- Para gravar mais, divida a chave em pedaços numerados.
- Para ler mais, ponha um cache na frente.

## tabelas-globais-no-dynamodb
- Todas as regiões leem e gravam; não há uma principal.
- No modo comum, a cópia chega em cerca de um segundo.
- Em conflito, fica a última gravação, e a outra some.
- O modo forte não perde nada, mas exige três regiões e tem restrições.

## backup-restauracao-e-exportacao-no-dynamodb
- A volta no tempo vem desligada: ligue em toda tabela.
- Dá para voltar a qualquer segundo dos últimos 35 dias.
- A restauração cria outra tabela, sem alarmes nem TTL.
- Exportar para o S3 não gasta a capacidade da tabela.

## valkey-redis-oss-e-memcached-no-elasticache
- ElastiCache guarda dados na memória, na frente do banco.
- Projeto novo começa com Valkey: é aberto e custa menos.
- Memcached só guarda texto por chave, sem réplica.
- O cache fica na rede privada, nunca aberto à internet.

## padroes-de-cache-no-elasticache
- Cache-aside: procura no cache; se não achar, busca e guarda.
- Toda chave tem prazo, com um pouco de sorteio.
- Ao mudar o banco, apague a chave em vez de regravar.
- Uma trava curta evita cem consultas iguais de uma vez.

## amazon-memorydb
- MemoryDB usa os comandos do Valkey e grava em três zonas.
- Leitura em microssegundos; gravação em poucos milissegundos.
- O ElastiCache ganhou a mesma garantia nas versões novas.
- Para projeto novo, a própria AWS indica o ElastiCache.

## elasticache-serverless-e-cluster
- Serverless cresce sozinho e cobra pelo uso.
- Com nós, você escolhe tamanho, partes e réplicas.
- No modo cluster, cada chave mora em uma parte.
- Chaves usadas juntas levam o mesmo nome entre chaves {}.

## o-que-e-um-banco-de-grafos-com-neptune
- Um grafo guarda pontos e as ligações entre eles.
- A pergunta anda pelas ligações, sem juntar tabelas.
- O Neptune entende openCypher, Gremlin e SPARQL.
- Existe versão que ajusta a capacidade, mas não zera.

## quando-usar-grafos-com-neptune
- Um ou dois passos: o PostgreSQL resolve bem.
- O trabalho cresce a cada passo, às vezes muito.
- Fraude, redes sociais e permissões são casos típicos.
- Comece no banco que você já tem e meça.

## compatibilidade-com-mongodb-na-aws
- DocumentDB aceita os comandos do MongoDB, não todos.
- Procure no seu código os operadores que faltam.
- A conexão exige cifra e uma opção a menos.
- MongoDB de verdade na AWS: o Atlas ou o seu servidor.

## documentdb-ou-dynamodb
- DocumentDB procura por qualquer campo, com índices e agregação.
- DynamoDB procura pela chave, em qualquer tamanho.
- Um cobra por hora; o outro, por pedido.
- Liste as perguntas antes de escolher.

## dados-de-tempo-timestream-e-as-opcoes-na-aws
- Dado de tempo chega em ordem, não muda e envelhece.
- O Timestream LiveAnalytics não aceita clientes novos.
- Existe o Timestream for InfluxDB, com servidor.
- Até milhões de linhas, o PostgreSQL costuma bastar.

## qual-banco-da-aws-usar
- Na dúvida, PostgreSQL no RDS.
- DynamoDB quando as perguntas são poucas e conhecidas.
- Cache, grafo e busca vêm ao lado do banco principal.
- Cada banco a mais é um backup e um alarme a mais.

## spark-e-hadoop-gerenciados-na-aws
- O Spark corta um trabalho grande em pedaços e espalha por várias máquinas.
- O EMR instala, liga e desliga essas máquinas para você.
- Guarde os dados no S3, e não nos discos do cluster.
- Cluster esquecido ligado é o erro mais caro: ponha desligamento automático.

## emr-serverless-na-aws
- Você entrega o programa; o serviço arranja as máquinas e as devolve.
- Ponha um teto de capacidade em toda aplicação.
- A cota inicial é de 16 vCPUs somadas na conta inteira.
- Deixar máquinas aquecidas encurta a espera e volta a cobrar parado.

## amazon-kinesis-data-streams
- O evento entra no fim e fica guardado; ler não apaga.
- A chave de partição decide em qual shard o evento cai.
- Cada shard aceita 1 MB ou mil eventos por segundo.
- Ordem só existe dentro do mesmo shard.

## amazon-data-firehose
- Você envia eventos; ele junta e entrega em arquivos.
- A entrega acontece quando o tamanho ou o tempo estourar primeiro.
- Ligue a quebra de linha, ou o Athena lê tudo como uma linha só.
- Evento pequeno é cobrado como se tivesse 5 KB.

## amazon-msk
- É o Kafka de verdade: os mesmos programas e bibliotecas funcionam.
- Brokers Express tiram de você a conta do disco.
- O tipo Serverless não existe em São Paulo em janeiro de 2027.
- Sem um time que já usa Kafka, o Kinesis costuma dar menos trabalho.

## managed-service-for-apache-flink-na-aws
- O Flink responde perguntas sobre os últimos minutos, sem parar.
- Uma janela junta eventos pelo horário em que aconteceram.
- A marca d'água diz até quando esperar por quem se atrasou.
- Paga-se por unidade ligada, mesmo sem eventos passando.

## kinesis-msk-ou-sqs
- Fila: cada mensagem é de um trabalhador e some depois de pronta.
- Stream: a mensagem fica, e cada leitor tem o seu marcador.
- Precisa reler a semana passada? É stream.
- Sem motivo claro para stream, comece pelo SQS.

## o-que-e-um-data-warehouse-no-redshift
- O banco da loja responde rápido sobre um pedido; o warehouse, sobre milhões.
- Ele guarda por coluna, e lê só as colunas da pergunta.
- Os dados ficam em tabelas de fatos, rodeadas de tabelas que explicam.
- Até alguns GB, uma cópia de leitura do PostgreSQL costuma bastar.

## carregar-e-consultar-dados-no-redshift
- Carregue com COPY a partir do S3, nunca linha por linha.
- Divida a carga em arquivos de tamanho parecido.
- A chave de distribuição espalha; a de ordenação permite pular blocos.
- Carregue numa tabela de passagem e só depois junte, para não duplicar.

## redshift-serverless
- A cobrança corre só enquanto há consulta, com mínimo de 60 segundos.
- A capacidade é medida em RPUs, e o padrão de fábrica é alto: 128.
- Painel que se atualiza a cada minuto mantém tudo ligado.
- Ponha um limite de RPU-horas no primeiro dia.

## zero-etl-do-banco-ao-warehouse-sem-pipeline-no-redshift
- A AWS copia o banco e manda cada mudança, sem programa seu no meio.
- Toda tabela de origem precisa de chave primária.
- A cópia chega crua e é só de leitura; transformar continua sendo trabalho.
- Nem toda origem existe em toda região: confira antes de desenhar.

## o-que-e-um-data-lake-no-lake-formation
- É um bucket organizado, com catálogo e permissão, e não um produto.
- Guarda-se primeiro e decide-se depois que pergunta fazer.
- Sem dono, nome e catálogo, o lago vira pântano.
- O Lake Formation cuida de uma parte: quem pode ver o quê.

## permissoes-por-tabela-e-coluna-no-lake-formation
- A permissão é por tabela, coluna e linha, e não por arquivo.
- Precisa dos dois: o IAM deixa usar o serviço, o Lake Formation libera o dado.
- O grupo IAMAllowedPrincipals deixa tudo aberto até você tirar.
- Com muitas tabelas, libere por etiqueta, e não uma a uma.

## catalogo-de-dados-e-crawlers-no-glue
- O catálogo guarda nome, colunas e endereço; os dados continuam no S3.
- Athena, Glue, EMR e Redshift leem o mesmo catálogo.
- O crawler lê amostras e adivinha os tipos, e às vezes erra.
- Com pasta bem organizada, dá para dispensar o crawler.

## jobs-de-etl-no-glue
- Um job é um programa em Python ou Spark que nasce, trabalha e some.
- A cobrança é por DPU-hora; poucas máquinas já resolvem muita coisa.
- O marcador faz o job ler só o que é novo.
- Todo job precisa poder rodar duas vezes sem estragar nada.

## qualidade-de-dados-no-glue
- Um número errado no painel custa mais do que um painel vazio.
- As regras são frases curtas: completo, único, dentro da faixa.
- Separe a linha ruim; não jogue fora nem deixe passar.
- Compare com ontem: a maioria das falhas é de quantidade.

## glue-databrew-e-fluxos-de-trabalho
- DataBrew é uma planilha que grava cada clique em uma receita.
- A receita roda depois em todos os dados, com hora marcada.
- Gatilhos ligam um job ao fim de outro.
- Passou de uma cadeia curta, use Step Functions ou Airflow.

## sql-direto-no-s3
- Os arquivos ficam no S3; o Athena só lê e responde.
- A cobrança é pelos dados lidos, e não pelo tempo.
- LIMIT 10 não economiza: a leitura já aconteceu.
- Ponha um teto de leitura por consulta no grupo de trabalho.

## particoes-parquet-e-custo-no-athena
- Partição pula pastas; Parquet pula colunas; os dois se multiplicam.
- Separe por dia, e não por hora nem por cliente.
- Muitos arquivos pequenos deixam tudo lento.
- Um comando de SQL converte CSV em Parquet.

## tabelas-iceberg-no-athena
- Um arquivo de metadados diz quais arquivos formam a tabela agora.
- Cada gravação cria uma foto nova; a antiga continua lá.
- Por isso há UPDATE, DELETE, MERGE e volta no tempo.
- Sem compactar e sem apagar fotos velhas, fica lento e caro.

## busca-em-texto-no-opensearch-service
- O índice invertido guarda, para cada palavra, onde ela aparece.
- O analisador tira acento, plural e palavras vazias dos dois lados.
- A nota BM25 decide a ordem dos resultados.
- É uma cópia para buscar; o dado oficial continua no banco.

## logs-e-paineis-no-opensearch-service
- Um índice por dia deixa apagar o dia inteiro de uma vez.
- O disco precisa de quase três vezes o tamanho dos logs.
- Uma regra move o velho para o morno e depois apaga.
- Para olhar uma vez por mês, o S3 com Athena sai mais barato.

## busca-vetorial-no-opensearch-service
- Um modelo transforma cada texto numa lista de números.
- Textos de sentido parecido ficam perto uns dos outros.
- A busca aproximada olha poucos itens e às vezes erra um.
- Juntar palavra e sentido costuma render mais que um dos dois.

## paineis-com-amazon-quick-sight
- QuickSight virou Quick Sight, dentro do AWS Quick.
- SPICE é uma cópia dos dados na memória do serviço.
- A regra por linha decide o que cada pessoa enxerga.
- Cobra por pessoa por mês, mais a memória extra.

## sagemaker-unified-studio-e-catalogo-de-dados
- Junta SQL, notebooks, ETL, fluxos e modelos num lugar.
- O catálogo de negócio explica o que a tabela significa.
- Quem precisa do dado pede; o dono aprova.
- O nome SageMaker hoje cobre dois produtos diferentes.

## orquestrar-com-amazon-mwaa-airflow
- Um DAG diz quais tarefas existem e quem espera quem.
- O Airflow manda fazer; quem trabalha é o Glue, o Athena, o EMR.
- Cada execução pertence a uma data, e pode ser refeita.
- O ambiente comum cobra ligado; o Serverless cobra por uso.

## arquitetura-medalhao-no-s3
- Bronze guarda o original e nunca é corrigido.
- Prata é limpa, sem repetição e com tipos certos.
- Ouro responde a uma pergunta do negócio.
- O que não passa na limpeza vai para a quarentena, à vista.

## enviar-o-primeiro-e-mail-no-ses
- Antes de enviar, prove que o endereço ou o domínio é seu.
- A resposta com um número quer dizer aceito pelo SES, e não entregue.
- Mande sempre duas versões: texto puro e HTML.
- Para testar sem incomodar ninguém, use o simulador de caixa postal.

## spf-dkim-e-dmarc-no-ses
- O SES cria a chave do DKIM; você publica três registros no DNS.
- Sem domínio de retorno próprio, o SPF passa, mas em nome da Amazon.
- O DMARC pede que SPF ou DKIM esteja no nome do seu domínio.
- Comece o DMARC só olhando e aperte aos poucos.

## sair-do-sandbox-no-ses
- No sandbox são 200 mensagens por dia, uma por segundo, só para confirmados.
- A liberação vale para uma região de cada vez.
- A AWS responde em até 96 horas; conte com isso no calendário.
- Depois da liberação ainda há cota por dia e por segundo.

## tratar-devolucoes-e-reclamacoes-no-ses
- Mantenha as devoluções abaixo de 2% e as reclamações abaixo de 0,1%.
- Endereço que não existe nunca mais recebe; caixa cheia pode tentar de novo.
- Quem reclamou não recebe mais propaganda, sem discussão.
- Sem um aviso configurado, a devolução vai para uma caixa que ninguém lê.

## receber-e-mail-e-disparar-automacoes-no-ses
- O registro MX diz ao mundo que o SES recebe o e-mail daquele nome.
- Use um subdomínio; o MX do domínio principal é o da sua caixa de verdade.
- Guarde no S3 primeiro e leia depois: o evento não traz o corpo.
- Qualquer pessoa pode escrever para lá; desconfie de tudo que chega.

## sms-com-aws-end-user-messaging
- O SMS chega sem internet e sem aplicativo, e custa por pedaço enviado.
- Um acento fora da tabela antiga corta o tamanho de 160 para 70 letras.
- No Brasil não há número comum nem nome de remetente: é número curto.
- Formulário que manda SMS sem freio vira alvo de robô.

## push-e-whatsapp-na-aws
- O push passa sempre pela Apple ou pelo Google; a AWS só organiza.
- O endereço do aparelho muda, e o antigo precisa ser apagado.
- No WhatsApp, texto livre só nas 24 horas depois que a pessoa escreveu.
- Fora dessa janela, só modelo aprovado e com autorização do cliente.

## amazon-connect
- A central inteira vem pronta: número, menu, fila, tela do atendente e relatório.
- O caminho da ligação é um desenho, e ele pode chamar o seu sistema.
- Seu sistema tem até 8 segundos para responder durante a ligação.
- Não existe em São Paulo, e número brasileiro exige CNPJ e processo próprio.

## video-e-voz-no-seu-aplicativo-do-chime-sdk
- O servidor cria a sala e o crachá; o navegador só usa os dois.
- Nunca dê à tela a permissão de criar sala.
- Peça a mídia em São Paulo, mesmo com o comando indo para a Virgínia.
- Encerre a sala: esquecida, ela continua contando minuto.

## quando-usar-o-chime-sdk
- Um link de reunião pronto resolve a maioria dos casos.
- O SDK vale quando a chamada faz parte do produto.
- Muita gente assistindo a poucos é transmissão, e pede o Amazon IVS.
- A conta é por pessoa e por minuto: some as duas coisas.

## topicos-e-assinaturas-no-sns
- Quem publica fala com o tópico, e não com cada ouvinte.
- Cada assinante recebe a sua cópia da mensagem.
- O SNS empurra; não guarda para quem chegar depois.
- E-mail só começa a receber depois de confirmar.

## filtrar-mensagens-no-sns
- O filtro fica na assinatura, e não no tópico.
- Pode olhar os atributos ou o corpo da mensagem.
- Campos diferentes somam-se com "e"; valores, com "ou".
- Mudança no filtro pode levar 15 minutos.

## sns-com-sqs-um-para-muitos
- Um tópico na frente, uma fila para cada interessado.
- Se um sistema cai, a fila dele espera; os outros seguem.
- A fila precisa de uma política que aceite o tópico.
- A entrega crua tira o envelope do SNS.

## filas-standard-e-fifo-no-sqs
- A fila guarda o trabalho até alguém ter tempo de fazer.
- Standard: velocidade sem limite, sem ordem prometida.
- FIFO: ordem dentro do grupo e sem repetição por 5 minutos.
- Ler não apaga: quem termina é que apaga.

## visibility-timeout-no-sqs
- Mensagem lida some para os outros por um prazo.
- Não apagou a tempo? Ela volta e outro pega.
- O padrão é de 30 segundos; o máximo, 12 horas.
- Trabalho longo pede mais tempo enquanto anda.

## dead-letter-queue-no-sqs
- Mensagem que falha demais vai para uma fila à parte.
- O número de tentativas é o maxReceiveCount.
- Fila de mortos sem alarme é lixeira.
- Consertou o código? Devolva tudo com um comando.

## consumir-fila-sqs-com-lambda
- A função recebe um lote, e não uma mensagem.
- Sem a resposta parcial, um erro repete o lote inteiro.
- O prazo da fila deve ser seis vezes o da função.
- Um limite de simultâneas protege o banco.

## long-polling-lotes-e-custo-da-fila-no-sqs
- O SQS cobra por pedido, mesmo com a fila vazia.
- Long polling espera até 20 segundos por uma mensagem.
- Lotes de 10 cortam a conta em quase dez vezes.
- Cada 64 KB conta como um pedido.

## filas-justas-um-cliente-nao-trava-os-outros-no-sqs
- Um cliente com muitas mensagens atrasa todos os outros.
- Você só manda o nome do cliente em cada mensagem.
- O SQS passa na frente quem está quieto.
- Não é um limite por cliente, e a ordem segue livre.

## event-bus-e-regras-no-eventbridge
- Evento é um fato que já aconteceu, em JSON.
- A regra tem um padrão e até cinco destinos.
- O barramento padrão já recebe avisos da própria AWS.
- A ordem não é prometida no barramento clássico.

## eventbridge-pipes
- Uma origem, um filtro, um enriquecimento e um destino.
- Serve para tirar a Lambda que só repassa.
- Só paga pelo que passou no filtro.
- Um para um: para vários destinos, use o barramento.

## scheduler-tarefas-com-hora-marcada-no-eventbridge
- Três formas: at (uma vez), rate (de tanto em tanto) e cron.
- Diga o fuso, ou tudo roda em UTC.
- Cabem milhões de agendamentos, um por cliente.
- A precisão é de um minuto.

## schema-registry-no-eventbridge
- Esquema é a descrição dos campos e tipos de um evento.
- A descoberta lê os eventos e escreve o esquema.
- O registro documenta; não barra evento errado.
- A conferência fica no código e nos testes.

## arquivar-e-repetir-eventos-no-eventbridge
- O arquivo guarda os eventos de um barramento.
- A repetição solta um período de novo, na regra que você escolher.
- Quem recebe precisa aguentar o mesmo evento duas vezes.
- Espere 10 minutos antes de repetir o que acabou de passar.

## desenhar-um-fluxo-de-estados-no-step-functions
- O fluxo é um desenho com passos, escolhas e esperas.
- A AWS guarda em que passo cada execução está.
- Dá para chamar serviços direto, sem função no meio.
- Entre um passo e outro viaja no máximo 256 KB.

## standard-e-express-no-step-functions
- Standard: até um ano, cada passo feito uma vez.
- Express: até cinco minutos, para volume alto.
- Express pode repetir o fluxo inteiro: exija idempotência.
- O tipo não muda depois de criado.

## repetir-e-tratar-erros-no-step-functions
- Retry repete o passo; Catch escolhe outro caminho.
- Separe o erro que passa do erro que não passa.
- Todo passo que chama alguém precisa de prazo.
- Redrive continua do passo que falhou, por 14 dias.

## padrao-saga-no-step-functions
- Cada passo tem um par que o desfaz.
- Falhou no meio? Desfaz na ordem inversa.
- Desfazer não é apagar: é outra ação de verdade.
- O desfazer também falha, e precisa de tentativas.

## mapa-distribuido-milhoes-de-itens-no-step-functions
- Lê uma planilha ou uma pasta inteira do S3.
- Cada pacote vira uma execução filha, com a sua memória.
- Até 10.000 filhas ao mesmo tempo: ponha um freio.
- Diga quantos erros o trabalho todo tolera.

## esperar-uma-pessoa-aprovar-no-step-functions
- O passo cria uma senha e para de andar.
- Quem decide devolve a senha com sim ou não.
- A espera pode durar até um ano, sem custo por tempo.
- Sempre com prazo e com o que fazer se ninguém responder.

## rabbitmq-e-activemq-gerenciados-na-aws
- Amazon MQ roda RabbitMQ ou ActiveMQ para você.
- Serve para trazer um sistema sem reescrever as filas.
- É um servidor: tem tamanho, versão e hora ligada.
- Em produção, use três nós em três zonas.

## mq-sqs-ou-sns
- SQS guarda o trabalho para um leitor.
- SNS avisa muitos na mesma hora e não guarda.
- MQ mantém vivo o que já fala RabbitMQ ou JMS.
- SNS e SQS juntos resolvem a maioria dos casos.

## coreografia-e-orquestracao-na-aws
- Coreografia: cada sistema reage a eventos, sem chefe.
- Orquestração: um fluxo manda fazer cada passo.
- Dentro de um processo, orquestre; entre áreas, use eventos.
- Um número de correlação vale nos dois.

## outbox-com-dynamodb-streams
- Gravar no banco e publicar são duas ações que podem se separar.
- Grave o aviso na mesma transação do dado.
- O stream da tabela entrega o aviso depois.
- O aviso pode repetir: o número do evento identifica.

## contratos-de-evento-que-nao-quebram-na-aws
- Somar um campo é seguro; tirar ou trocar o tipo quebra.
- Quem lê deve ignorar o que não conhece.
- Mudança que quebra vira um evento novo, lado a lado.
- Um teste na esteira confere antes de publicar.

## modelos-por-api-no-bedrock
- Você manda texto, recebe texto e paga pelos pedaços dos dois.
- A mesma chamada, Converse, serve para modelos de marcas diferentes.
- O modelo não guarda nada: a conversa inteira vai de novo a cada vez.
- De São Paulo, muitos modelos só respondem por outra região.

## knowledge-bases-rag-gerenciado-no-bedrock
- Os documentos são cortados em trechos e guardados por sentido.
- A pergunta busca os trechos, e só eles vão para o modelo.
- Existe a versão toda gerenciada e a que usa o seu banco de vetores.
- Se o trecho certo não é achado, a resposta sai errada.

## guardrails-do-bedrock
- Confere o que entra e o que sai, fora do modelo.
- Barra temas, palavras e ataques; mascara dados pessoais.
- Para português, os filtros de tema pedem a camada Standard.
- É uma camada a mais, e não a única.

## agentes-no-bedrock
- Agente é um modelo num laço, com ferramentas e um limite.
- O modelo pede; quem executa é o seu programa.
- O Bedrock Agents antigo fechou para clientes novos em 2026.
- Ação sem volta pede a confirmação de uma pessoa.

## custos-por-token-no-bedrock
- Token é um pedaço de palavra; paga-se na entrada e na saída.
- O token que sai custa várias vezes o que entra.
- A conversa paga tudo de novo a cada pergunta.
- O teto maxTokens também segura um pedaço da sua cota.

## ferramentas-streaming-e-saida-estruturada-no-bedrock
- Ferramenta: o modelo pede uma função, o seu código executa.
- Streaming: o texto chega aos pedaços e a espera parece menor.
- Saída estruturada: JSON no formato que você exigiu.
- Formato certo não garante conteúdo certo.

## cache-de-prompt-lote-e-escolha-do-modelo-no-bedrock
- O cache cobra menos pelo começo repetido do pedido.
- Uma vírgula diferente no início estraga o cache.
- O lote aceita esperar em troca de preço menor.
- Comece pelo modelo pequeno e suba só se o teste mandar.

## avaliar-respostas-de-um-modelo-no-bedrock
- Guarde perguntas reais com a resposta que você espera.
- Confira por regra o que dá; o resto, por juiz.
- Modelo juiz também precisa ser testado contra pessoas.
- Diferença pequena em poucos casos é sorte.

## agentcore-por-um-agente-em-producao-no-bedrock
- Cada conversa roda numa máquina só dela, que some depois.
- O Gateway transforma as suas APIs em ferramentas.
- As regras de acesso ficam fora do código do agente.
- As peças são separadas: use só as que precisar.

## ler-documentos-com-textract
- Devolve o texto e a posição dele na página.
- Formulário e tabela em português funcionam; perguntas, só em inglês.
- Cada achado vem com uma nota de confiança.
- Em janeiro de 2027, o serviço não existe em São Paulo.

## imagens-e-videos-com-rekognition
- Dá nomes ao que aparece, com uma nota de confiança.
- O corte da nota é decisão sua, e troca um erro por outro.
- Rosto é dado sensível pela LGPD.
- Semelhança alta não é prova de identidade.

## transcribe-polly-e-translate-na-aws
- Transcribe escreve o que foi falado, com o tempo de cada palavra.
- Polly lê em voz alta; as melhores vozes não estão em São Paulo.
- Translate traduz e respeita a sua lista de nomes.
- O erro do primeiro passa para o seguinte.

## entender-textos-com-comprehend-na-aws
- Diz o sentimento, as entidades e o idioma de um texto.
- Dados pessoais, ele só acha em inglês e espanhol.
- Dá para treinar categorias suas, com exemplos.
- Três funções antigas fecharam para contas novas em 2026.

## treinar-um-modelo-no-sagemaker
- A máquina nasce para o treino e é desligada sozinha no fim.
- Dados entram de uma pasta; o modelo sai em outra.
- O mesmo programa roda no seu computador, para testar barato.
- Spot custa menos, e pede que o treino saiba recomeçar.

## publicar-um-endpoint-no-sagemaker
- O endpoint comum fica ligado e cobra a noite toda.
- Há uma versão sem servidor, para uso de vez em quando.
- Se a resposta pode esperar, o lote sai mais barato.
- Versão nova entra com uma fatia pequena dos pedidos.

## acompanhar-em-producao-no-sagemaker
- Modelo não quebra: continua respondendo, cada vez pior.
- Compare os dados de hoje com os do treino.
- O acerto de verdade só se sabe depois, quando o fato acontece.
- O Model Monitor fechou para contas novas em 2026.

## trainium-inferentia-e-gpus-no-sagemaker
- Primeiro veja se o modelo cabe na memória da placa.
- GPU da NVIDIA roda quase tudo sem mudar o código.
- Trainium e Inferentia são chips da AWS e pedem adaptação.
- Placa parada esperando dado é o desperdício mais comum.

## recomendacoes-gerenciadas-do-personalize
- O dado principal é quem mexeu em quê, e quando.
- O mínimo é mil interações; o recomendado, cinquenta mil.
- Cada receita resolve um lugar da tela.
- Em janeiro de 2027, não existe em São Paulo.

## quando-o-personalize-vale-a-pena
- "Mais vendidos da semana" é o adversário a bater.
- Se todo mundo compra parecido, a lista simples ganha do modelo.
- Nota no histórico não prova venda; o teste com clientes, sim.
- Conte o custo fixo antes de contar o lucro.

## assistentes-de-codigo-na-aws-kiro-e-amazon-q
- Os plugins do Amazon Q Developer param em 30 de abril de 2027.
- O Kiro é editor, terminal, site e aplicativo com o mesmo agente.
- A especificação escrita antes evita refazer o código depois.
- O assistente propõe; teste e revisão continuam seus.

## seguranca-e-governanca-de-ia-na-aws
- O Bedrock não entrega o seu texto a quem fez o modelo.
- Alguns modelos exigem guardar o texto por um tempo; você decide se aceita.
- O nome global. quer dizer que o pedido pode sair do país.
- Registro de conversas ajuda na auditoria e vira dado sensível.

## metricas-do-cloudwatch
- Métrica é um número com hora marcada, repetido ao longo do tempo.
- Quase todo serviço da AWS já manda as suas para o CloudWatch, sem custo.
- Nome, namespace e dimensões formam a identidade. Mudou uma dimensão, virou outra métrica.
- A média esconde quem sofre. Olhe o p99.
- O detalhe de um minuto dura 15 dias. Depois, só o resumo.

## logs-e-logs-insights-no-cloudwatch
- Log é a linha que o programa escreve quando algo acontece.
- O grupo junta as linhas de um programa. O stream separa cada cópia dele.
- Escreva em JSON: cada campo vira uma coluna que se pode filtrar e somar.
- O Logs Insights cobra pelo que lê. Escolha o grupo e o horário antes.

## alarmes-do-cloudwatch
- O alarme observa uma métrica e muda de estado quando ela passa do limite.
- Exigir 3 medidas ruins em 5 evita acordar por um soluço.
- Falta de dado tem quatro tratamentos, e o padrão raramente é o que você quer.
- O alarme avisa na mudança de estado, e não de minuto em minuto.

## dashboards-do-cloudwatch
- Um bom painel responde uma pergunta. Um painel com 60 gráficos não responde nenhuma.
- De cima para baixo: o que o cliente sente, os serviços, as máquinas.
- O painel é um texto em JSON: guarde no repositório.
- Três painéis de até 50 métricas são grátis. Os automáticos não custam nada.

## application-signals-no-cloudwatch
- Descobre os serviços e desenha quem chama quem.
- Mede pedidos, erros e latência de cada operação, sem gráfico montado à mão.
- Funciona com Java, Python, Node.js e .NET.
- Cobra por gigabyte de dados enviados. A primeira fase é grátis por três meses.

## quanto-custa-guardar-logs-no-cloudwatch
- Receber 1 GB custa 22 vezes mais que guardá-lo por um mês.
- O corte que mais economiza é escrever menos.
- Todo grupo novo guarda para sempre, até você mudar.
- A classe Essentials custa metade para receber e perde alarmes e busca ao vivo.

## metricas-proprias-e-formato-emf-no-cloudwatch
- A métrica mais útil é a do negócio: cestas vendidas, pagamentos recusados.
- No EMF, você escreve uma linha de log, e o CloudWatch tira a métrica dela.
- O pedido do cliente não espera por nenhuma chamada a mais.
- O número do pedido fica no log, sem virar dimensão nem custo.

## testes-automaticos-de-fora-com-synthetics
- O canário segue o caminho do cliente, de fora, no horário que você marcar.
- Ele percebe o defeito antes do primeiro cliente do dia.
- Cada execução é cobrada, e a função Lambda por trás dela também.
- Teste o caminho que dá dinheiro, e não a página inicial.

## acompanhar-o-usuario-real-com-cloudwatch-rum
- Um trecho de JavaScript na página mede carregamento, erros e pedidos de cada visita.
- Ele mostra o que o servidor não vê: tela branca, celular lento, internet ruim.
- US$ 1 por 100 mil eventos. A porcentagem de visitas medidas controla a conta.
- Os dados ficam 30 dias. Não mande nada que identifique a pessoa.

## deteccao-de-anomalia-e-alarmes-compostos-no-cloudwatch
- Limite fixo não serve para o que muda com a hora e o dia da semana.
- O modelo aprende com até duas semanas de dados e desenha uma faixa do normal.
- O alarme composto junta outros com E, OU e NÃO, e só ele avisa.
- Regras de silêncio calam os avisos na manutenção, sem parar de medir.

## o-que-e-um-trace-na-aws
- Métrica diz que está lento. Log diz o que houve em um lugar. Trace mostra o caminho.
- Cada parada é um span, com início, fim e quem o chamou.
- Um número viaja no cabeçalho do pedido e costura tudo.
- Se um serviço não repassa o cabeçalho, o rastro se parte em dois.

## instrumentar-com-opentelemetry-na-aws
- OpenTelemetry é um padrão aberto para métricas, logs e traces.
- A distribuição da AWS mede as bibliotecas conhecidas sem mudar o seu código.
- O CloudWatch aceita o formato direto, em um endereço HTTP.
- As bibliotecas antigas do X-Ray só recebem correção de segurança desde fevereiro de 2026.

## achar-o-servico-lento-na-aws
- Comece perguntando: para quem está lento, desde quando, em qual operação?
- O culpado é quem gasta tempo próprio, e não quem espera pelos outros.
- Compare pedidos lentos com rápidos da mesma rota.
- Muitas chamadas pequenas, uma atrás da outra, são o achado mais comum.

## amazon-managed-prometheus-e-managed-grafana
- O Prometheus guarda métricas. O Grafana desenha.
- A AWS cuida do espaço, das cópias e das versões.
- O Prometheus gerenciado existe em São Paulo. O Grafana gerenciado, não.
- Você paga por amostra recebida. Intervalo e número de séries mandam na conta.

## quem-fez-o-que-na-conta-no-cloudtrail
- Toda mudança na conta é uma chamada de API, e o CloudTrail anota as chamadas.
- O histórico dos últimos 90 dias já vem ligado e é grátis.
- Para guardar por mais tempo, crie uma trilha que entrega em um bucket.
- Ler e gravar objetos do S3 não aparece por padrão.

## trilha-da-organizacao-no-cloudtrail
- Conta nova já nasce gravada, sem ninguém lembrar.
- As contas filhas veem a trilha e não conseguem parar nem apagar.
- O bucket mora em uma conta separada, só de registros.
- A conferência de integridade prova que nenhum arquivo foi alterado.

## investigar-uma-mudanca-no-cloudtrail
- Comece pelo recurso e pela hora, e não pela pessoa suspeita.
- Um papel é usado por muita gente. O nome da sessão diz quem.
- Achou a ação? Veja tudo o que a mesma credencial fez antes e depois.
- Olhe também as tentativas negadas.

## avisos-que-afetam-a-sua-conta-na-aws
- Há uma página pública, para todo mundo, e um painel da sua conta, com os seus recursos.
- Três tipos de aviso: problema agora, mudança agendada e notificação.
- Receba por e-mail e no chat. O e-mail da conta principal quase ninguém lê.
- O aviso oficial chega depois do problema. O seu alarme chega antes.

## recomendacoes-do-trusted-advisor
- Compara a sua conta com uma lista de boas práticas e pinta de verde, amarelo ou vermelho.
- No plano Basic vêm os limites e parte das conferências de segurança.
- O restante exige Business Support+, a partir de US$ 29 por mês.
- É uma lista de suspeitos. Quem conhece o sistema decide.

## metas-de-servico-slo-na-aws
- SLI é a medida, SLO é a meta, SLA é o contrato com multa.
- 99,9% em 30 dias deixa 43 minutos de folga.
- A folga é para gastar: publicar, testar, migrar.
- Avise pela velocidade com que a folga acaba, e não por cada erro.

## alarme-que-acorda-alguem-plantao-e-runbook-na-aws
- Só acorda alguém o que o cliente sente, é urgente e tem conserto à mão.
- Todo alarme que toca telefone leva um link para o passo a passo.
- O SNS entrega a mensagem. Quem cobra resposta é uma ferramenta de plantão.
- O Incident Manager da AWS está fechado para clientes novos.

## instalar-e-entrar-com-sso-na-aws-cli
- A AWS CLI é um programa só, chamado aws, que fala com todos os serviços.
- Entre pelo navegador. O terminal recebe uma credencial que vence sozinha.
- Não crie chave fixa para usar no seu computador.
- O primeiro comando depois de entrar pergunta quem você é.

## perfis-da-aws-cli
- Um perfil junta conta, papel e região debaixo de um nome.
- --profile vale para um comando. AWS_PROFILE vale para o terminal.
- Chave em variável de ambiente ganha do perfil exportado.
- Não deixe a produção ser o perfil padrão.

## aws-cloudshell
- Abre dentro do console e usa o mesmo acesso de quem está logado.
- Não cobra pelo terminal; cobra pelo que você criar com ele.
- Só a pasta pessoal sobrevive, e é 1 GB por região.
- Fecha depois de 20 a 30 minutos sem teclado.

## filtrar-respostas-com-query-na-aws-cli
- --filters pede menos à AWS. --query corta a resposta no seu computador.
- Colchetes escolhem itens e campos; chaves dão nome às colunas.
- Texto dentro da expressão vai entre aspas simples ou crases.
- Com --output text, a expressão roda uma vez por página.

## esperar-paginar-e-simular-na-aws-cli
- Criar não é ficar pronto. aws … wait segura o roteiro até ficar.
- A CLI busca todas as páginas sozinha; --max-items limita a tela.
- --dry-run confere permissão e pedido, sem executar.
- No S3, a opção de ensaio se escreve --dryrun, sem hífen.

## sdk-para-javascript-na-aws
- Um pacote por serviço. Instale só os que usar.
- Crie o cliente uma vez e use em todas as chamadas.
- Cada ação é um objeto Command entregue ao send.
- A versão 2 acabou em setembro de 2025. Código novo usa a 3.

## sdk-para-python-boto3-na-aws
- client fala a língua da API. resource é mais curto, mas parou no tempo.
- Todo erro da AWS chega como ClientError, com um código dentro.
- No DynamoDB, dinheiro é Decimal, e float dá erro.
- Listas vêm em páginas. Use o paginador.

## credenciais-a-ordem-de-busca-na-aws
- Todo SDK procura em uma lista fixa de lugares e para no primeiro que achar.
- Variável de ambiente vem antes de arquivo, e arquivo vem antes do papel da máquina.
- O mesmo código roda no computador e no servidor, sem mudar nada.
- Chave esquecida no começo da lista esconde o papel certo.

## novas-tentativas-e-paginacao-na-aws
- O SDK tenta até três vezes, com pausas que crescem e são sorteadas.
- Erro de rede, 5xx e limite de velocidade são repetidos. Erro seu, não.
- Uma cota por cliente impede que todos insistam durante uma queda.
- Lista só acaba quando o token some, e não quando a página vem vazia.

## sdk-para-java-dotnet-php-e-go-na-aws
- As ideias são as mesmas: um cliente reutilizado, um pedido, uma resposta.
- Java 2, .NET 4, PHP 3 e Go 2 são as versões vivas.
- Java 1 e Go 1 já não recebem correção, nem de segurança.
- O pedido que sai na rede é igual em todas.

## testar-codigo-que-usa-a-aws
- Separe a regra de negócio da chamada à AWS. A regra se testa sem nada.
- Passe o cliente de fora, para trocar por um de mentira no teste.
- O emulador confere o pedido. Ele não confere permissão nem limite.
- Um teste curto na conta de teste pega o que os outros não pegam.

## preparacao-do-ambiente-na-aws
- Infraestrutura como código é descrever a nuvem em arquivos e guardar no Git.
- Comece por uma conta separada, um perfil e uma região fixa.
- CDK e Terraform precisam de um preparo único em cada conta.
- Um roteiro de conferência economiza a primeira manhã de todo mundo.

## aws-cloudformation
- Você escreve o que quer. Ele descobre a ordem e cria.
- Uma pilha é um conjunto que nasce, muda e morre junto.
- Se algo falha no meio, ele desfaz o que já tinha feito.
- Mudar certos campos troca o recurso por outro, e os dados vão embora.

## aws-cdk
- Você programa. O CDK escreve o modelo do CloudFormation.
- Uma linha de código costuma virar vários recursos, com padrões seguros.
- grant cria a permissão exata, sem escrever política.
- cdk diff antes de todo cdk deploy.

## aws-sam
- SAM é CloudFormation com atalhos para aplicações de funções.
- Seis linhas de atalho viram API, papel, permissão e função.
- sam local roda a função no seu computador, em contêiner.
- sam sync é para desenvolver; sam deploy é para publicar.

## terraform-ou-cdk
- CDK gera CloudFormation, e a AWS guarda o estado.
- Terraform fala direto com as APIs, e você guarda o estado.
- Terraform percebe mudança feita por fora em todo plan.
- Uma ferramenta por recurso. Duas mandando no mesmo item dá briga.

## change-sets-drift-e-volta-atras-no-cloudformation
- O change set mostra o que será criado, mudado, trocado e apagado.
- Replacement True quer dizer recurso novo e vazio.
- Drift é a diferença entre o arquivo e a realidade.
- Um alarme pode mandar a publicação voltar sozinha.

## constructs-e-testes-no-cdk
- Construct é uma peça. Pilha é um conjunto de peças.
- L1 é o recurso cru, L2 tem padrões bons, L3 é um arranjo pronto.
- Peça própria guarda a regra da empresa em um lugar só.
- O teste lê o modelo gerado, sem criar nada na AWS.

## dividir-em-stacks-e-passar-valores-na-aws
- Separe pelo ritmo de mudança e pelo dono, e não pelo tipo de serviço.
- O que guarda dado fica longe do que muda toda semana.
- Referência forte protege e também amarra. A fraca solta e não avisa.
- Mudar um recurso de pilha sem recriar é possível.

## um-mesmo-servico-em-cloudformation-cdk-sam-e-terraform
- O resultado na AWS é o mesmo nas quatro.
- SAM é o mais curto; CloudFormation e Terraform mostram cada peça.
- CDK esconde as permissões; leia o que ele gerou.
- Menos linhas não é o critério. Quem vai manter é.

## session-manager-no-systems-manager
- A permissão de entrar é do IAM, e não de um arquivo de chave.
- A etiqueta da máquina decide quem entra nela.
- O túnel leva ao banco sem abrir porta.
- Entrar todo dia é sinal de que falta automação.

## run-command-no-systems-manager
- Você escolhe as máquinas por etiqueta.
- O ritmo e o limite de erros evitam o desastre geral.
- Cada máquina devolve a saída e o código de término.
- Para máquina que é trocada, e não consertada, mude a imagem.

## patch-manager-no-systems-manager
- A regra diz quais correções entram, e depois de quantos dias.
- Primeiro testes, depois produção, uma parte por vez.
- Procurar e instalar são duas operações.
- Se você troca a imagem, corrija a imagem.

## ssm-automation
- É um roteiro em passos que a AWS executa.
- Chama a API da AWS, roda script e pede aprovação.
- Quem executa não precisa ter a permissão de cada passo.
- Comece pelo roteiro que o time já segue à mão.

## aws-codebuild
- O roteiro do build mora no projeto, em um arquivo.
- Cada build começa em uma máquina limpa.
- Paga-se por minuto.
- Ele alcança a sua rede privada, e não guarda chave.

## aws-codedeploy
- Ele cuida só da troca: o pacote já vem pronto.
- No EC2, um agente segue o arquivo appspec.yml.
- Na Lambda, ele move o tráfego em partes.
- Alarme tocou, ele volta a versão.

## aws-codepipeline
- Estágios em ordem; dentro de cada um, ações.
- O pacote é feito uma vez e viaja até o fim.
- A aprovação é uma ação da esteira.
- A versão V2 cobra por minuto de ação.

## github-actions-com-a-aws
- O GitHub prova quem é, e recebe uma credencial de uma hora.
- Um papel para testar, outro para publicar.
- A produção exige um ambiente protegido.
- Espere a publicação terminar de verdade.

## publicar-em-varias-contas-na-aws
- A esteira mora em uma conta, e entra nas outras com um papel.
- O pacote é um só; muda a configuração.
- Vá em ondas, da menos para a mais importante.
- StackSets leva a base igual a todas.

## appconfig-ligar-recursos-sem-publicar-na-aws
- Publicar código e ligar um recurso viram duas coisas.
- A mudança passa por uma conferência antes de sair.
- Ela se espalha aos poucos, e volta se um alarme tocar.
- Botão antigo precisa ser removido.

## launch-template-no-auto-scaling
- O launch template descreve um servidor; o Auto Scaling group decide quantos existem.
- Cada mudança vira uma versão nova, e a antiga continua lá para você voltar.
- Mudar o template não muda os servidores que já estão ligados.
- As launch configurations antigas não podem mais ser criadas em contas novas.

## politicas-de-escala-no-auto-scaling
- Com target tracking, você escolhe um alvo e a AWS cria os alarmes.
- Subir é rápido e descer é lento, de propósito.
- A métrica precisa cair quando entram mais servidores.
- O alvo é uma folga: quanto mais lento o servidor liga, mais baixo o alvo.

## substituir-instancias-com-problema-no-auto-scaling
- Por padrão, o grupo só percebe a máquina quebrada, e não o programa travado.
- Ligue a checagem do balanceador para trocar servidor que responde erro.
- O período de carência evita matar quem ainda está ligando.
- Nunca guarde algo importante no disco de um servidor do grupo.

## instance-refresh-no-auto-scaling
- O refresh troca os servidores em levas e espera cada leva ficar saudável.
- Mínimo de 100% liga o novo antes de desligar o velho.
- Um ponto de parada segura a troca em 10% para você conferir.
- Com um alarme ligado, ele desfaz sozinho.

## escala-preditiva-agendada-e-aquecimento-no-auto-scaling
- A escala comum reage; estas três se adiantam.
- Agendada serve para hora conhecida, preditiva para hábito que se repete.
- Warm pool guarda servidores já preparados e desligados.
- A preditiva só aumenta; quem diminui é a política comum.

## o-que-cada-um-protege-na-aws
- Alta disponibilidade: caiu uma peça, e o sistema volta em segundos ou minutos.
- Tolerância a falhas: caiu uma peça, e o cliente nem percebe.
- Recuperação de desastre: perdeu-se o lugar ou os dados, e há um plano para recomeçar.
- Réplica não é backup: ela copia o erro também, e na hora.

## dados-em-duas-regioes-na-aws
- Toda cópia entre regiões escolhe entre ser rápida e não perder nada.
- Copiar depois de responder (assíncrono) perde o que estava no caminho.
- Cada serviço tem o seu jeito de copiar, e a chave de criptografia vai junto.
- O preço tem três partes: guardar, transferir e manter o que recebe.

## ativo-ativo-e-ativo-passivo-na-aws
- Ativo-passivo: um lado trabalha e o outro espera.
- Ativo-ativo: os dois trabalham, e cada um precisa aguentar tudo sozinho.
- O difícil do ativo-ativo são as gravações, e não o tráfego.
- Lado que nunca trabalha é lado em que ninguém confia.

## sair-de-uma-az-com-zonal-shift-na-aws
- O zonal shift desvia o tráfego de uma zona por um tempo que você escolhe.
- Serve para a falha cinzenta: a zona responde, só que mal.
- As zonas que ficam precisam ter folga para receber o resto.
- Com o autoshift, a própria AWS desvia e ensaia toda semana.

## quanto-tempo-parado-e-quanto-dado-perdido-na-aws
- RTO é o tempo máximo fora do ar; RPO é o máximo de dados perdidos.
- O RPO depende do intervalo entre as cópias, e o RTO, de quem e do que é preciso para voltar.
- O relógio do RTO começa na queda, e não quando alguém acorda.
- Número escrito não vale nada até um ensaio medir.

## definir-com-o-negocio-na-aws
- Quem define o número é quem perde o dinheiro, com a conta na mesa.
- "Zero" muda de ideia quando vem com o preço ao lado.
- Cada sistema tem o seu número; quase nenhum precisa do mais caro.
- Registre por escrito quem decidiu e quando rever.

## somar-a-disponibilidade-das-partes-na-aws
- Peças em fila multiplicam: cada dependência nova derruba o total.
- Peças em paralelo multiplicam as chances de falhar juntas, que são pequenas.
- O SLA é uma promessa de desconto, e não uma previsão.
- O paralelo só vale se as falhas forem independentes.

## backup-e-restore-na-aws
- Só as cópias ficam na segunda região; o resto é construído no dia.
- Serve para quem aceita horas parado e algum dado perdido.
- Dado sem infraestrutura em código não restaura um sistema.
- Exercite a reconstrução: ela é a parte que demora.

## pilot-light-na-aws
- Os dados estão vivos na segunda região; os programas, não.
- Ligar é questão de dezenas de minutos, e não de horas.
- Sem uma ação sua, ela não atende nenhum cliente.
- O risco é precisar criar máquinas na hora em que todo mundo também quer.

## warm-standby-na-aws
- Tudo funciona na segunda região, em tamanho reduzido.
- Ela atende na hora, e o que leva tempo é crescer.
- Como está viva, dá para testá-la todo dia.
- Aceite só uma parte dos clientes enquanto ela cresce.

## multi-site-na-aws
- As duas regiões atendem o tempo todo; a falha de uma só redistribui os clientes.
- Não existe troca a fazer: o que se faz é esvaziar um lado.
- O sistema precisa ser escrito para isso, e não apenas instalado duas vezes.
- É a opção mais cara em dinheiro e em trabalho de programação.

## custo-e-tempo-de-cada-estrategia-na-aws
- Cada degrau compra minutos, e cada degrau custa mais que o anterior.
- O maior salto de tempo está entre o backup e a chama piloto.
- Misture: cada sistema da empresa fica em um degrau.
- Uma estratégia barata e ensaiada vence uma cara e nunca testada.

## aws-backup
- Um plano diz quando e por quanto tempo; uma etiqueta diz quem entra nele.
- As cópias ficam em cofres, com permissão própria.
- Recurso novo com a etiqueta certa já nasce protegido.
- Copie para outra conta: cópia na mesma conta morre junto com ela.

## aws-elastic-disaster-recovery
- Serve para servidor inteiro, inclusive o que está fora da AWS.
- A cópia é contínua, bloco a bloco, com perda de segundos.
- Em dia normal, paga-se um servidor pequeno e os discos de cópia.
- O ensaio não para a cópia nem o servidor original.

## testar-a-restauracao-na-aws
- Backup que nunca foi restaurado é uma suposição.
- Conferir são três perguntas: abriu, está completo e é recente?
- Meça o tempo com o tamanho real do banco.
- O AWS Backup restaura sozinho de tempos em tempos e apaga depois.

## backup-a-prova-de-sequestro-de-dados-na-aws
- Quem sequestra dados procura e apaga os backups primeiro.
- Trave o cofre: nem o dono da conta apaga antes do prazo.
- Guarde em outra conta, com outras pessoas e outra chave.
- A retenção precisa ser maior que o tempo que o invasor fica escondido.

## o-que-e-engenharia-do-caos-na-aws
- É um experimento com hipótese, e não uma bagunça.
- Primeiro se define o que é estar normal, com um número.
- Comece pequeno e com um botão de parar.
- O AWS FIS quebra de verdade recursos de verdade.

## o-primeiro-experimento-na-aws
- Comece pela falha mais comum: uma máquina que some.
- A condição de parada é um alarme que aborta o experimento.
- Escolha o alvo por etiqueta e em quantidade: uma.
- O papel do FIS é a cerca: dê só a permissão daquela falha.

## dia-de-simulacao-ensaiar-o-desastre-na-aws
- O experimento testa o sistema; o dia de simulação testa as pessoas.
- Alguém conduz e outro observa; eles não ajudam.
- Tire da sala a pessoa que sabe tudo.
- O produto do dia é uma lista curta de consertos com dono.

## ler-a-fatura-na-aws
- Toda linha tem serviço, tipo de uso, quantidade e preço.
- O tipo de uso começa com a região: SAE1 é São Paulo.
- Máquina ligada é uma das linhas; disco, rede e log têm as suas.
- O valor pago no dia e o valor diluído no ano são duas visões da mesma conta.

## achar-o-que-mais-gasta-na-aws
- Comece pelo que mudou, e não pelo que é grande.
- Serviço, tipo de uso, recurso, dia: sempre nessa ordem.
- Poucas linhas explicam quase toda a conta.
- No console é de graça; pela API, cada consulta custa US$ 0,01.

## deteccao-de-anomalias-na-aws
- O orçamento avisa pelo total; a detecção avisa pelo desvio.
- Ela aprende que sábado gasta mais que terça.
- É gratuita e já vem ligada para quem começa a usar o Cost Explorer.
- Não é tempo real: pode levar até um dia.

## consultar-a-fatura-com-sql-na-aws
- O Data Exports entrega a fatura detalhada em um bucket seu.
- CUR 2.0 tem colunas fixas; FOCUS é o formato comum entre nuvens.
- Com SQL, dá para cruzar custo com os seus próprios dados.
- Filtre sempre o período, porque o Athena cobra por dado lido.

## savings-plans-e-instancias-reservadas-na-aws
- Você promete dólares por hora, e não uma máquina.
- A promessa vale toda hora, inclusive a de madrugada sem uso.
- Comprometa a parte que nunca desliga, e nada além.
- Ajuste o tamanho antes de comprar o plano.

## instancias-spot-na-aws
- É a mesma máquina, mais barata, sem garantia de ficar.
- O aviso de retomada chega dois minutos antes.
- Serve para trabalho que salva o progresso ou que pode ser refeito.
- Aceite muitos tipos de máquina, em todas as zonas.

## combinar-os-modelos-na-aws
- Cada camada do uso combina com um jeito de pagar.
- A base vai no plano, o meio vai sob demanda, a fila vai em Spot.
- Trabalho de madrugada aproveita máquina que já está paga.
- Um Auto Scaling group mistura tudo sozinho.

## achar-maquinas-grandes-demais-na-aws
- Olhe o pico, e não a média.
- CPU folgada com memória cheia não é máquina grande: é máquina errada.
- O Compute Optimizer é gratuito e olha os últimos 14 dias.
- Diminua um degrau por vez e saiba voltar.

## desligar-fora-do-horario-na-aws
- A semana tem 168 horas, e o time trabalha em 50 delas.
- Desligue por etiqueta, e não por lista de máquinas.
- Parada, a máquina não cobra hora; o disco continua cobrando.
- O RDS parado religa sozinho depois de sete dias.

## etiquetas-de-alocacao-na-aws
- Etiqueta no recurso não aparece na fatura até ser ativada.
- Quatro etiquetas bem usadas valem mais que vinte opcionais.
- Maiúscula e minúscula são chaves diferentes.
- O que passou sem etiqueta fica sem etiqueta.

## custo-por-time-e-por-cliente-na-aws
- Primeiro o gasto direto, depois a divisão do que é comum.
- A regra de divisão muda o resultado; combine antes de mostrar.
- Mostrar o custo vem antes de cobrar.
- Por cliente, é preciso medir o uso dentro do programa.

## custos-escondidos-nat-trafego-e-logs-na-aws
- Entrar na AWS é de graça; sair e circular por dentro se paga.
- O NAT cobra por GB até o que vai para o S3, e há caminho gratuito.
- Log se paga para escrever, e quase ninguém lê.
- Disco, cópia e endereço esquecidos cobram todo mês em silêncio.

## estimar-antes-de-construir-na-aws
- Comece pelas pessoas, e não pela lista de serviços.
- Estime caixas e setas; as setas são as esquecidas.
- Dê uma faixa, e não um número só.
- Descubra qual palpite pesa mais e vá medir esse.

## quanto-custa-1-milhao-de-requisicoes-na-aws
- Com pouco movimento, pagar por chamada ganha de longe.
- Com muito movimento constante, máquina ligada ganha de longe.
- O ponto de virada depende da duração e do formato do uso.
- A porta de entrada custa mais que o programa em várias montagens.

## custo-por-transacao-na-aws
- A conta total sobe quando o negócio vai bem; isso não informa nada.
- Escolha uma unidade que a empresa entenda: um pedido, um aluno.
- Separe o que é fixo do que cresce com cada venda.
- Compare com a margem, e não com o mês passado.

## finops-na-aws
- Quem cria o recurso é quem controla o gasto.
- Um time central compra os planos; os times donos cortam o desperdício.
- O objetivo é valor pelo dinheiro, e não a menor conta.
- Trinta minutos por mês, com a mesma pauta, mudam a cultura.

## vinte-cortes-de-custo-que-costumam-funcionar-na-aws
- Apagar, depois diminuir, depois trocar e só então comprar plano.
- Os cinco primeiros cortes não mudam nada no sistema.
- Cada corte tem um risco; leia antes de aplicar.
- Não corte zona, cópia de segurança nem registro de auditoria.

## nitro-o-hardware-por-baixo-do-ec2
- Antes, parte do processador cuidava da máquina dos outros.
- No Nitro, placas separadas fazem rede, disco e vigilância.
- O que sobrou do hipervisor é muito pequeno.
- Por isso nasceram instâncias maiores, mais rápidas e sem virtualização.

## firecracker-a-microvm-da-lambda
- Contêiner divide o mesmo sistema; máquina virtual tem o próprio.
- A microVM tem a parede da máquina e o peso de um contêiner.
- Ela tira tudo o que um servidor não precisa.
- É um projeto aberto, escrito em Rust.

## o-que-acontece-quando-a-lambda-e-chamada
- Cada ambiente atende uma chamada por vez.
- Primeiro se procura um ambiente livre; só depois se cria outro.
- O que está fora da função sobrevive entre chamadas.
- Depois da resposta, o ambiente congela.

## como-o-s3-guarda-11-noves-de-durabilidade
- Durabilidade é não perder; disponibilidade é conseguir ler agora.
- Pedaços com conta extra ocupam menos que três cópias.
- O sistema procura defeitos o tempo todo.
- Nada disso protege de você apagar o arquivo.

## por-dentro-de-uma-particao-do-dynamodb
- A chave passa por uma conta que embaralha.
- Cada partição aguenta 3.000 leituras e 1.000 gravações por segundo.
- Partição quente se divide sozinha, em minutos.
- Uma chave só não se divide para sempre.

## o-log-e-o-banco-por-dentro-do-aurora
- O banco comum grava a mesma mudança várias vezes.
- O Aurora envia só o registro da mudança.
- São seis cópias em três zonas, e quatro confirmam.
- Por isso a réplica assume rápido: o disco é o mesmo.

## relogio-quorum-e-consistencia-na-aws
- Cópias demoram para ficar iguais.
- Se os grupos de leitura e gravação se cruzam, a leitura é certa.
- Relógios de máquinas diferentes discordam.
- A AWS entrega a hora com a margem de erro.

## plano-de-controle-e-plano-de-dados-na-aws
- Criar uma máquina é controle; a máquina funcionando é dados.
- O plano de dados é mais resistente, de propósito.
- Alguns controles globais moram em uma região só.
- Na emergência, dependa só do plano de dados.

## estabilidade-estatica-na-aws
- Reagir é mais arriscado que já estar pronto.
- A capacidade que falta precisa existir antes da queda.
- Com três zonas, a folga custa menos que com duas.
- Guarde em cada máquina o último valor bom.

## celulas-e-shuffle-sharding-na-aws
- Célula é uma cópia completa do sistema para uma parte dos clientes.
- Um erro atinge uma célula, e não todos.
- No embaralhamento, cada cliente recebe uma combinação própria.
- As combinações crescem muito mais rápido que as máquinas.

## retry-backoff-e-jitter-segundo-a-aws
- Falha passageira se resolve tentando de novo.
- Espere cada vez mais entre as tentativas.
- Sorteie a espera, para não voltarem todos juntos.
- Limite quantas tentativas o sistema inteiro faz.

## constante-e-melhor-trabalho-constante-e-health-checks-na-aws
- Trabalhar só no problema quer dizer trabalhar mais no pior momento.
- Envie o estado inteiro, sempre, no mesmo ritmo.
- Checagem profunda demais derruba tudo junto.
- Se todos parecem doentes, desconfie da checagem.

## assinatura-sigv4-passo-a-passo
- A chave secreta nunca sai da sua máquina.
- O pedido é posto em um formato único e resumido.
- Uma chave derivada vale só para um dia, uma região e um serviço.
- Mudou uma letra no caminho, a assinatura não confere.

## limites-de-requisicao-o-balde-de-fichas-na-aws
- Dois números: quantas fichas pingam e quantas cabem.
- O balde cheio permite uma rajada.
- Vazio, a resposta é 429 ou ThrottlingException.
- O mesmo desenho está no EC2, no disco e na API.

## eventos-pelo-menos-uma-vez-por-que-tudo-repete-na-aws
- A resposta também pode se perder.
- Quem não ouviu o "recebi" manda de novo.
- Exatamente uma vez é trabalho das duas pontas.
- Guarde o número do que já foi feito.

## accessdenied-achar-a-permissao-que-falta-na-aws
- Comece por quem você é: metade dos casos termina aí.
- Falta de permissão e proibição explícita se consertam em lugares diferentes.
- Listar é do bucket; ler é do objeto.
- Dar acesso total esconde o defeito e cria outro.

## 502-503-e-504-no-balanceador-na-aws
- 503: não há destino para receber o pedido.
- 504: o destino não respondeu a tempo.
- 502: o destino desligou na cara ou respondeu algo inválido.
- O 502 de vez em quando costuma ser o tempo de keep-alive.

## lambda-com-timeout-na-vpc
- Dentro da VPC, a função não tem IP público, nem em sub-rede pública.
- Timeout sem erro quase sempre é rede.
- Limite de conexão curto troca o silêncio por uma mensagem.
- Endpoint atende a AWS; NAT atende o resto do mundo.

## ecs-a-task-sobe-e-morre
- Veja se ela morreu antes ou depois de começar.
- Código 1 é o seu programa; 137 é morte forçada.
- Escutar em 127.0.0.1 deixa o contêiner surdo.
- O disjuntor de publicação evita o laço eterno.

## throttling-e-limite-estourado-na-aws
- Rápido demais: espere e tente de novo, com sorteio.
- Coisas demais: apague ou peça aumento.
- Guardar a resposta em memória cura a maioria dos casos.
- Tentar de novo na mesma hora piora o problema.

## nao-consigo-entrar-na-instancia-na-aws
- Silêncio é rede. Recusa é o programa desligado. Negação é a chave.
- Chave perdida não se recupera: entra-se por outro caminho.
- O Session Manager dispensa chave, IP público e porta aberta.
- O texto do console mostra por que ela não ligou.

## cors-com-s3-cloudfront-e-api-gateway
- Quem reclama é o navegador; o curl funciona sempre.
- A origem é comparada letra por letra, sem barra no fim.
- O CloudFront pode guardar a resposta sem o cabeçalho.
- Erro 500 sem cabeçalho aparece disfarçado de CORS.

## certificado-e-dns-que-nao-validam-na-aws
- Pendente há mais de meia hora é registro errado ou no lugar errado.
- O nome do domínio aparece duas vezes em muito CNAME.
- CloudFront só aceita certificado da us-east-1.
- O curinga cobre um nível, e não cobre a raiz.

## cloudformation-travado-em-rollback
- O primeiro erro é a causa; os outros são consequência.
- ROLLBACK_COMPLETE só permite apagar.
- UPDATE_ROLLBACK_FAILED pede uma continuação, com ou sem pular recursos.
- Mexer à mão no que a pilha criou é a origem de quase tudo isso.

## disco-cheio-e-banco-sem-conexao-na-aws
- Arquivo apagado e ainda aberto continua ocupando o disco.
- No RDS, disco cheio para a gravação do banco inteiro.
- Conexões somam cópias vezes o tamanho do pool.
- Sessão parada no meio de uma transação é a pior de todas.

## a-queda-do-s3-em-2017
- Um parâmetro digitado errado tirou servidores demais.
- O defeito foi a ferramenta aceitar, não a pessoa digitar.
- Religar do zero demorou porque ninguém fazia isso há anos.
- O painel que avisaria os clientes dependia do que caiu.

## a-queda-do-kinesis-em-2020
- O gatilho foi aumentar a capacidade.
- Cada servidor abria uma thread para cada colega.
- Um limite do sistema operacional, sem alarme, foi ultrapassado por todos juntos.
- O login de muita gente caiu por causa de um dado que nem era essencial.

## a-queda-da-us-east-1-em-outubro-de-2025-na-aws
- Uma corrida entre dois programas deixou o DynamoDB sem endereço.
- O conserto do DNS levou menos de três horas; o efeito, mais de catorze.
- Máquinas que já estavam ligadas não sentiram.
- Um teste de saúde nervoso tirou do ar o que estava bom.

## licoes-para-o-seu-sistema-na-aws
- Liste do que você depende, inclusive o que não aparece no desenho.
- Continue servindo com o que já tem.
- O freio vale tanto quanto o acelerador.
- Duas regiões é a última resposta, não a primeira.

## diagnostico-em-seis-perguntas-na-aws
- Escreva o sintoma em uma frase antes de abrir qualquer tela.
- A hora em que começou é a pista mais valiosa.
- Quase todo problema vem depois de uma mudança.
- Primeiro pare o dano; a causa pode esperar.

## post-mortem-sem-culpados-na-aws
- Escreva em até uma semana, com a memória fresca.
- Troque "quem fez" por "o que permitiu".
- Meça quatro tempos: falhar, perceber, parar o dano, resolver.
- Ação sem dono e sem data não existe.

## onde-rodar-o-back-end-arvore-de-decisao-na-aws
- Comece pelo formato do trabalho, e não pelo preço.
- Pouco uso e picos pedem Lambda.
- Uso constante pede contêiner.
- O preço vira quando as chamadas passam de alguns milhões por dia.

## onde-hospedar-o-front-end-na-aws
- HTML pronto vai para S3 com CloudFront.
- HTML montado a cada visita precisa de um programa ligado.
- O Amplify junta tudo e cobra um pouco mais.
- Endereço público direto do S3 não serve para site.

## fila-topico-barramento-ou-stream-na-aws
- Fila: um trabalho, feito por um.
- Tópico: um aviso, ouvido por vários.
- Barramento: o conteúdo decide quem recebe.
- Stream: uma fita gravada, que dá para voltar.

## onde-guardar-o-estado-na-aws
- Estado é tudo o que faria falta se a máquina sumisse.
- O programa não guarda nada; ele busca.
- Cada tipo de estado tem um lugar certo.
- A pergunta é quanto custa perder.

## api-gateway-alb-ou-cloudfront-na-frente
- CloudFront fica perto da pessoa.
- ALB divide o trabalho entre cópias.
- API Gateway confere, limita e cobra por chamada.
- CloudFront na frente combina com os outros dois.

## monolito-servicos-ou-funcoes-na-aws
- Comece com um programa bem dividido por dentro.
- Cada chamada pela rede é um lugar novo para falhar.
- Separe pelo time, pela escala ou pelo risco.
- Funções soltas também formam um sistema.

## decisoes-faceis-e-dificeis-de-desfazer-na-aws
- Algumas portas só abrem para um lado.
- Tamanho de máquina se muda em minutos.
- Chave de tabela e faixa de rede ficam por anos.
- Dá para transformar uma porta de ida em ida e volta.

## registrar-a-decisao-adr-na-aws
- Uma decisão por arquivo, junto do código.
- O contexto vale mais que a escolha.
- Diga o que ficou pior.
- Decisão velha não se apaga: é substituída.

## gerenciado-ou-feito-em-casa-na-aws
- Compare o total, com as horas de trabalho.
- O gerenciado faz o que ninguém lembra de fazer.
- Feito em casa vence em escala grande ou necessidade rara.
- A pergunta é se aquilo diferencia o seu produto.

## modelos-de-isolamento-silo-pool-e-ponte-na-aws
- Silo: cada cliente tem o seu.
- Pool: todos no mesmo, separados por regra.
- Ponte: parte junta, parte separada.
- A escolha é feita por camada, e não para o sistema inteiro.

## identidade-e-contexto-do-cliente-em-cada-chamada-na-aws
- O cliente vem do token assinado, nunca do que a tela mandou.
- Uma pessoa pode trabalhar em duas empresas.
- O contexto precisa seguir para a fila e para o registro.
- Sem contexto, a chamada para.

## isolar-dados-por-cliente-com-iam
- O filtro no código é a primeira trava; a credencial é a segunda.
- A etiqueta da sessão diz qual é o cliente.
- Uma política só serve para todos.
- Guarde as credenciais por alguns minutos.

## cadastro-e-criacao-automatica-de-clientes-na-aws
- O cadastro é um processo de vários passos, e qualquer um pode falhar.
- Cada passo precisa aceitar ser repetido.
- Só libere o acesso no fim.
- Sair do sistema também é um processo.

## limites-e-custo-por-cliente-na-aws
- Sem limite, o maior cliente decide a velocidade de todos.
- Limite por chamada, por trabalho pendente e por tamanho.
- O custo por cliente se estima com uma medida de uso.
- A média esconde quem dá prejuízo.

## vender-no-aws-marketplace
- O cliente compra e paga na própria fatura da AWS.
- Para vender produto pago, a empresa precisa ser de um país da lista.
- SaaS em oferta pública paga 3% de taxa.
- O seu sistema recebe um código e o troca pela identidade de quem comprou.

## rede-central-para-varias-contas-na-aws
- A conta de rede é dona das ligações e das faixas de endereço.
- Saída central economiza NAT, e cobra por GB no caminho.
- Em São Paulo, a economia é menor do que os textos em inglês sugerem.
- Produção e testes não se enxergam, mesmo ligados ao mesmo centro.

## logs-e-seguranca-em-contas-proprias-na-aws
- Uma conta guarda os registros; outra vigia.
- As contas dos sistemas escrevem, e nunca apagam.
- A administração delegada tira o trabalho da conta de gestão.
- Nem tudo precisa ser centralizado.

## modelos-prontos-para-os-times-na-aws
- Um modelo traz as boas práticas já ligadas.
- Poucas perguntas, e bons valores de fábrica.
- Modelo precisa de versão e de dono.
- Meça pelo uso, e não pela quantidade.

## aws-iot-core
- Cada aparelho tem o próprio certificado, e um roubado é cortado sozinho.
- A mensagem vai para um tópico, e regras decidem o destino.
- A sombra guarda o último estado, mesmo com o aparelho desligado.
- Juntar leituras em uma mensagem derruba a conta.

## greengrass-processar-perto-do-aparelho
- O Greengrass roda no seu aparelho, e não na AWS.
- A decisão urgente fica perto; o resumo vai para a nuvem.
- Sem internet, ele guarda e envia depois.
- Ele não é oferecido na região de São Paulo.

## video-sob-demanda-mediaconvert-na-aws
- Um vídeo só para todos trava em internet ruim.
- O MediaConvert gera várias versões em pedaços curtos.
- Converter se paga uma vez; entregar, a cada visita.
- O Elastic Transcoder foi encerrado em novembro de 2025.

## transmissao-ao-vivo-ivs-e-medialive-na-aws
- IVS: você recebe uma chave, transmite e pronto.
- MediaLive: cada etapa é sua, com redundância e sinal profissional.
- O atraso nasce do tamanho dos pedaços e da fila do tocador.
- O canal do MediaLive cobra enquanto está ligado, com ou sem gente.

## servidores-de-jogos-com-gamelift-na-aws
- O servidor do jogo guarda a partida na memória.
- Uma frota roda vários processos, e cada um atende uma sala.
- O FlexMatch monta times parecidos e cede com o tempo.
- Hoje o nome é GameLift Servers; o Streams é outro produto.

## amazon-location-service
- Ele responde onde fica, por onde ir e quem chegou.
- A cerca virtual avisa na entrada e na saída, e só nelas.
- Guardar o resultado de uma busca custa oito vezes mais.
- Mandar menos posições corta a conta sem perder o aviso.

## workspaces-e-computadores-na-nuvem-na-aws
- A tela viaja; o arquivo fica na AWS.
- Acima de umas 84 horas por mês, a mensalidade ganha da hora.
- WorkSpaces é o computador; Applications é um programa só.
- Pools, Thin Client e o protocolo PCoIP têm data para acabar.

## outposts-wavelength-e-local-zones
- Local Zone: outra cidade, máquinas da AWS, sem compromisso.
- Wavelength: dentro da rede de uma operadora de celular.
- Outposts: um armário da AWS no seu prédio, com contrato de anos.
- Em janeiro de 2027 não há Local Zone nem Wavelength no Brasil.

## computacao-quantica-com-braket-na-aws
- Um qubit guarda duas possibilidades até ser medido.
- O programa aumenta a chance da resposta certa.
- Até uns 30 qubits, um computador comum simula.
- Para problemas de empresa, hoje quase nunca compensa.

## blockchain-satelite-e-outros-servicos-curiosos-na-aws
- O Managed Blockchain termina em setembro de 2027.
- O QLDB terminou em julho de 2025.
- O Ground Station aluga antenas de satélite por minuto.
- Antes de adotar um serviço raro, leia a página de ciclo de vida.

## tres-camadas-na-aws-o-desenho
- A primeira camada fala com a rua; a última não fala com ninguém de fora.
- Cada camada só aceita visita da camada anterior.
- É o desenho certo para sistemas internos de tamanho médio.
- O login acontece na porta, antes de o programa ser chamado.

## tres-camadas-na-aws-construir-a-rede
- Sub-rede pública é a que tem rota para a internet, e nada mais.
- A camada do banco não tem rota para fora.
- Security group aponta para security group, e não para endereço.
- O NAT é a peça mais cara desta rede: saiba por que ele está aí.

## tres-camadas-na-aws-aplicacao-com-ecs-e-alb
- O balanceador faz o login; o programa confere a assinatura.
- A mudança só vale se a entrega ainda estiver como a pessoa viu.
- Duas tarefas em zonas diferentes, trocadas sem parar o serviço.
- Regra de negócio fica em um arquivo que não sabe o que é web.

## tres-camadas-na-aws-banco-segredos-e-backup
- O programa entra no banco com um bilhete que vale 15 minutos.
- A senha da dona do banco mora no cofre e só a migração lê.
- Multi-AZ protege da máquina que quebra, e não do comando errado.
- Restaurar cria outro banco: a volta das linhas é com você.

## tres-camadas-na-aws-dominio-https-e-monitoramento
- O certificado é gratuito e se renova se o registro de prova continuar no DNS.
- A porta 80 existe só para mandar a pessoa à 443.
- Alarme bom diz o que a pessoa está sentindo.
- Desmontar tem ordem, e sobra coisa paga se você pular um passo.

## api-serverless-na-aws-o-desenho
- Sem pedido, quase nada é cobrado.
- As perguntas ao banco são escritas antes da tabela.
- Uma função só atende as seis rotas.
- O que parece grátis tem teto: confira a conta com cem vezes mais uso.

## api-serverless-na-aws-api-gateway-lambda-e-dynamodb
- A regra mora em um arquivo; a conversa com a AWS, em outro.
- A condição vai junto com a gravação, e não em uma leitura antes.
- A assinatura e as quatro entregas nascem juntas.
- A função da semana pode rodar duas vezes sem duplicar nada.

## api-serverless-na-aws-login-com-cognito
- A porta confere o crachá; a função confere o que a pessoa pode fazer.
- O crachá de acesso vai para a API; o de identidade, não.
- Escopo diz o que o aplicativo pode pedir; grupo diz quem é da equipe.
- Um 401 quase sempre é público, emissor ou validade.

## api-serverless-na-aws-publicar-e-observar
- A API chama um nome, e o nome aponta para uma versão.
- Dez por cento por cinco minutos pegam quase todo erro grosseiro.
- Uma linha de log pode criar uma métrica, sem chamada extra.
- Toda recusa de regra é contada à parte dos defeitos.

## eventos-na-aws-o-desenho
- Quem avisa não sabe quem ouve.
- Cada ouvinte tem a própria fila, o próprio ritmo e os próprios erros.
- O relatório não consulta o banco do painel.
- Tudo que passa fica gravado por 90 dias, para repetir.

## eventos-na-aws-receber-e-transformar
- Confira quantos eventos não entraram: a chamada não dá erro.
- A limpeza etiqueta cada linha: boa, descartada ou ruim.
- Dado pessoal fica para trás na primeira função.
- A reação a uma falha corre por outro caminho, com fila.

## eventos-na-aws-consultar-com-athena
- A tabela não guarda nada: ela descreve os arquivos.
- As pastas por dia são calculadas, e não procuradas em uma lista.
- A consulta passa por uma visão que tira as repetições.
- A média esconde o cliente que esperou três horas.

## eventos-na-aws-falhas-e-reprocessamento
- O que falhou fica guardado em três lugares diferentes.
- Conserte primeiro, reenvie depois.
- Repetir só é seguro porque cada evento tem número.
- A repetição vai para um ouvinte, e não para todos.

## cheat-sheet-da-aws
- Serve para lembrar, e não para aprender: cada linha aponta o texto completo.
- Escolha pelo problema, na primeira tabela.
- Metade dos erros se resolve perguntando quem sou eu e em que região estou.
- Oito coisas cobram mesmo paradas: confira-as todo mês.

## como-cada-projeto-esta-organizado-na-aws
- Todo projeto começa por pessoas e números, e não por serviços.
- Cada decisão vem com a alternativa que ficou de fora.
- Código e Terraform são completos e foram validados.
- Todos terminam com custo, falhas comuns e como desmontar.

## qual-projeto-combina-com-o-seu-caso-na-aws
- Escolha pelo problema, e não pela tecnologia da moda.
- Dois projetos resolvem quase todo site com login.
- Projetos se combinam: a loja usa a fila do projeto de workers.
- Na dúvida, comece pelo mais barato que atende.

## do-primeiro-cliente-ao-milhao-na-aws
- Mude quando um número mandar, e não por medo do futuro.
- O banco quase sempre é o primeiro a sofrer.
- Cache e fila adiam as mudanças caras.
- Cada fase custa umas três vezes a anterior.

## web-no-ecs-o-caso
- CloudFront recebe todo mundo; o balanceador não tem endereço público.
- Front e API são dois serviços do ECS, com papéis e escalas próprios.
- Banco e cache ficam em sub-redes sem saída para a internet.
- Cada decisão tem a alternativa e o motivo escritos.

## web-no-ecs-rede-e-balanceadores
- Cada camada tem sub-rede própria em três zonas.
- Security group aponta para outro security group, e não para IP.
- O balanceador interno divide por caminho.
- Um endpoint gratuito do S3 tira as imagens do caminho pago.

## web-no-ecs-front-end-com-renderizacao-no-servidor
- O servidor do front busca os dados por dentro da rede.
- O navegador só conhece um endereço: o do site.
- A saída standalone deixa a imagem com o mínimo.
- A checagem de saúde não pode depender da API.

## web-no-ecs-back-end-no-ecs
- A baixa do estoque e a checagem são uma instrução só.
- A chave de idempotência torna o clique repetido inofensivo.
- SIGTERM: termine o que começou e saia.
- A senha do banco é criada, guardada e trocada pela AWS.

## web-no-ecs-cloudfront-na-frente-de-tudo
- Arquivos com versão no nome: guardar por um ano.
- API e página com sessão: nunca guardar.
- A VPC origin liga a borda ao balanceador sem endereço público.
- O certificado precisa nascer na Virgínia.

## web-no-ecs-banco-cache-e-sessoes
- O banco guarda a verdade; o cache guarda cópias.
- Cache fora do ar deixa o site lento, nunca parado.
- Quinhentas visitas juntas viram uma ida ao banco.
- A sessão fica no cache porque as tarefas nascem e morrem.

## web-no-ecs-publicar-com-github-actions
- O GitHub recebe um crachá de uma hora, sem chave guardada.
- A imagem leva o código do commit no nome.
- O banco migra antes, em uma tarefa avulsa.
- Se a versão nova não fica de pé, o ECS volta sozinho.

## web-no-ecs-escala-alarmes-e-custo-por-mes
- A escala persegue um número: 55% de processador.
- Sobe rápido e desce devagar.
- Alarme é para o que o cliente sente.
- O maior gasto não é o servidor: é o que fica ligado em volta.

## web-no-ecs-o-que-quebra-e-como-sair
- Primeira pergunta: o que mudou na última hora?
- Volte a versão antes de investigar.
- Nenhum item sozinho derruba o site inteiro.
- Ensaie a troca do banco de dia, com todos olhando.

## spa-com-lambda-o-caso
- Arquivos prontos no S3, regras em uma função, dados no DynamoDB.
- Um endereço só para site e API: o CORS nem aparece.
- Sem uso, quase não há conta.
- A pilha inteira é um arquivo de CDK, com testes.

## spa-com-lambda-publicar-o-front-react
- Envie primeiro os arquivos, e a página por último.
- Arquivo com código no nome fica guardado por um ano.
- O index.html é conferido a cada visita.
- Uma função na borda faz as telas do React funcionarem.

## spa-com-lambda-api-http-com-lambda-em-typescript
- O API Gateway confere o crachá antes de acordar a função.
- Quem é a pessoa vem do crachá, nunca do corpo.
- Erro conhecido vira 4xx; o resto vira 500 com registro.
- O cliente do banco nasce fora da função.

## spa-com-lambda-dados-no-dynamodb
- Liste as perguntas antes de desenhar a tabela.
- A chave de partição responde de quem; a de ordenação, quais.
- Um índice responde à pergunta do comprador.
- Cancelar tira a oferta do índice sem apagar a história.

## spa-com-lambda-login-permissoes-e-cors
- O navegador nunca vê a senha passar pelo seu código.
- O API Gateway recusa crachá vencido sem acordar a função.
- Grupo decide o que a pessoa pode ver.
- Site e API no mesmo endereço dispensam CORS.

## spa-com-lambda-testes-publicacao-e-custo-por-mes
- A API é testada com eventos montados à mão.
- A infraestrutura também tem teste.
- Veja o diff antes de publicar.
- O log pode custar mais que a função.

## loja-na-aws-o-caso
- Ler é fácil de escalar; vender a última cesta, não.
- Estoque e pedido ficam no mesmo banco, na mesma transação.
- O pagamento demora: um fluxo espera por ele.
- O e-mail sai depois, por uma fila.

## loja-na-aws-catalogo-rapido-com-aurora-e-cache
- Continue de onde parou, em vez de pular linhas.
- A busca usa um índice que entende português.
- A leitura vai para a cópia; o preço final, não.
- O Aurora cresce e encolhe sozinho entre dois limites.

## loja-na-aws-carrinho-estoque-e-reserva
- Carrinho é intenção; reserva é compromisso.
- Um item por produto evita que duas abas se atropelem.
- Estoque e pedido mudam na mesma transação.
- Devolver duas vezes não pode somar duas vezes.

## loja-na-aws-pedido-e-pagamento-com-step-functions
- O fluxo guarda em que passo cada pedido está.
- Esperar pelo pagamento não custa por minuto.
- O aviso do provedor é conferido pela assinatura.
- Todo caminho de erro passa por devolver o estoque.

## loja-na-aws-avisos-por-e-mail-e-eventos
- O pedido avisa uma vez; quem quiser escuta.
- Uma fila na frente segura o ritmo do e-mail.
- Evento repetido não vira e-mail repetido.
- Uma mensagem ruim não trava as outras nove.

## loja-na-aws-aguentar-a-black-friday
- Descubra o gargalo antes do dia, com um ensaio.
- Um produto só, muito disputado, trava em uma linha.
- A sala de espera protege quem já está pagando.
- Aumente limites e tamanho mínimo na véspera.

## loja-na-aws-custo-por-mes-e-operacao
- Divida a conta pelo número de pedidos.
- O painel mostra vendas antes de processador.
- Toda manhã, compare pedidos, pagamentos e estoque.
- O banco é a maior linha: olhe para ela primeiro.

## wordpress-na-aws-o-caso
- Quase toda visita recebe uma página já pronta.
- A máquina não guarda nada: pode morrer a qualquer hora.
- Só os arquivos enviados ficam no disco dividido.
- Site pequeno cabe em um servidor só.

## wordpress-na-aws-ec2-rds-e-efs
- Quem pode falar com quem está escrito em três linhas.
- A máquina nova fica pronta sem ninguém entrar nela.
- O painel não instala programa: a imagem traz tudo.
- A senha do banco troca toda semana; o site acompanha.

## wordpress-na-aws-cache-imagens-e-cdn
- A página pronta atende a multidão; o PHP descansa.
- Quem tem login nunca recebe página guardada.
- Foto pronta em tamanho certo pesa dez vezes menos.
- Arquivo enviado não pode ser executado.

## wordpress-na-aws-atualizar-copiar-e-restaurar
- Atualizar é fabricar outra imagem, e não mexer na que está no ar.
- Banco e fotos copiados na mesma hora.
- Cópia que nunca foi restaurada é esperança.
- Saber o custo evita cortar o que protege.

## crescer-na-aws-um-servidor-so-bem-feito
- Os dados moram em um disco separado da máquina.
- Nenhuma porta de administração aberta.
- A versão ruim sai sozinha.
- A cópia do dia é restaurada no mesmo dia.

## crescer-na-aws-quando-e-como-separar-as-partes
- Separe quando um número pedir, e não por vergonha.
- O banco sai primeiro: é ele que não pode sumir.
- Uma parte por vez, com volta possível.
- Replicar antes reduz a parada a poucos minutos.

## chat-na-aws-o-caso
- No chat, o servidor precisa falar primeiro.
- Guardar e entregar são dois trabalhos separados.
- O custo vem das entregas, e não do que as pessoas escrevem.
- Sala pequena pede API Gateway; sala cheia pede contêiner.

## chat-na-aws-conexoes-websocket-com-api-gateway
- O API Gateway segura a ligação; suas funções dormem.
- O navegador não manda cabeçalho: use um ingresso curto.
- A saída pode nunca avisar: prepare-se para ligações mortas.
- O aparelho religa com espera sorteada.

## chat-na-aws-guardar-conversas-no-dynamodb
- Comece pelas perguntas que a tela faz.
- A hora dentro da chave põe as falas em ordem.
- A chave do aparelho impede a fala repetida.
- Quem volta do túnel pede só o que perdeu.

## chat-na-aws-entregar-para-milhares-ao-mesmo-tempo
- O API Gateway não tem "mandar para todos".
- Entregar um por um leva meio minuto em sala cheia.
- Erro 410 significa: apague esta ligação.
- Uma fala que falhou não pode travar as próximas.

## chat-na-aws-chat-com-conteineres-e-valkey
- Cada tarefa conhece só quem está ligado nela.
- O Valkey repete a fala para todas as tarefas.
- Publicar versão nova derruba ligações: solte aos poucos.
- Memória decide quando criar mais tarefas, e não CPU.

## video-na-aws-o-caso
- O arquivo da câmera não serve para assistir.
- O vídeo nunca passa pelo seu servidor.
- Assistir são centenas de pedidos pequenos, e não um grande.
- A entrega custa mais que todo o resto junto.

## video-na-aws-envio-de-arquivos-grandes
- A API assina endereços; os bytes vão direto ao S3.
- Falhou um pedaço? Só ele volta.
- Quem confere o total é o S3, e não o navegador.
- Envio abandonado ocupa espaço invisível: dê prazo.

## video-na-aws-converter-e-empacotar-os-videos
- O S3 avisa; ninguém fica olhando a pasta.
- O fluxo espera a conversão sem nada ligado.
- Mesmo corte em todas as qualidades, a cada 2 segundos.
- Entrada e saída em buckets diferentes, sempre.

## video-na-aws-entregar-so-para-quem-pagou
- Uma aula são centenas de arquivos: proteja a pasta.
- Sua API assina; o CloudFront confere sem te chamar.
- O endereço copiado, sem o cookie, responde 403.
- Nenhuma proteção impede filmar a tela.

## workers-na-aws-o-caso
- Trabalho demorado não cabe no clique de ninguém.
- A fila guarda o pedido; a ficha conta o andamento.
- Máquina barata pode sumir: o trabalho precisa aguentar.
- Sem trabalho, zero máquinas ligadas.

## workers-na-aws-fargate-spot
- O Spot avisa dois minutos antes de desligar.
- Divida o trabalho em partes e anote cada uma.
- Devolva a mensagem: não espere o prazo vencer.
- Refazer uma parte não pode estragar nada.

## workers-na-aws-escalar-pelo-tamanho-da-fila
- CPU diz se alguém está ocupado, e não quanto falta.
- A medida certa é a fila dividida pelas tarefas.
- De zero a um é outra regra.
- O banco precisa aguentar o máximo de tarefas.

## workers-na-aws-relatorios-pdfs-e-planilhas-em-massa
- Memória cheia é a causa número um de tarefa morta.
- Um cursor no banco entrega duas mil linhas por vez.
- Planilha é um ZIP com texto: dá para escrever em fluxo.
- Baixar é pelo S3, com endereço de minutos.

## agenda-na-aws-o-caso
- Olhar a agenda de minuto em minuto não escala.
- Cada lembrete vira um despertador próprio.
- O despertador só toca; quem decide é o programa.
- Cancelar precisa funcionar mesmo atrasado.

## agenda-na-aws-um-agendamento-por-pessoa
- O nome do despertador sai do número da visita.
- Ele se apaga sozinho depois de tocar.
- O relógio precisa de um papel para pôr na fila.
- Toque que não chega vai para a fila de erros.

## agenda-na-aws-fuso-horario-repeticao-e-cancelamento
- Guarde a hora local e o nome do fuso.
- Em alguns países, há uma hora que não existe.
- O toque pode vir em dobro, atrasado ou antigo.
- A versão separa o horário novo do velho.

## encurtador-na-aws-o-caso
- Um link é criado uma vez e lido um milhão.
- O código sorteado precisa ser impossível de adivinhar.
- Redirecionar não pode esperar pela contagem.
- Um encurtador aberto vira ferramenta de golpe.

## encurtador-na-aws-redirecionar-em-milissegundos
- A distância pesa mais que o código.
- A função da borda responde sem ir à origem.
- O cache serve o link viral por um minuto.
- Só o CloudFront pode chamar a Lambda.

## encurtador-na-aws-contar-cliques-sem-travar
- Um contador por clique trava no link famoso.
- Somar antes troca 50 mil gravações por 8.
- O mesmo arquivo lido duas vezes conta uma.
- Robô que gera prévia não é cliente.

## servicos-no-eks-o-caso
- Kubernetes compensa quando há muitos times e muitos serviços.
- O time escreve um arquivo de dez linhas, e o molde faz o resto.
- O Git diz o que roda; ninguém publica à mão.
- Cada serviço tem a própria permissão na AWS.

## servicos-no-eks-o-cluster-com-terraform
- O endereço do cluster fica só na rede interna.
- Quem criou o cluster não vira dono dele em segredo.
- Cada time enxerga só os próprios serviços.
- Um papel da AWS para cada serviço.

## servicos-no-eks-publicar-os-servicos-com-gitops
- Um molde só para os doze serviços.
- O erro é recusado antes de chegar ao cluster.
- Uma pasta nova no Git cria o serviço.
- Voltar atrás é desfazer uma linha.

## servicos-no-eks-observar-escalar-e-proteger
- O HPA faz uma conta de proporção.
- Crescer leva minutos; a folga segura esse tempo.
- Serviço só recebe quem está na lista.
- Alarme é para o que o cliente sente.

## saas-na-aws-o-caso
- Uma instalação atende todas as empresas.
- A empresa de quem chama vem do login, nunca do pedido.
- O isolamento fica em mais de uma camada.
- Cliente muito grande pode ganhar um lugar só dele.

## saas-na-aws-dados-separados-no-mesmo-banco
- A regra por linha é aplicada pelo banco, em toda consulta.
- A empresa é dita no começo de cada transação e esquecida no fim.
- A API não pode ser dona das tabelas.
- A coluna da empresa vem primeiro na chave e nos índices.

## saas-na-aws-dominio-proprio-por-cliente
- Um molde vale para todos; cada cliente é uma ficha presa a ele.
- O certificado só sai depois que o domínio aponta para você.
- A API confia no apelido que a borda manda, não no domínio digitado.
- Domínio de ex-cliente precisa ser desligado.

## saas-na-aws-planos-limites-e-cobranca
- O limite é por empresa, contado em um lugar só.
- Quem passa do limite ouve quando pode voltar.
- Cada uso entra uma vez, com uma chave.
- Fechar o mês duas vezes não cobra duas vezes.

## vendas-na-aws-o-caso
- O banco da loja atende a loja, e não o relatório.
- Os dados passam por bronze, prata e ouro.
- Uma porta de conferência separa as camadas.
- O painel lê uma tabela pequena e pronta.

## vendas-na-aws-trazer-os-dados
- Uma marca guarda até onde já copiamos.
- Sem folga, transações lentas somem do relatório.
- A marca anda depois que o arquivo foi salvo.
- Repetir a cópia é seguro: a limpeza tira a repetição.

## vendas-na-aws-camadas-qualidade-e-tabelas-iceberg
- Linha ruim vai para a quarentena, com o motivo.
- Do mesmo pedido, fica a versão mais nova.
- Rodar de novo não muda o resultado.
- A porta fecha antes de o painel ver o erro.

## vendas-na-aws-painel-e-custo-por-consulta
- O Athena cobra pelos bytes lidos.
- Coluna, mês e soma pronta diminuem a leitura.
- Um teto por grupo impede a consulta de mil reais.
- O painel mostra a hora dos dados.

## assistente-na-aws-o-caso
- Primeiro procurar, depois escrever.
- Toda resposta aponta o documento de onde saiu.
- Cada pessoa só encontra o que pode ler.
- "Não encontrei" é uma resposta boa.

## assistente-na-aws-preparar-e-indexar-os-documentos
- O corte segue os títulos, e nunca parte um parágrafo.
- O trecho carrega o caminho até ele.
- O nome do trecho é calculado do conteúdo.
- Sem grupo definido, ninguém encontra o documento.

## assistente-na-aws-api-com-streaming-e-citacoes
- A busca junta palavras e sentido.
- O filtro de grupo vale antes da busca.
- Os trechos entram numerados e em caixas.
- Citação inventada é apagada antes de chegar à tela.

## assistente-na-aws-qualidade-seguranca-e-custo-por-pergunta
- Meça a busca separada da resposta.
- Perguntas reais, com o trecho certo anotado.
- O documento também pode tentar dar ordens.
- Um teto por pessoa segura a conta.

## app-na-aws-o-caso
- A tela muda na hora; a rede vem quando vier.
- A foto vai direto ao S3, sem passar pela API.
- Versões antigas do aplicativo continuam no mundo.
- O celular pode mentir: o servidor confere.

## app-na-aws-login-fotos-e-modo-sem-internet
- Cada mudança nasce com um número próprio.
- O aparelho diz qual versão tinha visto.
- O contador por pessoa vira o "desde".
- O formulário assinado prende tamanho e tipo da foto.

## app-na-aws-notificacoes-push
- Quem entrega o aviso é o Google ou a Apple.
- O endereço do aparelho precisa ser renovado.
- Aparelho desligado do serviço sai da lista.
- O aviso chama; os dados vêm pela API.

## duas-regioes-na-aws-o-caso
- Comece pelas duas perguntas: quanto tempo e quanto dado.
- Várias zonas resolvem quase tudo; a segunda região é para o raro.
- Uma região grava por vez, e isso evita brigas.
- Sem ensaio, a reserva é um enfeite.

## duas-regioes-na-aws-dados-e-trafego-nas-duas-regioes
- O Aurora grava em um lugar e copia em menos de um segundo.
- No DynamoDB global, a última gravação apaga a outra.
- O endereço antigo fica guardado no aparelho das pessoas.
- Número em cada pedido evita cobrança dupla.

## duas-regioes-na-aws-ensaiar-a-troca-de-regiao
- O roteiro é escrito em um dia calmo.
- Comece pelo ensaio sem perda, com hora marcada.
- Cronometre cada passo, e não só o total.
- A volta é outra troca, com outro risco.

## integracao-na-aws-receber-arquivos-de-parceiros
- Cada parceiro enxerga só a própria pasta.
- O arquivo entra inteiro, ou não entra.
- O mesmo arquivo duas vezes conta uma.
- O parceiro recebe a resposta por escrito.

## integracao-na-aws-conectar-o-servidor-da-empresa-a-aws
- Confira se os endereços das duas redes não se misturam.
- Dois túneis, porque um deles vai cair.
- O caminho alcança um computador, e não a empresa inteira.
- A API precisa viver sem o depósito por alguns minutos.

## mapa-das-certificacoes-na-aws
- São quatro níveis, e não é obrigatório subir em ordem.
- As provas custam de 100 a 300 dólares.
- Cada certificado vale três anos.
- Parte delas existe em português.

## cloud-practitioner-o-que-estudar-na-aws
- Cobra para que serve cada serviço, e não como configurar.
- Segurança e serviços somam quase dois terços.
- A divisão de responsabilidades aparece muito.
- Nota mínima: 700 de 1.000.

## solutions-architect-associate-o-que-estudar-na-aws
- Cada questão traz uma empresa, um problema e uma palavra que decide.
- Quatro assuntos: seguro, resistente, rápido e barato.
- A maioria das opções funciona; só uma é a melhor.
- Nota mínima: 720 de 1.000.

## developer-cloudops-e-data-engineer-associate-na-aws
- Developer: escrever e publicar.
- CloudOps: manter no ar.
- Data Engineer: levar o dado até a pergunta.
- Escolha pela sua rotina, e não pela fama.

## certificacoes-profissionais-e-de-especialidade-na-aws
- O enunciado tem meia página, e quase tudo nele importa.
- Várias contas, migração e operação em grande escala.
- A leitura cansa mais que o conteúdo.
- Prática pesa mais que aula.

## como-estudar-e-como-e-a-prova-na-aws
- Fazer, errar e explicar fixa mais que assistir.
- O caderno de erros é o melhor material.
- Responda tudo: errar não desconta.
- Reprovou, espera 14 dias.

## questoes-de-rede-e-acesso-na-aws
- Tente antes de abrir a resposta.
- Ache primeiro a condição que elimina.
- Explique por que as outras três estão erradas.
- As questões foram escritas para esta trilha.

## questoes-de-armazenamento-e-banco-na-aws
- Pergunte como o dado é lido, e não como ele é.
- Disco, pasta e objeto são coisas diferentes.
- Sobreviver e ler mais são problemas diferentes.
- As questões foram escritas para esta trilha.

## questoes-de-resiliencia-na-aws
- Separe "não cair" de "voltar depressa".
- Anote o tempo parado e o dado perdido que a empresa aceita.
- A opção mais forte costuma ser cara demais para o enunciado.
- As questões foram escritas para esta trilha.

## questoes-de-custo-na-aws
- Barato que não atende ao enunciado está errado.
- Descubra quando a máquina está parada.
- O tráfego e o NAT são os custos esquecidos.
- As questões foram escritas para esta trilha.

## entrevista-desenhar-um-sistema-na-aws
- Perguntar antes de desenhar já é parte da nota.
- Faça a conta do tamanho em voz alta.
- Comece pequeno, e cresça quando pedirem.
- Diga o que o seu desenho tem de ruim.

## perguntas-de-entrevista-sobre-aws
- Responda com um caso, e não com a definição.
- "Depende" só vale se vier com "de quê".
- "Não sei, mas eu investigaria assim" é boa resposta.
- Prepare três histórias suas.

## projetos-para-o-portfolio-na-aws
- Um projeto bem contado vale mais que dez copiados.
- Mostre a decisão, o custo e a falha.
- Nada precisa ficar ligado.
- Deixe o código recriar tudo com um comando.

## comandos-da-aws-cli-por-servico
- Comece sempre por aws sts get-caller-identity.
- O --query corta a resposta; o --output muda a forma.
- Comandos que apagam estão marcados.
- Troque os nomes quitanda pelos seus.

## limites-que-mais-aparecem-na-aws
- Cota com "sim" pode aumentar, a pedido.
- Limite com "não" muda o desenho: descubra antes.
- Os valores são da documentação em janeiro de 2027.
- Conta nova pode começar com menos.

## portas-cidr-e-regras-prontas-na-aws
- A AWS reserva cinco endereços em cada sub-rede.
- Regra entre camadas usa o grupo, e não o endereço.
- Banco e SSH nunca ficam abertos para 0.0.0.0/0.
- Security group lembra da conversa; NACL, não.

## politicas-iam-prontas-para-adaptar
- Troque o número da conta, a região e os nomes.
- Balde e objeto são dois recursos diferentes.
- Negação vale mais que qualquer permissão.
- Teste o que deve passar e o que deve ser barrado.

## tabela-de-servicos-aws-azure-e-google-cloud
- Os problemas são os mesmos; os nomes mudam.
- Equivalente quer dizer parecido, e não igual.
- Rede, contas e permissões são as maiores diferenças.
- Os nomes são de janeiro de 2027.

## nomes-que-mudaram-e-servicos-encerrados-na-aws
- Há três situações: manutenção, encerramento marcado e fim.
- Em manutenção, quem usa continua; conta nova não entra.
- Nos comandos, o nome antigo costuma ficar.
- Confira a página oficial antes de escolher.

## lista-de-conferencia-antes-de-ir-para-producao-na-aws
- Cada item pede uma prova, e não um "acho que sim".
- Comece pelos que não têm volta.
- Nem todo sistema precisa de todos.
- Marque quem conferiu, e em que dia.

## iam-na-aws
- Define quem pode fazer o quê, e em quais recursos, por políticas em JSON.
- Dê só o necessário: liberar tudo “para funcionar” costuma ficar para sempre.
- Prefira funções (roles), com credenciais temporárias, a chaves fixas.

## aws-lambda
- Executa uma função em resposta a eventos, sem servidor para administrar.
- O mesmo evento pode chegar mais de uma vez: a função precisa ser idempotente.
- Dura no máximo 15 minutos, tem partida a frio, e o ambiente é temporário.

## amazon-s3
- Guarda arquivos como objetos, cada um com uma chave, dentro de buckets.
- Mantenha o bucket privado e entregue o arquivo por uma URL assinada.
- Não é um disco nem um banco: alterar um trecho exige enviar o objeto de novo.

## galeria-de-fotos-na-aws
- O projeto guarda álbuns de família e reage a cada foto que chega, sem nenhum servidor ligado à espera.
- Cinco perigos guiam o desenho: envio pesado, aviso repetido, foto estragada, foto exposta e conta alta.
- Nada foi criado numa conta de verdade: usamos provedor simulado e um emulador no próprio computador.
- Uma página com 50 fotos caiu de 92 MB para menos de 1 MB.

## galeria-de-fotos-na-aws-arquitetura
- O domínio diz o que é uma foto e os três estados em que ela pode estar.
- Os casos de uso falam com quatro portas: armazém, catálogo, estúdio e vitrine.
- A Lambda é só uma casca: traduz o evento da AWS e chama o caso de uso.
- Erro definitivo e erro passageiro são coisas diferentes, e a regra sabe separar os dois.

## galeria-de-fotos-na-aws-envio
- A API entrega um formulário assinado: um arquivo, um nome, um tipo, 25 MB no máximo e cinco minutos.
- Quem é a pessoa vem do crachá conferido na entrada, e nunca do corpo do pedido.
- O endereço da foto é escolhido pelo servidor, então ninguém grava por cima da foto de outro.
- O navegador só pode enviar a partir do endereço do seu site.

## galeria-de-fotos-na-aws-fila
- A fila entre o S3 e a função absorve picos e guarda o que ainda não foi feito.
- A AWS promete entregar o aviso pelo menos uma vez. Às vezes são duas.
- Quem decide o vencedor é uma gravação com condição: só muda se ainda estava esperando.
- Uma foto com problema volta sozinha para a fila, sem arrastar as vizinhas do lote.

## galeria-de-fotos-na-aws-reducao
- A original é aberta uma vez, já encolhendo, e a miniatura sai da cópia média.
- As cópias saem sem os dados escondidos da foto, inclusive o lugar onde ela foi tirada.
- Um arquivo minúsculo pode se declarar gigante, e a função se recusa a abri-lo.
- Cada função tem o próprio papel, só com as ações que usa.

## galeria-de-fotos-na-aws-vitrine
- A tabela é organizada pela pergunta: todas as fotos deste álbum, da mais nova para a mais antiga.
- Uma assinatura vale para o álbum inteiro, em vez de uma para cada foto.
- O endereço se repete dentro da mesma hora, e o navegador aproveita o que já baixou.
- O balde só responde à vitrine, e a vitrine só responde a quem tem assinatura.

## galeria-de-fotos-na-aws-desempenho
- A página do álbum ficou 138 vezes mais leve, e isso decide a conta inteira.
- Reduzir a foto abrindo uma vez só gastou 137 ms de processador, contra 234 ms.
- Com falhas e avisos repetidos, a versão cuidadosa não refez nenhuma redução.
- Pela lista oficial, 100 mil fotos por mês sairiam por US$ 61, contra US$ 1.190 entregando as originais.

## galeria-de-fotos-na-aws-testes-e-entrega
- Dezoito testes conferem a regra e as funções em poucos segundos, sem rede.
- Cinco testes percorrem o caminho inteiro no emulador, com falha e repetição provocadas.
- Sete testes do Terraform guardam as linhas que ninguém nota quando somem.
- O que só a nuvem prova está numa lista, para fazer na conta de treino.
