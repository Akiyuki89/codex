## o-que-e-argo-cd
- O Argo CD roda dentro do Kubernetes e lê os seus manifestos de um repositório Git.
- Ele compara o combinado, que está no Git, com o real, que está no cluster.
- Quando há diferença, ele avisa ou corrige, conforme você configurar.
- Ele não testa código nem constrói imagem: isso continua no CI.

## gitops
- GitOps é um jeito de operar: o estado desejado fica no Git, e um agente o aplica sem parar.
- No modelo push, o CI empurra a mudança e guarda a chave do cluster. No pull, um agente de dentro busca a mudança.
- Voltar atrás é reverter um commit, com autor, data e motivo registrados.
- Reverter o manifesto não desfaz uma migração de banco.

## arquitetura-do-argo-cd
- O repo-server baixa o Git e transforma Helm, Kustomize ou YAML em manifestos prontos.
- O application-controller compara com o cluster e aplica a diferença.
- O argocd-server atende a tela, a linha de comando e os avisos do Git.
- O estado fica no próprio Kubernetes; o Redis é só um rascunho que pode ser refeito.

## instalar-o-argo-cd
- Instalar é aplicar um arquivo YAML oficial no namespace argocd.
- Use uma versão exata no endereço, e não a palavra stable, para saber o que está rodando.
- O server-side apply é obrigatório: há tipos grandes demais para o apply comum.
- Para mais de um nó e sem queda, existe o arquivo da pasta ha.

## primeiro-acesso-ao-argo-cd
- O port-forward abre um túnel do seu computador até o Argo CD, sem expor nada na internet.
- A senha inicial do admin é sorteada e fica num Secret até você apagá-lo.
- Troque a senha e apague o Secret logo no primeiro acesso.
- O aviso de certificado aparece porque o próprio Argo CD assinou o dele.

## git-de-laboratorio-do-argo-cd
- O laboratório usa o Gitea, um servidor Git leve, dentro do próprio cluster.
- O Argo CD usa o endereço de dentro do cluster, e você usa o do túnel.
- Com GitHub ou GitLab, só muda o endereço do repositório.
- Sem disco permanente, reiniciar o Pod apaga o repositório: é um brinquedo.

## primeira-aplicacao-no-argo-cd
- A Application liga uma pasta do Git a um namespace do cluster.
- Ela nasce OutOfSync, porque nada foi criado ainda.
- O sync cria os recursos, e a saúde diz se eles funcionam.
- Trocar de versão é fazer um commit, e não rodar kubectl.

## application-do-argo-cd
- A Application é um objeto do Kubernetes com três perguntas: de onde, para onde e com quais regras.
- Ela mora no namespace argocd, e o que ela cria vai para o namespace do destino.
- O endereço kubernetes.default.svc é o cluster em que o próprio Argo CD está.
- Prefira o arquivo YAML ao comando: ele pode ir para o Git.

## status-de-sync
- Synced quer dizer que o cluster está igual ao Git, e nada mais.
- OutOfSync quer dizer que há diferença: algo novo no Git ou algo mexido no cluster.
- Unknown quer dizer que ele não conseguiu comparar, em geral por erro ao ler o Git.
- Synced não quer dizer que funciona. Para isso existe a saúde.

## health-no-argo-cd
- A saúde diz se o que foi criado está funcionando, não se está igual ao Git.
- Progressing é esperando, Degraded é quebrado, Suspended é pausado de propósito.
- A saúde da aplicação é a do seu pior recurso.
- Sem readiness probe, um Pod quebrado por dentro aparece como saudável.

## como-o-argo-cd-percebe-mudancas
- Sem aviso, o Argo CD olha o Git a cada 120 segundos, mais um atraso sorteado de até 60.
- Com um webhook, o Git avisa e a mudança chega em cerca de um segundo.
- O targetRevision pode ser um ramo, uma tag, um commit ou uma faixa de versões.
- Refresh relê e compara; hard refresh joga fora também o rascunho guardado.

## apagar-uma-application
- Apagar com a CLI leva os recursos junto, a menos que você diga o contrário.
- Apagar com kubectl só leva os recursos se a Application tiver o finalizer.
- O finalizer é um lembrete: antes de sumir, limpe a casa.
- Para trocar de ferramenta sem derrubar nada, apague sem cascata.

## sincronizacao-no-argo-cd
- Sincronizar é aplicar no cluster o que o Git diz, em ordem e com registro.
- No modo manual, ele mostra a diferença e espera você.
- No modo automático, um commit novo vira publicação sem ninguém apertar nada.
- Apagar sobras e desfazer mexidas são duas chaves separadas, desligadas por padrão.

## self-heal
- Com selfHeal ligado, uma mudança feita direto no cluster é desfeita em segundos.
- Sem ele, a mudança aparece como OutOfSync e fica lá.
- Ele só vigia campos escritos no Git.
- Quem insiste em mexer no mesmo campo entra numa briga sem fim com ele.

## prune-no-argo-cd
- Tirar um arquivo do Git não apaga o recurso por padrão: ele fica OutOfSync.
- Com prune, o que saiu do Git sai do cluster.
- Comece com ele desligado e veja o que seria apagado antes de ligar.
- Uma pasta que sumiu ou ficou vazia não apaga nada: ele trava e avisa.

## opcoes-de-sync
- As opções valem para a aplicação toda, em syncOptions, ou para um recurso, numa anotação.
- A anotação do recurso ganha da opção da aplicação.
- Prune=false e Delete=false protegem discos e outros recursos preciosos.
- Replace e Force apagam e recriam: use só sabendo que haverá queda.

## diff-e-ignore-differences
- O diff mostra o cluster com o sinal de menor e o Git com o sinal de maior.
- OutOfSync logo depois do sync quer dizer que alguém mudou o recurso em seguida.
- O melhor conserto é tirar do Git o campo que tem outro dono.
- Quando não dá, ignore só aquele campo, daquele recurso.

## hooks-do-argo-cd
- Um hook é um recurso comum, quase sempre um Job, com uma anotação que diz quando rodar.
- Se o PreSync falhar, nada é publicado e a versão antiga segue no ar.
- O PostSync roda com tudo saudável, e o SyncFail roda quando dá errado.
- Hooks rodam em todo sync, então a tarefa precisa poder rodar duas vezes sem estrago.

## sync-waves
- A onda é um número: a menor vai primeiro, e todos começam na zero.
- A onda seguinte só começa quando a atual está saudável.
- Sem readiness probe, a onda passa cedo demais.
- Na poda, a ordem se inverte: a maior sai primeiro.

## janelas-de-sync
- A janela mora no projeto e vale para as aplicações que você apontar.
- Janela allow libera só naquele horário; janela deny proíbe naquele horário.
- Se as duas valem ao mesmo tempo, proibir ganha.
- Ela trava também o self-heal, então mudanças à mão ficam até a janela abrir.

## origens-do-argo-cd
- Se há Chart.yaml, é Helm. Se há kustomization.yaml, é Kustomize. Senão, é pasta comum.
- Numa pasta comum, ele lê só os arquivos do primeiro nível, a menos que você peça recurse.
- O resultado é sempre o mesmo tipo de coisa: uma lista de manifestos prontos.
- Você confere essa lista com argocd app manifests, antes de aplicar.

## kustomize-no-argo-cd
- A base guarda o que é igual; cada ambiente guarda só o que muda.
- A Application aponta para a pasta do ambiente, nunca para a base.
- Trocar a imagem é mudar uma linha no kustomization.yaml do ambiente.
- Dá para ajustar pela Application, mas isso esconde a mudança do histórico da pasta.

## helm-no-argo-cd
- O Argo CD roda helm template e aplica o resultado; ele não faz helm install.
- Por isso helm list não mostra nada, e helm rollback não funciona.
- Os valores vão em valuesObject, em arquivos do repositório ou nos dois.
- Fixe a versão do chart: uma faixa aberta publica sem você pedir.

## varias-origens-no-argo-cd
- Troque source por sources e liste cada origem.
- Dê um apelido a um repositório com ref e use os arquivos dele com o cifrão.
- O melhor uso é chart de fora com valores do seu Git.
- Não serve para juntar aplicações diferentes: para isso há App of Apps e ApplicationSet.

## manifestos-renderizados-no-argo-cd
- Uma linha de Helm pode mudar vinte recursos, e o pull request só mostra a linha.
- Renderizar é gravar no Git o YAML final, para a revisão mostrar o efeito real.
- O Source Hydrator faz isso pelo Argo CD, em outro ramo; ele está em beta.
- O ramo renderizado é gerado: ninguém edita à mão.

## appproject
- Toda aplicação pertence a um projeto. Sem escolher, ela cai no `default`, que libera tudo.
- O projeto limita três coisas: de onde vem, para onde vai e que tipo de recurso pode criar.
- Recurso de cluster é proibido até ser liberado. Recurso de namespace é liberado até ser proibido.
- O pedido fora do cercado é recusado, mesmo que o arquivo esteja no Git.

## repositorios-privados-no-argo-cd
- Repositório fechado sem credencial dá `authentication required` e a aplicação fica Unknown.
- A credencial é um Secret com um rótulo especial no namespace do Argo CD.
- `repository` vale para um endereço. `repo-creds` vale para todos que começam com aquele endereço.
- Dê só leitura, e nunca o token pessoal de alguém.

## usuarios-e-sso-no-argo-cd
- O usuário `admin` é um só para todo mundo: ninguém sabe quem fez o quê.
- Conta local serve para robôs e para um punhado de pessoas.
- Com SSO, a pessoa entra com a conta da empresa e o Argo CD recebe os grupos dela.
- Entrar não dá poder. O que cada um pode fazer está no RBAC.

## rbac-no-argo-cd
- Cada regra diz: este papel, neste tipo de coisa, pode esta ação, neste alvo.
- Uma linha `p` cria a permissão. Uma linha `g` põe a pessoa ou o grupo no papel.
- O alvo de uma aplicação é `projeto/nome`, então os projetos organizam as permissões.
- Teste a regra com `argocd admin settings rbac can` antes de aplicar.

## seguranca-do-argo-cd
- Na instalação padrão, o Argo CD tem poder total sobre o cluster.
- Quem escreve no repositório de entregas, na prática, escreve no cluster.
- Cinco portas para fechar: a tela, o repositório, os projetos, o namespace dele e os segredos.
- Com impersonation, cada projeto sincroniza com uma conta limitada, em vez da conta poderosa.

## app-of-apps
- Uma Application é um recurso do Kubernetes, então outra Application pode criá-la.
- Você aplica à mão só a raiz. As outras nascem de arquivos no Git.
- Por padrão a raiz não espera uma filha ficar saudável antes de criar a próxima. Dá para ligar essa espera.
- Quem escreve na pasta da raiz tem poder de administrador.

## applicationset
- O ApplicationSet junta um gerador, que dá a lista, com um molde, que dá a forma.
- Item novo na lista cria aplicação. Item que saiu da lista apaga a aplicação e os recursos dela.
- Não edite a aplicação gerada: o molde desfaz a mudança.
- Veja o resultado com `argocd appset generate` antes de aplicar.

## geradores-do-applicationset
- O gerador responde a uma pergunta: para cada o quê eu quero uma aplicação?
- Os cinco mais usados são list, git por pastas, git por arquivos, clusters e pull request.
- O matrix cruza dois geradores: cada serviço em cada cluster.
- Comece pelo mais direto que resolve. Misturas demais ficam difíceis de ler.

## varios-clusters-no-argo-cd
- Cadastrar um cluster cria nele uma conta de serviço e guarda a chave no namespace do Argo CD.
- A chave é um Secret com rótulo. Rótulos seus servem para escolher clusters.
- Um Argo CD central mostra tudo num lugar, mas concentra as chaves de todos.
- Um Argo CD por cluster isola melhor e dá mais trabalho para manter.

## estrutura-de-repositorios-gitops
- Separe o repositório do código do repositório das entregas.
- Use uma pasta por ambiente, todas na mesma branch.
- Branch por ambiente parece natural e vira uma fonte de diferenças que ninguém enxerga.
- As pastas também servem para dizer quem precisa aprovar o quê.

## promocao-entre-ambientes
- Promover é copiar um valor da pasta de teste para a pasta de produção, num pull request.
- Copie o digest, e não a tag: a tag pode mudar de dono, o digest não.
- Construa a imagem uma vez só. Imagem refeita para produção é imagem não testada.
- Confira o resultado renderizado antes de juntar.

## argo-cd-image-updater
- Ele olha o registry a cada dois minutos e procura uma versão nova que caiba na sua regra.
- Prefira que ele grave no Git. O outro modo altera só a aplicação no cluster.
- Use em ambiente de teste. Em produção, prefira uma promoção revisada.
- Desde a versão 1.0 ele é configurado por um recurso próprio, e não mais por anotações.

## ambientes-de-preview-no-argo-cd
- O gerador `pullRequest` cria uma aplicação para cada pull request aberto.
- Um rótulo no pull request decide quem ganha ambiente, e segura o gasto.
- Ao fechar, a aplicação é apagada, mas o namespace vazio fica.
- Trate a prévia como lugar sem segredo: o código dela ainda não foi revisado.

## segredos-no-gitops
- Um Secret do Kubernetes está em base64, que qualquer pessoa desfaz. Ele não pode ir para o Git.
- As saídas são guardar cifrado no Git ou guardar só o endereço do segredo.
- A documentação do Argo CD recomenda que o segredo seja resolvido no cluster de destino.
- Senha que já foi para o Git está vazada. Troque a senha, porque apagar o commit não basta.

## sealed-secrets
- O cluster tem um par de chaves. A pública lacra, a privada abre e nunca sai de lá.
- O arquivo lacrado pode ir para o Git, até num repositório público.
- O lacre vale para um nome e um namespace. Copiar para outro lugar não funciona.
- Sem cópia da chave privada, perder o cluster é perder todos os segredos lacrados.

## external-secrets-no-argo-cd
- No Git fica um pedido: busque este item naquele cofre e crie um Secret com este nome.
- O SecretStore diz como falar com o cofre. O ExternalSecret diz o que buscar.
- Trocar a senha no cofre não exige commit: o operador relê de tempos em tempos.
- O acesso ao cofre deve usar a identidade do cluster, sem senha fixa.

## rollback-no-argo-cd
- Reverter o commit é o rollback do GitOps: o Git e o cluster voltam juntos.
- O comando `argocd app rollback` volta o cluster sem mexer no Git, e exige o automático desligado.
- Depois dele a aplicação fica OutOfSync, e religar o automático traz o erro de volta.
- Nenhum dos dois desfaz mudança no banco de dados.

## argo-rollouts
- O Deployment troca as cópias e só pergunta se elas ligaram. Ele não sabe se o cliente está vendo erro.
- O Rollout tem quase o mesmo arquivo e troca a estratégia por blue/green ou canary.
- Ele é um programa separado do Argo CD, e um funciona sem o outro.
- Precisa estar instalado em cada cluster onde houver um Rollout.

## blue-green-com-argo-rollouts
- Duas versões ficam no ar, mas só uma atende o público.
- Um Service aponta para a versão ativa, outro para a prévia, e o Rollouts cuida dos dois.
- Promover é virar a chave: todo o público passa de uma vez.
- A versão antiga fica ligada por um tempo, para a volta ser imediata.

## canary-com-argo-rollouts
- As etapas dizem quanto liberar e quanto esperar.
- Sem um roteador de tráfego, a porcentagem é feita com o número de cópias.
- `promote` passa à próxima etapa, e `abort` manda todo mundo de volta para a versão estável.
- Abortar não muda o Git. Reverta o commit em seguida.

## analise-no-argo-rollouts
- O AnalysisTemplate diz o que medir, de quanto em quanto tempo e o que é aceitável.
- Se a conta falha, o Rollout aborta e o tráfego volta sozinho.
- Meça só a versão nova. A média das duas esconde o defeito.
- Sem acessos não há medida: garanta tráfego antes de confiar nela.

## problemas-comuns-do-argo-cd
- Comece pelas duas etiquetas: sync fala do Git, health fala do programa.
- Unknown é problema de leitura: repositório, credencial ou montagem.
- OutOfSync que nunca some quase sempre é outro programa mexendo no mesmo campo.
- Degraded e Progressing se resolvem olhando os pods, e não o Argo CD.

## backup-e-atualizacao-do-argo-cd
- As aplicações já estão no Git. O que falta guardar são as credenciais e os ajustes.
- `argocd admin export` põe tudo num arquivo, com senhas dentro: guarde-o como senha.
- Atualize uma versão menor de cada vez, lendo as notas de cada uma.
- Treine a volta num cluster descartável, antes de precisar.

## notificacoes-do-argo-cd
- Três peças: o serviço (para onde), o modelo (o texto) e o gatilho (quando).
- A aplicação se inscreve com uma anotação que junta gatilho e serviço.
- Avise falha e saúde ruim. Avisar todo sucesso ensina as pessoas a ignorar o canal.
- Escrever o resultado no próprio commit é um aviso que não interrompe ninguém.

## metricas-do-argo-cd
- Cada peça do Argo CD publica métricas no formato do Prometheus, sem instalar nada.
- `argocd_app_info` tem uma linha por aplicação, com as etiquetas de sync e saúde.
- Alerte o que dura: OutOfSync por meia hora importa, por dez segundos não.
- Para saber se ele está lento, olhe a duração da reconciliação.

## desempenho-e-alta-disponibilidade-do-argo-cd
- O Argo CD quase não guarda estado: tudo está no Kubernetes, e o Redis é um rascunho.
- Primeiro gargalo comum: um repositório grande em que cada commit refaz todas as aplicações.
- A anotação `manifest-generate-paths` faz cada aplicação reagir só às pastas dela.
- Alta disponibilidade pede a instalação `ha`, com pelo menos três máquinas.

## escolher-entre-argo-cd-e-flux
- Os dois são projetos maduros, abertos e graduados pela CNCF.
- O Argo CD brilha quando muitas pessoas precisam ver e operar.
- O Flux brilha quando um time pequeno de plataforma quer peças leves, tudo em YAML.
- Trocar depois é possível, porque os manifestos são os mesmos. Os dois na mesma aplicação, nunca.

## projeto-final-de-argo-cd
- Um único arquivo aplicado à mão cria o projeto, os ambientes e as aplicações.
- Teste publica sozinho. Produção recebe por um commit de promoção.
- Você provoca três acidentes de propósito e vê cada um ser desfeito.
- A prova final é apagar tudo e reconstruir com o mesmo arquivo.

## cheat-sheet-do-argo-cd
- Os comandos do dia a dia, por assunto.
- A ficha da Application com os campos mais usados.
- As etiquetas de sync e saúde, e o que fazer em cada uma.
- As anotações, os geradores e os comandos do Argo Rollouts.

## floricultura-com-argo-cd
- A floricultura Jasmim tem três ambientes, e só um arquivo é aplicado à mão.
- Cinco perigos guiam o desenho: a mudança que atinge tudo, a versão ruim, o remendo à mão, a pressa e a véspera de festa.
- Cada ambiente aponta para um commit exato, e promover é mudar esse ponteiro.
- Quem promove só conversa com o Git, e nunca recebe a chave do cluster.

## floricultura-com-argo-cd-arquitetura
- A raiz cria os projetos, depois as ferramentas e só então os ambientes.
- O molde lê três fichas e fabrica uma aplicação para cada uma.
- A ficha de um ambiente diz apenas o nome dele e o commit que ele roda.
- Cada projeto é uma cerca: a loja não consegue criar permissões nem mexer em outro namespace.

## floricultura-com-argo-cd-ambientes
- A base descreve a loja uma vez, e cada ambiente acrescenta só o que é diferente nele.
- A imagem é escrita pelo digest, que é a impressão digital do conteúdo e nunca muda de dono.
- Em homologação não há clientes, então uma tarefa faz vinte visitas à versão nova.
- Um conferidor roda antes do envio e pega o erro no seu computador, e não no cluster.

## floricultura-com-argo-cd-promocao
- O resultado de cada publicação é escrito no próprio commit, como um carimbo verde ou vermelho.
- Promover lê o carimbo do ambiente anterior e muda uma linha de uma ficha.
- Um commit que já adoeceu em produção não consegue voltar para lá.
- Voltar é apontar para o último commit que já foi saudável ali.

## floricultura-com-argo-cd-canario
- A versão nova atende um cliente em cada cinco durante o primeiro minuto.
- O fiscal pergunta ao Prometheus se ela acerta e se é rápida, e a segunda resposta ruim reprova.
- Quando ele reprova, o Argo Rollouts devolve os clientes à versão antiga sem esperar ninguém.
- O mesmo defeito que atingiu 29% das visitas num Deployment comum atingiu 1% com o canário.

## floricultura-com-argo-cd-acidentes
- Uma mudança feita à mão some sozinha, e quem quer a mudança a escreve no Git.
- Apagar a ficha ou o molde não apaga a loja, porque isso foi pedido por escrito.
- Uma janela fechada também desliga o conserto automático, e isso surpreende muita gente.
- O cluster inteiro renasce do Git, menos os segredos e os dados.

## floricultura-com-argo-cd-desempenho
- Com a campainha ligada, a mudança chega ao cluster em menos de um segundo, e não em três minutos.
- Uma anotação de uma linha cortou de 435 para 41 as comparações feitas em dez commits.
- O canário deixa a entrega boa bem mais lenta, e troca 29% de visitas com erro por 1% quando a versão é ruim.

## floricultura-com-argo-cd-testes-e-entrega
- O conferidor pega o erro de digitação em segundos, sem cluster nenhum.
- A prova em homologação e o fiscal em produção pegam o que só aparece com a loja de pé.
- Os acidentes são ensaiados numa terça à tarde, e não descobertos na véspera da festa.
- A lista final separa o que o laboratório provou do que só a sua empresa pode provar.
