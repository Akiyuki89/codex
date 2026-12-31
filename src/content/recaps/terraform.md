## declarativo-e-imperativo-na-infraestrutura
- Imperativo é a lista de passos; declarativo é a descrição do resultado.
- Um script imperativo precisa prever cada situação de partida.
- No declarativo, a ferramenta compara o que existe com o que você pediu.
- Apagar uma linha do código declarativo é pedir para remover aquilo.

## o-que-e-o-terraform
- O Terraform é um programa só, que roda no seu terminal.
- Ele fala com cada nuvem por meio de um plugin, o provider.
- Três fontes entram na conta: o código, o estado e o mundo real.
- O plano mostra a diferença; o apply a executa.
- Nada fica rodando depois: ele trabalha e termina.

## terraform-e-opentofu
- Em 2023, o Terraform trocou a licença, e a comunidade criou o OpenTofu a partir da versão anterior.
- A linguagem e quase todos os comandos são os mesmos.
- Usar o Terraform na sua empresa continua permitido, inclusive de graça.
- A restrição atinge quem vende um produto que concorre com a HashiCorp.
- Cada um ganhou recursos próprios, e trocar fica mais difícil com o tempo.

## terraform-cloudformation-pulumi-e-ansible
- Terraform serve para muitas nuvens, com linguagem própria.
- CloudFormation é da AWS e só cuida da AWS.
- Pulumi faz o mesmo que o Terraform, com linguagens de programação.
- Ansible configura o que roda dentro da máquina.
- Terraform e Ansible costumam trabalhar juntos.

## instalar-o-terraform
- O Terraform é um executável único.
- No Windows, use winget ou o WSL; no Mac, Homebrew; no Linux, o repositório oficial.
- Confira com terraform version.
- Fixe a versão no projeto com required_version.
- Para vários projetos, um gerenciador como o tfenv troca de versão sozinho.

## primeiro-recurso-no-terraform
- Um projeto é uma pasta com arquivos .tf.
- O sinal de mais cria, o til altera e o de menos apaga.
- O apply mostra o plano de novo e espera você escrever yes.
- Mudar o código e aplicar altera só a diferença.
- Ao terminar o treino, use destroy para não pagar por nada esquecido.

## idempotencia-na-infraestrutura
- Idempotente é o que pode ser repetido sem mudar o resultado.
- O Terraform compara antes de agir, e por isso é idempotente por natureza.
- Um apply que falhou no meio pode ser rodado de novo.
- Valores que mudam a cada execução, como a hora atual, quebram a idempotência.

## desvio-de-configuracao
- Drift é a diferença entre o código e o que existe de verdade.
- Ele nasce de cliques no painel, scripts e outras ferramentas.
- O plano revela o drift ao consultar o recurso real.
- Você decide: desfazer a mudança ou levá-la para o código.

## sintaxe-do-hcl
- Um argumento é nome, sinal de igual e valor.
- Um bloco é um tipo, etiquetas entre aspas e chaves.
- A ordem dos blocos no arquivo não importa.
- Textos usam aspas duplas; valores entram com cifrão e chaves.
- Texto de várias linhas usa a marca de heredoc.

## variaveis-de-entrada-no-terraform
- Uma variável é um campo em branco que alguém preenche de fora.
- Sem default, o Terraform pergunta ou para com erro.
- No código, o valor é lido com var e o nome.
- Descreva cada variável: a descrição aparece para quem usa.
- Crie variável só para o que muda de verdade.

## tipos-no-terraform
- string, number e bool guardam um valor só.
- list guarda em ordem; set guarda sem ordem e sem repetir.
- map dá nome a cada valor, todos do mesmo tipo.
- object é uma ficha com campos de tipos diferentes.
- optional deixa um campo da ficha em branco ou com um padrão.

## arquivos-tfvars
- Um arquivo tfvars guarda só nomes e valores.
- terraform.tfvars e os terminados em .auto.tfvars são lidos sozinhos.
- Outros nomes precisam da opção -var-file.
- Vence quem fala por último: linha de comando, arquivos, ambiente e padrão.
- Senha não vai em tfvars que entra no Git.

## locals-no-terraform
- Local é um apelido para uma expressão dentro do projeto.
- Quem usa o projeto não consegue mudar um local.
- O bloco é locals, no plural; o uso é local, no singular.
- Serve para nomes padronizados, etiquetas e escolhas por ambiente.

## outputs-no-terraform
- Output é um valor que o projeto mostra no fim do apply.
- terraform output lê de novo, sem planejar nada.
- Use a opção raw em scripts e a json para listas e mapas.
- Em um módulo, o output é o único jeito de enxergar dentro dele.

## expressoes-e-condicionais-no-terraform
- Uma expressão é qualquer coisa que resulta em um valor.
- A condicional tem a forma condição, interrogação, valor se sim, dois-pontos, valor se não.
- Os dois lados precisam ser do mesmo tipo.
- count com zero ou um liga e desliga um recurso inteiro.

## funcoes-do-terraform
- Função recebe valores entre parênteses e devolve outro.
- Você não cria funções em HCL; usa as que já vêm e as dos providers.
- merge junta mapas, e o último vence.
- templatefile preenche um arquivo com valores.
- cidrsubnet reparte uma rede sem conta na mão.

## for-e-splat-no-terraform
- A expressão for cria uma coleção nova a partir de outra.
- Colchetes devolvem lista; chaves devolvem mapa.
- O if no fim filtra.
- O splat pega o mesmo campo de todos os itens.
- A expressão for não cria recursos; quem cria é o for_each.

## validacao-de-variaveis-no-terraform
- validation testa o valor antes de planejar qualquer coisa.
- condition precisa ser verdadeira; error_message explica o conserto.
- Uma variável pode ter vários blocos de validação.
- Desde a versão 1.9, a regra pode olhar outras variáveis.

## valores-sensiveis-e-efemeros
- sensitive troca o valor por uma etiqueta na tela.
- O valor sensível continua em texto puro no estado.
- ephemeral nunca vai para o plano nem para o estado.
- Um valor efêmero só pode entrar em lugares que não guardam.

## organizar-arquivos-tf
- O Terraform junta todos os .tf da pasta; a divisão é para as pessoas.
- Subpastas não são lidas sozinhas.
- Separe variáveis, saídas e versões; divida o resto por assunto.
- O arquivo de lock vai para o Git; o estado e a pasta .terraform, não.

## o-que-e-um-provider
- Provider é um plugin baixado pelo terraform init.
- Cada um ensina ao Terraform os recursos de um serviço.
- required_providers diz qual baixar; o bloco provider diz como configurar.
- Existem milhares no Terraform Registry, de nuvens a GitHub e Grafana.
- Credencial nunca fica escrita no bloco provider.

## versoes-e-lock-do-terraform
- A restrição diz o que é aceito; o lock diz o que foi escolhido.
- O sinal til e maior deixa mudar só o último número escrito.
- O arquivo de lock vai para o Git.
- Para subir de versão, rode init com a opção upgrade.

## alias-de-provider
- O primeiro bloco provider é o padrão.
- Os outros recebem um alias.
- No recurso, o argumento provider escolhe qual usar.
- O caso mais comum é duas regiões da AWS.

## resources-no-terraform
- Um resource é uma peça que o Terraform cuida do nascimento ao fim.
- O endereço dele é o tipo, ponto, o apelido.
- Alguns campos mudam no lugar; outros obrigam a criar de novo.
- Depois de criado, você lê os campos dele em outros blocos.

## data-sources-no-terraform
- data consulta; resource cria e cuida.
- O Terraform nunca altera nem apaga o que vem de um data.
- A leitura costuma acontecer durante o plano.
- Se não encontrar, ou encontrar mais de um, dá erro.

## dependencias-no-terraform
- Citar um recurso dentro de outro já cria a ordem.
- O que não tem ligação é criado ao mesmo tempo.
- Apagar segue a ordem contrária.
- depends_on serve para ligações que o código não mostra.
- Duas peças que dependem uma da outra formam um ciclo, que é erro.

## count-e-for-each
- count cria N cópias numeradas a partir de zero.
- for_each cria uma cópia para cada nome.
- Tirar um item do meio com count renumera os seguintes.
- Prefira for_each; deixe count para ligar e desligar.
- As chaves do for_each precisam ser conhecidas durante o plano.

## blocos-dynamic
- dynamic gera blocos internos a partir de uma coleção.
- A etiqueta do dynamic é o nome do bloco gerado.
- Dentro de content, o item se lê pelo nome do bloco.
- Com uma lista vazia, nenhum bloco é gerado.
- Se são sempre as mesmas duas ou três regras, escreva à mão.

## lifecycle-no-terraform
- create_before_destroy troca sem deixar um buraco no meio.
- prevent_destroy faz o plano falhar se for apagar.
- ignore_changes deixa um campo por conta de outra pessoa ou sistema.
- As regras só valem enquanto o bloco está no código.

## provisioners-no-terraform
- Um provisioner roda um comando quando o recurso é criado.
- O Terraform não sabe o que o comando fez e não o coloca no plano.
- Se o comando falha, o recurso fica marcado para ser recriado.
- Prefira script de inicialização, imagem pronta ou Ansible.

## recursos-efemeros-e-write-only
- Um bloco ephemeral busca ou gera um valor que ninguém grava.
- Um argumento write-only recebe o valor, manda e esquece.
- Por esquecer, o Terraform precisa de um número de versão para saber quando reenviar.
- O bloco ephemeral pede a versão 1.10; os write-only, a 1.11.

## terraform-init
- init prepara a pasta e não cria nada na nuvem.
- Rode de novo ao mudar provider, módulo ou backend.
- upgrade procura versões mais novas dentro da faixa.
- migrate-state leva o estado de um lugar para outro.

## terraform-fmt-e-validate
- fmt alinha e padroniza os arquivos.
- fmt com check só avisa, e serve para o CI.
- validate confere nomes, tipos e referências.
- validate não sabe se a nuvem vai aceitar.

## terraform-plan
- O plano compara código, estado e mundo real.
- Comece pela última linha e procure a palavra destroy.
- must be replaced quer dizer apagar e criar de novo.
- known after apply é um valor que só a nuvem sabe.
- Guarde o plano em arquivo para aplicar exatamente o que leu.

## terraform-apply
- Sem arquivo de plano, ele planeja, mostra e pergunta.
- Com arquivo de plano, executa direto, sem perguntar.
- Se falha no meio, o que foi feito fica feito e anotado.
- Ctrl+C uma vez para com cuidado; duas vezes pode perder a anotação.

## terraform-destroy
- destroy apaga tudo que está no estado do projeto.
- Ele mostra o plano e pede yes, como o apply.
- Para apagar uma peça, tire o bloco do código e aplique.
- O que foi criado à mão continua lá.
- Dados apagados não voltam com um novo apply.

## terraform-show-e-output
- show sem nada mostra o estado inteiro.
- show com um arquivo de plano mostra o plano guardado.
- output mostra só as respostas do projeto.
- A opção json serve para scripts; não leia o arquivo de estado direto.

## terraform-console
- O console avalia expressões com as variáveis e o estado do projeto.
- Ele não muda nada na infraestrutura.
- Serve para montar uma expressão difícil aos poucos.
- Também aceita a expressão pela entrada, em uma linha só.

## target-e-replace-no-terraform
- target limita o plano a um recurso e ao que ele precisa.
- replace apaga e cria de novo um recurso que está com defeito.
- replace substituiu o antigo comando taint.
- Depois de usar target, rode um plano completo.

## grafo-de-dependencias-do-terraform
- O grafo liga cada peça às que ela precisa.
- Peças sem ligação são feitas ao mesmo tempo, até dez por vez.
- terraform graph desenha esse mapa.
- O tempo total é o do caminho mais longo, e não a soma de tudo.

## autocompletar-e-atalhos-do-terraform
- install-autocomplete liga a tecla Tab.
- chdir roda em outra pasta sem sair da atual.
- TF_CLI_ARGS acrescenta opções a todos os comandos.
- O arquivo terraformrc guarda as suas preferências.
- Não crie atalho que aplique sem mostrar o plano.

## o-que-o-state-guarda
- O estado liga o apelido do código ao identificador da nuvem.
- Ele guarda todos os atributos de cada recurso, inclusive senhas.
- serial aumenta a cada mudança; lineage identifica a família do arquivo.
- Sem ele, o Terraform acha que nada existe.

## backend-local-e-remoto
- Backend é o lugar onde o estado mora.
- O local é um arquivo na pasta, bom para estudar.
- O remoto permite trabalhar em time, com trava e histórico.
- Trocar de backend pede init com a opção migrate-state.

## backend-s3-do-terraform
- O estado vira um arquivo em um bucket seu.
- use_lockfile cria a trava no próprio bucket.
- A tabela do DynamoDB não é mais necessária.
- Ligue o versionamento para poder voltar atrás.
- Dê uma chave diferente a cada projeto e ambiente.

## backend-gcs-e-azure
- O backend gcs usa um bucket do Cloud Storage.
- O azurerm usa um contêiner em uma conta de armazenamento.
- Os dois travam sozinhos, sem configurar nada.
- Prefira o login da nuvem a chaves de acesso.

## hcp-terraform
- HCP Terraform é o antigo Terraform Cloud.
- Ele guarda o estado, trava e versiona sem você criar bucket.
- Pode executar o plano e o apply nos servidores dele.
- O workspace dele é diferente do workspace da linha de comando.
- Há um plano grátis com limite de recursos gerenciados.

## trava-do-state
- Quem começa um plano ou apply pega a trava.
- O segundo recebe um erro com o nome de quem está usando.
- lock-timeout faz esperar em vez de falhar.
- force-unlock solta uma trava esquecida, depois de você ter certeza.

## comandos-de-state
- list e show só leem.
- mv troca o endereço de um recurso.
- rm faz o Terraform esquecer, sem apagar da nuvem.
- pull baixa uma cópia; push grava, e quase nunca se usa.
- Para o time, prefira os blocos moved e removed, que passam por revisão.

## importar-recursos-no-terraform
- Importar é ligar um recurso existente a um bloco do código.
- O bloco import faz isso dentro do plano, com revisão.
- generate-config-out escreve um rascunho do código.
- A importação está pronta quando o plano não quer mudar nada.

## blocos-moved-e-removed
- moved avisa que o endereço mudou, e não o recurso.
- Serve para renomear, trocar count por for_each e mudar para um módulo.
- removed com destroy falso faz esquecer sem apagar.
- Os dois aparecem no plano e passam por revisão.

## segredos-no-state
- Todo atributo de um recurso vai para o estado, inclusive o sensível.
- sensitive só esconde da tela.
- Valores efêmeros e argumentos write-only não são gravados.
- Se o arquivo vazou, troque as senhas; apagar o arquivo não basta.

## recuperar-um-state
- A primeira regra é não rodar apply.
- Com versionamento no bucket, voltar é uma questão de minutos.
- O arquivo backup guarda a versão anterior no backend local.
- Sem cópia nenhuma, importe recurso por recurso.
- A infraestrutura continua funcionando enquanto isso.

## o-que-e-um-modulo-terraform
- Todo projeto já é um módulo, o módulo raiz.
- Um módulo recebe variáveis, cria recursos e devolve outputs.
- O mesmo módulo pode ser chamado várias vezes, com valores diferentes.
- Os recursos dele ganham um endereço com o nome da chamada.

## primeiro-modulo-terraform
- Comece de um código que já funciona.
- Mova os blocos para uma pasta e troque valores fixos por variáveis.
- Devolva por outputs o que os outros vão precisar.
- Use o bloco moved para não recriar o que já está no ar.

## entradas-e-saidas-de-modulo
- As variáveis e os outputs são o contrato do módulo.
- Dê padrão seguro a tudo que puder.
- Agrupe opções ligadas em um objeto com campos opcionais.
- Recuse valores errados com validation.
- Devolva identificadores, e não o recurso inteiro.

## modulos-do-terraform-registry
- O Registry tem módulos públicos, com documentação e versões.
- A origem é namespace, nome e provider.
- Fixe sempre a versão.
- Leia o código: ele vai rodar com as suas permissões.

## versionar-modulos-terraform
- Um módulo pode ser chamado direto de um repositório Git.
- O parâmetro ref escolhe a etiqueta ou o commit.
- Suba o primeiro número quando a mudança quebrar quem usa.
- Cada projeto atualiza quando estiver pronto.

## composicao-de-modulos
- Cada módulo faz uma coisa.
- A raiz liga a saída de um à entrada do outro.
- Um módulo deve receber o que precisa, e não ir buscar.
- Evite módulo dentro de módulo dentro de módulo.

## modulos-com-for-each
- for_each funciona em módulos como em recursos.
- Cada cópia é identificada por uma chave.
- Para ler todas as saídas, use uma expressão for.
- Módulo com bloco provider dentro não aceita for_each.

## providers-para-modulos
- O módulo declara só a exigência, e não a configuração.
- O provider padrão da raiz passa sozinho para os módulos.
- Um alias precisa ser passado com o argumento providers.
- configuration_aliases diz que o módulo precisa de dois.

## terraform-docs
- terraform-docs gera a tabela de entradas e saídas.
- O texto vem das descriptions que você escreveu.
- Os marcadores no README dizem onde a tabela entra.
- No CI, ele avisa se o README ficou velho.

## quando-nao-criar-um-modulo
- Módulo que só repassa variáveis não ajuda ninguém.
- Espere a segunda ou a terceira repetição.
- Um bom módulo traz uma decisão junto.
- Repetir um pouco é mais barato que a abstração errada.

## ambientes-no-terraform
- Um ambiente de teste deve ter a mesma forma da produção, em tamanho menor.
- Cada ambiente precisa do seu estado, separado.
- O ideal é que cada um tenha a sua conta na nuvem.
- As diferenças ficam em variáveis, e não no código.

## workspaces-do-terraform
- Um workspace é outro arquivo de estado para o mesmo código.
- Todo projeto começa no workspace default.
- terraform.workspace dá o nome do atual, para usar no código.
- Não há aviso na tela sobre em qual você está.

## pastas-por-ambiente
- Cada ambiente tem pasta, backend e valores próprios.
- O código de verdade fica nos módulos, compartilhado.
- Você sabe onde está pelo caminho da pasta.
- O custo é repetir alguns arquivos pequenos.

## dividir-o-state-em-camadas
- Cada camada é um projeto com o seu estado.
- Separe pelo ritmo de mudança e por quem cuida.
- Um erro só alcança o que está no mesmo estado.
- As camadas se aplicam de baixo para cima.

## compartilhar-dados-entre-states
- terraform_remote_state lê os outputs de outro projeto.
- Quem lê o estado do outro consegue ler tudo que há nele.
- Publicar o valor em um lugar próprio dá mais controle.
- Buscar pela etiqueta também funciona, com data source.

## terragrunt
- Terragrunt chama o Terraform por você, com arquivos menores.
- O backend é escrito uma vez e herdado pelas pastas.
- dependency lê a saída de outra pasta.
- run com a opção all aplica várias pastas na ordem.
- Só compensa quando a repetição já incomoda.

## terraform-stacks
- Um Stack junta vários módulos, chamados componentes.
- Cada deployment é uma cópia completa, com os seus valores.
- Uma mudança percorre as cópias na ordem que você definir.
- Exige o HCP Terraform; o OpenTofu não tem.

## monorepo-ou-varios-repositorios-de-iac
- Um repositório só facilita ver e mudar tudo junto.
- Vários separam acesso e ritmo de cada time.
- O que é de uma aplicação pode morar com ela.
- Repositório e estado são decisões separadas.

## nomes-e-etiquetas-na-infraestrutura
- O nome deve dizer empresa, ambiente e função.
- Etiquetas permitem achar, cobrar e limpar.
- default_tags põe etiquetas em todos os recursos de uma vez.
- Quatro etiquetas usadas valem mais que vinte esquecidas.

## oidc-para-o-terraform
- Chave fixa em segredo do CI pode vazar e vale para sempre.
- Com OIDC, o CI apresenta um crachá assinado e recebe acesso temporário.
- A nuvem confere repositório, branch e ambiente antes de aceitar.
- A condição do sub é o que impede outro repositório de entrar.
- Repositórios novos trazem números no sub, e a regra precisa tê-los.

## menor-privilegio-para-o-terraform
- Quem planeja só precisa ler; quem aplica precisa escrever.
- Cada camada pode ter o seu papel, com o seu alcance.
- Um limite de permissões impede o robô de criar um admin.
- Descubra o necessário pelos registros de acesso.

## segredos-no-terraform
- O melhor segredo é o que não existe.
- Deixe a nuvem criar e guardar a senha do banco.
- Se o Terraform precisa ler, use ephemeral.
- Nunca escreva segredo em arquivo tf ou tfvars versionado.

## proteger-o-state
- Ler o estado equivale a ler as senhas do projeto.
- Bloqueie o acesso público e exija conexão segura.
- Criptografe com uma chave KMS sua.
- Ligue versões e registro de acesso.
- Separe por caminho quem pode mexer em cada ambiente.

## trivy-e-checkov-no-terraform
- O scanner lê os arquivos tf e compara com regras conhecidas.
- Ele acha banco público, bucket aberto e disco sem criptografia.
- Ele também deixa passar coisas graves, e não substitui a revisão.
- O tfsec foi incorporado ao Trivy.
- Exceções precisam de um motivo escrito.

## politica-como-codigo
- A política lê o plano em JSON e devolve uma lista de proibições.
- OPA usa a linguagem Rego e é gratuito.
- Sentinel e Terraform Policy são da HashiCorp.
- Teste a política como se testa qualquer código.

## revisao-de-mudancas-de-infraestrutura
- Leia o plano antes do código.
- Procure o que será apagado ou recriado.
- Pergunte como se desfaz.
- Deixe estilo e formatação para as máquinas.

## auditoria-da-infraestrutura
- O Git diz quem pediu e quem aprovou.
- O CI diz quando e com qual plano foi aplicado.
- O registro da nuvem diz quem de fato fez a chamada.
- Dê ao robô uma identidade própria, com o número da execução.

## etiquetas-obrigatorias
- default_tags resolve a maior parte sem esforço.
- Uma política sobre o plano barra o que escapou.
- tags_all mostra as etiquetas finais, com as do provider somadas.
- A nuvem também pode recusar recursos sem etiqueta.

## tflint
- validate confere a gramática; TFLint confere se faz sentido na nuvem.
- Ele acha variável sem uso, tipo faltando e máquina inexistente.
- As regras de cada nuvem vêm em um plugin.
- Roda em segundos e não precisa de senha.

## terraform-test
- Os testes ficam em arquivos com final tftest.hcl.
- Cada bloco run é um plano ou um apply com conferências.
- expect_failures confere que um valor errado é recusado.
- No fim, ele apaga o que criou.

## mocks-no-terraform-test
- mock_provider troca a nuvem por um dublê.
- Os campos que a nuvem preencheria ganham valores inventados.
- Você pode fixar esses valores quando importam.
- O mock testa a sua lógica, e não a nuvem.

## terratest
- Terratest é uma biblioteca de Go para testar infraestrutura.
- Ele aplica, confere por fora e destrói no fim.
- A conferência pode ser uma requisição HTTP ou uma consulta.
- Para testar só valores, terraform test é mais direto.

## preconditions-postconditions-e-check
- precondition confere antes de criar e barra o plano.
- postcondition confere o resultado e barra o que depende dele.
- check confere no fim e só avisa, sem parar nada.
- validation confere uma variável; os outros enxergam recursos e dados.

## mensagens-de-erro-do-terraform
- O título diz o tipo do problema.
- A linha do arquivo diz onde olhar.
- O valor atual mostra o que o Terraform recebeu.
- O texto final costuma trazer a solução.
- Conserte o primeiro erro e rode de novo.

## logs-do-terraform
- TF_LOG liga o log, em cinco níveis de detalhe.
- TF_LOG_PATH manda para um arquivo.
- Dá para ligar só o do provider, que é onde estão as chamadas.
- O log pode conter segredos: não cole em fórum sem ler.

## erros-comuns-no-terraform
- Ciclo acontece quando duas peças precisam uma da outra.
- for_each precisa de chaves conhecidas antes do apply.
- Quota é um limite da conta, e pode ser aumentado.
- Já existe quer dizer importar, e não apagar.

## detectar-e-corrigir-drift
- Drift é a diferença entre o código e o que existe.
- O plano mostra o drift porque relê a nuvem.
- refresh-only separa o que mudou por fora do que você quer mudar.
- Decida quem está certo antes de aplicar.

## atualizar-versoes-do-terraform
- Atualize aos poucos e com frequência.
- Versão do meio é tranquila; a primeira pede ler o guia.
- Separe a atualização das outras mudanças.
- Depois de atualizar, o plano deve ficar vazio.

## terraform-com-pull-request
- Toda mudança passa por um pull request.
- O robô confere e mostra o plano; uma pessoa aprova.
- Só o robô aplica, e em um lugar só.
- A main descreve o que está no ar.

## terraform-no-github-actions
- Um workflow planeja no pull request, outro aplica na main.
- O login na nuvem é por OIDC, sem chave guardada.
- concurrency põe os apply em fila.
- Fixe a versão do Terraform, igual à do time.

## aplicar-o-mesmo-plano
- O plano salvo é uma lista fechada de ações.
- Se o estado mudou, o Terraform recusa o plano velho.
- Leve o arquivo de um job a outro como artefato.
- O arquivo contém segredos: guarde por pouco tempo.

## plano-no-pull-request
- O plano precisa estar onde a revisão acontece.
- Um comentário só, atualizado, em vez de um por commit.
- Mostre o resumo primeiro e esconda os detalhes.
- Cuidado com o limite de tamanho e com repositório público.

## atlantis
- Atlantis é um servidor seu, gratuito e de código aberto.
- Ele planeja sozinho e aplica quando alguém comenta.
- Trava a pasta enquanto o pull request está aberto.
- Aplica antes do merge, com o plano revisado.
- O servidor tem a chave da nuvem: proteja-o.

## execucoes-remotas-no-hcp-terraform
- Na execução remota, o terminal só mostra o que acontece lá.
- Ligado ao Git, cada pull request ganha um plano sozinho.
- Um push na main cria uma execução que espera confirmação.
- O login na nuvem pode ser por OIDC, sem chave guardada.

## aprovacao-para-producao-no-terraform
- Um environment pausa o job até alguém aprovar.
- O login de produção só funciona dentro dele.
- Quem aprova precisa ver o plano final.
- Mudança pequena pode passar sem espera, se a política permitir.

## drift-com-agendamento
- Um workflow agendado roda o plano sem aplicar.
- O código de saída 2 quer dizer que há diferença.
- Uma issue aberta por vez, atualizada, evita ruído.
- Só avise do que alguém vai resolver.

## ambientes-temporarios-por-pull-request
- Cada pull request ganha um workspace e um endereço próprios.
- O nome de tudo leva o número do pull request.
- Ao fechar, um workflow destrói o ambiente.
- Uma faxina noturna apaga o que escapou.
- Só compense o custo se alguém vai mesmo abrir o endereço.

## provider-da-aws-no-terraform
- O provider usa o mesmo login da AWS CLI.
- Prefira o login pelo navegador a chaves guardadas.
- allowed_account_ids impede aplicar na conta errada.
- default_tags etiqueta tudo de uma vez.

## vpc-com-terraform
- A VPC é a sua rede particular na AWS.
- Sub-rede pública tem rota para a internet; privada, não.
- Use duas zonas, no mínimo.
- O NAT Gateway custa por hora: decida se precisa.

## security-groups-com-terraform
- Um security group é um firewall preso ao recurso.
- Sem regra de entrada, ninguém entra.
- Aponte para outro grupo em vez de escrever endereços.
- Uma regra por bloco, com descrição.

## ec2-auto-scaling-com-terraform
- O launch template é o molde do servidor.
- O Auto Scaling Group mantém a quantidade que você pediu.
- Se um servidor morre, outro nasce sozinho.
- Mudou o molde, os servidores são trocados aos poucos.

## load-balancer-com-terraform
- O balanceador é a porta única para vários servidores.
- O target group é a lista de quem atende.
- A verificação de saúde tira do ar quem não responde.
- A porta 80 só redireciona para a 443.

## s3-com-terraform
- O nome do bucket é único no mundo inteiro.
- Cada assunto é um recurso à parte: versões, faxina, política.
- Buckets novos já nascem privados e criptografados.
- Regras de ciclo de vida evitam pagar por lixo.

## rds-com-terraform
- O RDS cuida de instalação, cópias e atualização do banco.
- Ele fica nas sub-redes privadas, sem endereço público.
- Deixe a AWS criar e guardar a senha.
- Ligue a proteção contra exclusão e a cópia final.
- Mudança de tamanho pode esperar a janela de manutenção.

## iam-com-terraform
- Um papel é um conjunto de permissões que alguém veste.
- A política de confiança diz quem pode vestir.
- A política de permissão diz o que se pode fazer.
- Escreva com policy_document, que confere e junta.

## ecs-fargate-com-terraform
- A definição de tarefa é a receita do contêiner.
- O serviço mantém o número de cópias no ar.
- Fargate dispensa cuidar de servidores.
- Há dois papéis: um para iniciar, outro para o seu programa.
- O circuit breaker volta à versão boa se a nova não sobe.

## eks-com-terraform
- O EKS é o Kubernetes em que a AWS cuida do painel de controle.
- O Auto Mode cuida também dos servidores.
- Use Terraform para o cluster e outra ferramenta para o que roda nele.
- O acesso das pessoas é dado por access entries.
- O cluster cobra por hora, mesmo vazio.

## lambda-e-api-gateway-com-terraform
- A Lambda roda uma função por chamada, sem servidor.
- archive_file empacota o código em um zip.
- O API Gateway dá o endereço na internet.
- Uma permissão à parte deixa o gateway chamar a função.
- Crie o grupo de logs para controlar a retenção.

## cloudfront-e-route-53-com-terraform
- O CloudFront entrega o site a partir do ponto mais próximo.
- O bucket fica privado, e só o CloudFront lê.
- O certificado do CloudFront precisa estar em us-east-1.
- A validação por DNS se faz com três recursos.

## provider-do-google-cloud-no-terraform
- O login vem do gcloud, com application-default.
- Tudo vive dentro de um projeto.
- Cada serviço tem uma API que precisa ser ligada.
- default_labels etiqueta os recursos do projeto.

## rede-e-compute-engine-com-terraform
- Crie a rede sem sub-redes automáticas.
- A regra de firewall mira uma etiqueta ou conta de serviço.
- O servidor não precisa de endereço público.
- O IAP dá acesso por SSH sem porta aberta para o mundo.

## cloud-run-com-terraform
- O Cloud Run roda um contêiner e já entrega um endereço HTTPS.
- Sem visitas, ele desce a zero e não cobra processamento.
- Público ou privado é uma permissão, e não uma porta.
- Segredos vêm do Secret Manager.

## cloud-sql-com-terraform
- O banco fica em uma rede do Google ligada à sua.
- A ligação entre as redes precisa existir antes dele.
- O login pode ser pela conta de serviço, sem senha.
- deletion_protection vem ligado por padrão.

## gke-com-terraform
- Autopilot cuida dos servidores e cobra pelo que os pods pedem.
- Standard deixa os servidores com você.
- Pods e serviços precisam de faixas próprias na sub-rede.
- O canal de versões atualiza o cluster sozinho.

## provider-do-azure-no-terraform
- O login vem do az login.
- A assinatura precisa ser informada.
- O bloco features é obrigatório, mesmo vazio.
- Todo recurso mora em um grupo de recursos.

## rede-virtual-do-azure-com-terraform
- A VNet pertence a uma região.
- O NSG é a lista de regras, presa à sub-rede.
- Regras têm prioridade, e a menor vence.
- Alguns serviços pedem uma sub-rede só para eles.

## app-service-e-container-apps-com-terraform
- App Service roda código ou contêiner em um plano com preço fixo.
- Container Apps roda contêineres e pode descer a zero.
- Os dois entregam HTTPS pronto.
- A identidade gerenciada dispensa senhas.

## aks-com-terraform
- O AKS é o Kubernetes gerenciado do Azure.
- O grupo de servidores do sistema vem dentro do cluster.
- Outros grupos são recursos separados.
- O acesso das pessoas passa pelo Entra ID.
- Um segundo grupo de recursos aparece sozinho.

## varias-nuvens-no-mesmo-projeto
- Um projeto pode ter vários providers.
- A saída de uma nuvem entra na outra como qualquer valor.
- O código não é portátil entre nuvens.
- Combinar serviços costuma valer; duplicar tudo, raramente.

## projeto-site-estatico-com-terraform
- O bucket fica privado, atrás do CloudFront.
- fileset encontra os arquivos do site.
- Cada arquivo precisa do tipo certo.
- O index tem cache curto; o resto, longo.

## projeto-tres-camadas-com-terraform
- Três camadas: entrada, aplicação e dados.
- Cada camada só fala com a vizinha.
- Um módulo por assunto, e a raiz liga os outputs.
- O teste confere que o banco não está aberto.

## projeto-conteineres-com-terraform
- O ECR guarda as imagens; o ECS roda; o ALB recebe.
- A etiqueta da imagem é o commit e não pode ser trocada.
- O serviço só recebe visita depois de saudável.
- Deploy é mudar uma variável e aplicar.

## projeto-kubernetes-com-terraform
- Dois projetos: um cria o cluster, o outro prepara o que há dentro.
- O segundo cuida de namespaces, limites e permissões.
- As aplicações ficam com Argo CD ou Helm.
- for_each cria um espaço para cada time.

## projeto-biblioteca-de-modulos
- Um repositório, várias pastas, uma etiqueta por módulo.
- Todo módulo tem exemplo, teste e README.
- O CI testa só o que mudou.
- Publicar é criar uma etiqueta no Git.

## migrar-infraestrutura-feita-a-mao
- Faça primeiro o inventário do que existe.
- Traga uma fatia por vez, da menos arriscada à mais.
- A fatia está pronta quando o plano não quer mudar nada.
- Só melhore depois de importar, nunca junto.
- Feche o painel para escrita quando terminar.

## certificacao-terraform-associate
- A prova atual é a 004, sobre o Terraform 1.12.
- São questões de múltipla escolha, em uma hora.
- Cobra a linguagem, o fluxo, o estado, os módulos e o HCP Terraform.
- Praticar vale mais que decorar.

## cheat-sheet-do-terraform
- O ciclo de todo dia é fmt, validate, plan e apply.
- Leia a última linha do plano antes do resto.
- moved, removed e import mudam o estado com revisão.
- Segredo não vai em arquivo nem em default.

## infraestrutura-como-codigo
- Você declara o resultado, e a ferramenta cria servidores, redes e bancos.
- Leia o `plan` antes do `apply`: algumas mudanças destroem e recriam o recurso.
- Mudança feita à mão no painel só aparece no próximo plano.

## estado-do-terraform
- O estado liga cada recurso do código ao recurso real.
- Pode conter senhas: não vai para o Git. Guarde em um backend remoto, com trava e acesso restrito.
- Não edite o arquivo à mão. Use os comandos `terraform state`.

## fundacao-com-terraform
- O projeto descreve a infraestrutura de uma empresa em três camadas, com dois ambientes.
- Cinco perigos guiam o desenho: erro que se espalha, dado apagado, porta aberta, duas pessoas ao mesmo tempo e plano lento.
- Nada foi criado numa conta de verdade: usamos provedor simulado e um emulador da AWS no próprio computador.
- Dividir o estado cortou os pedidos à nuvem de 2.101 para 141 em cada plano.

## fundacao-com-terraform-arquitetura
- O módulo diz como se constrói e não sabe em que ambiente está.
- A camada é o único lugar que conhece o estado, o provedor e o ambiente.
- Uma camada lê da outra só o contrato publicado, e nunca o estado inteiro.
- O contrato tem número de versão, e quem não entende a versão se recusa a trabalhar.

## fundacao-com-terraform-rede
- Cada zona recebe um número fixo, e é ele que escolhe os endereços.
- As sub-redes de dados não têm rota para a internet, nem de saída.
- O contrato recusa uma zona só, número repetido e faixa pequena, antes de criar qualquer coisa.
- Os testes usam provedor simulado e rodam em pouco mais de um segundo.

## fundacao-com-terraform-dados
- Banco e arquivos ficam numa camada própria, porque são o que não dá para refazer.
- A senha é criada e trocada pela AWS, e o estado guarda só o endereço dela.
- São quatro travas contra apagar, e cada uma cobre a falha da outra.
- O contrato publica a porta, o endereço e o porteiro do banco, sem publicar segredo.

## fundacao-com-terraform-aplicacao
- Só o balanceador aparece na internet, e só na porta 443.
- A regra de entrada no banco pertence à aplicação, e some junto com ela.
- Há dois papéis: um para ligar o contêiner e outro para o programa.
- A imagem entra pelo digest, para que a versão testada seja a que vai ao ar.

## fundacao-com-terraform-mudancas
- Mudar o nome no código, sem aviso, manda apagar o recurso e criar outro.
- O bloco moved diz que é o mesmo recurso com outro nome.
- O bloco import adota o que já existe, e o removed solta sem destruir.
- Uma política em Rego lê o plano e recusa o que apaga dados ou abre portas.

## fundacao-com-terraform-desempenho
- Quase todo o tempo de um plano é gasto perguntando à nuvem como cada recurso está.
- Com 900 recursos, foram 2.101 pedidos para mudar uma linha. No estado de um time, 141.
- O número de pedidos vale mais que os segundos, porque não depende da máquina nem da rede.
- Pular a conferência é rápido, e deixa de mostrar o que alguém mudou à mão.

## fundacao-com-terraform-testes-e-entrega
- Os testes com provedor simulado provam a conta, as recusas e a mudança de nome sem recriar.
- O emulador prova que as camadas se encontram, que a trava funciona e que a senha não vaza.
- A esteira entra na AWS com um crachá de poucos minutos, sem chave guardada.
- O que só uma conta de verdade prova está numa lista, à vista.
