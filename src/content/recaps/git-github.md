## o-que-e-git
- O Git guarda versões do projeto, chamadas de commits, e permite voltar a qualquer uma delas.
- Ele é distribuído: cada pessoa tem o histórico completo no próprio computador e trabalha sem internet.
- Git é a ferramenta. GitHub, GitLab e Bitbucket são serviços que hospedam repositórios Git.

## as-tres-areas-do-git
- A mudança passa por três lugares: pasta de trabalho, área de preparação e repositório.
- `git add` coloca na preparação, `git commit` grava no repositório local e `git push` envia ao remoto.
- `git status` mostra onde cada mudança está. Na dúvida, comece por ele.

## configuracao-inicial-do-git
- Configure nome e e-mail uma vez: eles vão em todo commit.
- O e-mail precisa estar cadastrado no GitHub para o commit aparecer no seu perfil.
- `--global` vale para todos os projetos. Sem ele, a configuração vale só para o repositório atual.
- Com `includeIf`, a pasta do trabalho usa outro e-mail sozinha.

## criar-e-clonar-repositorios
- `git init` transforma a pasta atual em repositório. `git clone` copia um que já existe.
- O histórico mora na pasta `.git`. Apagá-la apaga o histórico local, não os seus arquivos.
- `--depth 1` baixa só o commit mais recente: bom para CI, ruim para investigar o passado.

## commits-no-git
- Um commit é uma foto do projeto, com autor, data, mensagem e a referência ao commit anterior.
- Revise com `git diff` e `git diff --staged` antes de gravar.
- `git add -p` escolhe só alguns trechos de um arquivo.
- O commit fica no seu computador até o `git push`.

## status-e-diff
- `git diff` mostra o que ainda não foi preparado. `git diff --staged` mostra o que vai entrar no commit.
- `git diff main..feature` compara as duas pontas.
- `git diff main...feature` mostra só o que a feature acrescentou, como em um pull request.

## gitignore
- O `.gitignore` lista o que o Git não deve acompanhar: dependências, arquivos gerados e senhas.
- Ele não vale para arquivos já versionados. Para esses, use `git rm --cached`.
- `git check-ignore -v arquivo` mostra qual regra está ignorando o arquivo.

## historico-e-inspecao
- `git log --oneline --graph --all` desenha todos os branches e junções.
- Filtre por autor, data, texto da mensagem ou arquivo.
- `git show hash` abre um commit. `git show hash:arquivo` mostra o arquivo como ele era.
- `HEAD~1` é o commit anterior ao atual.

## mover-remover-e-restaurar
- `git restore arquivo` descarta a mudança. `git restore --staged arquivo` só a tira da preparação.
- O que o `restore` descarta não volta, porque nunca virou commit.
- `git clean -n` mostra o que seria apagado. Só depois use `-f`.

## branches-no-git
- Um branch é só um ponteiro para um commit. Criar um não copia arquivos.
- `git switch -c nome` cria e entra. `git switch nome` troca.
- `git branch -d` só apaga se o branch já foi integrado. O `-D` força.
- `HEAD` indica em que branch você está.

## branches-e-merge
- O merge traz para o branch atual o trabalho de outro branch.
- Se o atual não andou, o Git só avança o ponteiro: é o fast-forward.
- Se os dois andaram, ele cria um commit de merge, com dois pais.
- Merge sem conflito ainda pode quebrar o sistema. Rode os testes.

## conflitos-de-merge
- O conflito acontece quando os dois lados mudaram o mesmo trecho e o Git não sabe qual vale.
- Leia os dois lados, escreva a versão final e apague os marcadores.
- Depois: testes, `git add` e `git commit`. Para desistir, `git merge --abort`.
- Branches curtos e integração frequente evitam a maioria dos conflitos.

## desfazer-no-git
- `amend` corrige o último commit. `reset` volta o branch no tempo. Os dois reescrevem o histórico.
- `--soft` mantém tudo preparado, `--mixed` tira da preparação e `--hard` apaga as mudanças.
- Já enviou e outras pessoas usam? Use `git revert`, que não reescreve nada.
- Quase tudo que virou commit volta pelo `git reflog`.

## git-revert
- O revert cria um commit novo que faz o contrário do original. O histórico continua inteiro.
- É o jeito seguro de desfazer algo que já está no branch compartilhado.
- Para reverter um commit de merge, use `-m 1`.
- Depois de reverter um merge, juntar o mesmo branch não traz as mudanças de volta: reverta a reversão.

## stash-no-git
- O stash guarda mudanças sem commit e deixa a pasta limpa.
- Por padrão, arquivos novos ficam de fora. Use `-u` para incluí-los.
- `pop` aplica e remove da lista. Se der conflito, a cópia continua guardada.
- Stash é nota adesiva, não backup. Para algo longo, faça um branch.

## tags-no-git
- Uma tag dá nome fixo a um commit. Diferente do branch, ela não anda.
- Para versões, use a tag anotada, com `-a`, que guarda autor, data e mensagem.
- As tags não vão no push comum: envie com `git push origin v1.0.0`.
- Versão publicada não se move. Se saiu errada, lance outra.

## rebase-no-git
- O rebase reaplica os seus commits, um a um, em cima de outra base. O histórico fica em linha reta.
- Os commits reaplicados são novos, com outros hashes.
- Em conflito: resolva, `git add` e `git rebase --continue`. Para desistir, `git rebase --abort`.
- Só faça rebase de commits de que mais ninguém depende.

## rebase-ou-merge
- Merge preserva o que aconteceu. Rebase reescreve para ficar em linha reta.
- Branch só seu: rebase. Branch de que outros dependem: merge.
- Combinar a regra com a equipe vale mais do que a escolha em si.

## rebase-interativo
- O rebase interativo abre uma lista dos commits, e você escolhe o que fazer com cada um.
- `squash` junta e combina as mensagens. `fixup` junta e joga a mensagem fora.
- `git commit --fixup` com `--autosquash` monta a lista sozinho.
- Deu errado? `git rebase --abort` ou o reflog.

## force-push-com-seguranca
- Depois de rebase ou amend, o push comum é recusado, porque o histórico mudou.
- `--force-with-lease` só sobrescreve se o remoto estiver como você viu pela última vez.
- `--force` puro sobrescreve tudo, até o trabalho dos outros.
- Nunca em branch compartilhado, como a `main`.

## cherry-pick
- Copia a mudança de um commit para o branch atual, em um commit novo.
- Bom para levar uma correção urgente a outra versão.
- `-x` anota na mensagem de onde o commit veio.
- Para trazer o branch inteiro, use merge ou rebase.

## git-worktree
- Um worktree é outra pasta do mesmo repositório, com outro branch aberto.
- `git worktree add ../loja-hotfix -b hotfix main` cria. `git worktree remove` apaga.
- Cada pasta tem os próprios arquivos e o próprio `node_modules`.
- O mesmo branch não pode estar aberto em duas pastas.

## autenticacao-no-github
- A senha da conta não funciona no terminal. Use SSH, o GitHub CLI ou um gerenciador de credenciais.
- Com SSH, a chave privada fica no computador e só a pública vai para o GitHub.
- Token de acesso: prefira o refinado, com poucos repositórios, poucas permissões e prazo.
- Ligue a verificação em duas etapas.

## remotos-no-git
- Um remoto é só um apelido para o endereço de outro repositório. `origin` é o nome padrão.
- `origin/main` é a sua cópia local do que o remoto tinha no último fetch.
- `git branch -vv` mostra que branch local acompanha qual remoto.

## fetch-pull-e-push
- `fetch` só baixa. `pull` baixa e integra ao seu branch. `push` envia.
- O fetch nunca mexe nos seus arquivos: use à vontade.
- `git pull --ff-only` evita um merge surpresa.
- `git fetch --prune` limpa as referências de branches que já foram apagados no servidor.

## forks
- Um fork é a sua cópia de um repositório, no seu perfil do GitHub.
- `origin` é o seu fork, e `upstream` é o projeto original.
- Traga as novidades do `upstream` antes de começar cada contribuição.
- Leia o CONTRIBUTING e trabalhe em um branch, não na `main` do fork.

## conhecendo-o-github
- O GitHub hospeda repositórios Git e acrescenta revisão, tarefas, automação e segurança.
- Um bom repositório tem README, `.gitignore` e licença.
- Sem licença, código público continua com todos os direitos reservados.
- Em organizações, dê acesso por equipe, com a menor permissão que resolve.

## issues-e-projects
- Uma issue registra um bug, uma ideia ou uma tarefa, com a conversa junto.
- `Closes #42` na descrição do pull request fecha a issue quando ele entra no branch padrão.
- Sub-issues dividem uma tarefa grande.
- O Projects mostra as issues em tabela, quadro ou linha do tempo.

## pull-requests
- É uma proposta de mudança do GitHub, não do Git: reúne a diferença, a conversa e as verificações automáticas.
- PR pequeno recebe revisão melhor. Não misture refatoração com mudança de comportamento.
- A descrição explica o porquê e como testar.
- Use rascunho para mostrar cedo, sem pedir revisão ainda.

## revisao-de-codigo
- Comece pelo que importa: está certo, é seguro e resolve o problema? Estilo fica para o lint.
- Comente sobre o código, explique o motivo e diga o que é obrigatório.
- Responda rápido: PR parado envelhece e ganha conflito.
- Aprovar é assumir junto a mudança.

## metodos-de-merge-no-github
- Merge commit guarda todos os commits e a junção.
- Squash vira um commit só por PR: simples de ler e de reverter.
- Rebase guarda cada commit em linha reta, com hashes novos.
- Escolha um como padrão e desligue os outros.

## pull-requests-empilhados
- Cada PR da pilha tem como base o anterior, então a revisão mostra só o pedaço novo.
- O de baixo entra primeiro.
- O GitHub tem suporte nativo desde outubro de 2026, com a extensão `gh stack`.
- Sem ela, `git rebase --update-refs` atualiza os branches da pilha de uma vez.

## releases-no-github
- Uma release é uma tag com página própria, notas e arquivos para baixar.
- `gh release create v1.2.0 --generate-notes` monta as notas a partir dos PRs.
- Escreva as notas para quem usa, com destaque ao que quebra.

## git-hooks
- Hook é um script que o Git roda em um momento do fluxo. Se ele falha, o commit ou o push é barrado.
- A pasta `.git/hooks` não é versionada. Use `core.hooksPath` ou uma ferramenta como Husky ou Lefthook.
- Mantenha o pre-commit rápido, ou todo mundo vai usar `--no-verify`.
- Hook ajuda, mas pode ser pulado. A regra de verdade fica no CI.

## ci-no-pull-request
- Todo PR roda lint, tipos, testes e build em uma máquina limpa.
- O resultado aparece no PR. Só bloqueia o merge se a verificação for obrigatória nas regras do branch.
- Dê ao workflow só a permissão de leitura, e cancele a execução antiga quando chegar commit novo.

## dependabot
- Ele abre PRs para corrigir falhas conhecidas e para manter as dependências em dia.
- Agrupe as atualizações pequenas, ou a caixa de entrada vira um mar de PRs.
- Um prazo de espera protege contra pacotes recém-publicados e maliciosos.
- Quem dá segurança para aceitar o PR são os testes.

## release-automatizada
- Com commits padronizados, a ferramenta sabe sozinha qual número subir.
- `fix` sobe o patch, `feat` sobe o minor e a quebra de compatibilidade sobe o major.
- O release-please abre um PR com a próxima versão. Você publica ao aceitá-lo.

## segredos-no-repositorio
- Vazou? Troque a credencial primeiro. Limpar o histórico vem depois.
- Apagar o arquivo no commit seguinte não adianta: a versão antiga continua lá.
- O GitHub barra o envio de muitos tipos de token para repositórios públicos, por padrão.
- Deixe `.env` no `.gitignore` e versione só um `.env.example`.

## protecao-de-branches
- Exija pull request, revisão e testes para entrar na `main`, e bloqueie o force push.
- Os rulesets são o formato atual: vários podem valer ao mesmo tempo, e vence a regra mais restrita.
- Comece com pouco. Regra demais vira exceção para todo mundo.

## assinatura-de-commits
- Qualquer pessoa pode pôr o seu nome e e-mail em um commit. A assinatura prova de quem é a chave.
- Dá para assinar com a mesma chave SSH que você já usa.
- O selo Verified aparece quando a chave está cadastrada na conta.
- Assinado não quer dizer revisado nem seguro.

## git-bisect
- Você informa um commit bom e um ruim, e o Git testa o do meio, até sobrar um.
- Entre mil commits, bastam cerca de dez testes.
- `git bisect run ./teste.sh` faz tudo sozinho.
- No fim, `git bisect reset`.

## blame-e-busca-no-historico
- `git blame` mostra o último commit que mexeu em cada linha. O valor está em ler o motivo, não em achar culpado.
- `git log -S"texto"` acha quando um trecho entrou ou saiu.
- `git log -L` conta a história de um pedaço do arquivo.
- `git grep` busca nos arquivos versionados.

## submodules-e-subtrees
- Submodule é um ponteiro para um commit de outro repositório. Subtree copia o conteúdo para dentro do seu.
- Clonou e a pasta veio vazia? `git submodule update --init --recursive`.
- Mudou o submodule? Falta gravar o novo ponteiro no repositório pai.
- Para dependência comum, use o gerenciador de pacotes.

## git-lfs
- O Git guarda cada versão de um binário inteira, e o repositório incha.
- O LFS deixa um ponteiro de texto no Git e o arquivo em outro lugar.
- O GitHub recusa arquivos acima de 100 MiB no Git comum.
- Ligue o LFS antes de enviar o arquivo. Depois, só reescrevendo o histórico.

## repositorios-grandes
- O clone parcial baixa os arquivos antigos só quando você precisa deles.
- O sparse checkout deixa na pasta só os diretórios que você usa.
- `git maintenance start` mantém o repositório rápido em segundo plano.

## github-flow
- Só existe um branch permanente, a `main`, que está sempre pronta para publicar.
- Cada mudança nasce em um branch curto e volta por pull request.
- Combina com quem publica a qualquer momento, como sites e APIs.

## git-flow
- `develop` junta o trabalho. `main` guarda só o que foi publicado.
- Branches de release preparam a versão, e os de hotfix corrigem a produção.
- Faz sentido para software com versões marcadas. Para web com deploy contínuo, é peso extra.

## codeowners
- O arquivo liga caminhos a pessoas ou equipes, que são chamadas para revisar.
- Vale a última regra que combina, então coloque as gerais em cima.
- Só bloqueia o merge se a regra do branch exigir a revisão dos donos.

## fila-de-merge
- Dois PRs podem passar nos testes sozinhos e quebrar juntos.
- A fila testa cada um com a `main` e com os que estão na frente. Só entra o que passa.
- O workflow precisa do evento `merge_group`, ou a fila espera para sempre.

## monorepo-no-git
- Monorepo: vários projetos em um repositório, com mudanças que atravessam todos em um commit.
- Vários repositórios: mais independência e mais trabalho para manter tudo combinado.
- Um monorepo sem ferramenta que testa só o que mudou fica lento.

## github-cli
- O `gh` cuida do que é do GitHub: PRs, issues, releases e Actions. O `git` cuida do código.
- `gh pr create`, `gh pr checkout` e `gh run watch` já pagam a instalação.
- `--json` com `--jq` transforma a saída em dados para scripts.

## api-do-github
- Tudo que o site faz tem um caminho na API, em REST ou GraphQL.
- Sem autenticação são 60 pedidos por hora. Com token de usuário, 5.000.
- As listas vêm em páginas: siga o cabeçalho `link`.
- Para saber que algo mudou, use webhook em vez de perguntar o tempo todo.

## webhooks-do-github
- O GitHub chama a sua URL quando algo acontece, como um push ou um PR.
- Confira a assinatura `X-Hub-Signature-256` com o corpo cru da requisição.
- Responda logo com 2xx e processe depois.
- A entrega que falha não é repetida sozinha, e a mesma pode chegar duas vezes.

## github-apps
- Um GitHub App tem identidade e permissões próprias. Não some quando alguém sai da empresa.
- O acesso vale por instalação, com token que expira em uma hora.
- Para um script seu, um token refinado basta.

## backup-de-repositorios
- `git clone --mirror` copia todos os branches e tags. `git remote update` atualiza.
- `git bundle` põe o repositório inteiro em um arquivo.
- Issues, PRs e configurações não estão no Git: exporte pela API.
- Backup que nunca foi restaurado é só esperança.

## migrar-repositorios
- Clone com `--mirror` e envie com `--mirror`: vão commits, branches e tags.
- Issues, PRs e pipelines precisam de uma ferramenta própria.
- Congele o repositório antigo e avise a equipe de como trocar o endereço.

## limpar-o-historico
- `git filter-repo` reescreve todos os commits, tirando arquivos ou trocando textos.
- Todos os hashes mudam a partir do primeiro commit alterado. A equipe precisa clonar de novo.
- Senha vazada se resolve trocando a senha. Isto aqui é complemento.

## patches-no-git
- Um patch é a mudança em um arquivo de texto.
- `format-patch` e `am` levam o commit inteiro, com autor e mensagem.
- `diff` e `apply` levam só a mudança.

## recuperar-commits-perdidos
- O reflog guarda cada posição em que o HEAD esteve no seu computador.
- Ache o hash e crie um branch nele: `git branch resgate HASH`.
- É local e tem prazo: cerca de 30 dias para commits que nenhum branch alcança.
- O que nunca virou commit, em geral, não volta.

## detached-head
- Acontece quando você abre um commit ou uma tag direto, sem branch.
- Para olhar, tudo bem. Para trabalhar, crie um branch com `git switch -c nome`.
- Commits feitos assim ficam sem etiqueta e somem com o tempo.

## conflitos-complexos
- O estilo `zdiff3` mostra também como o trecho era antes, e isso revela a intenção de cada lado.
- `git log --merge` lista os commits que causaram o conflito.
- O `rerere` lembra como você resolveu e repete na próxima.
- `git merge-tree` testa o merge sem tocar nos arquivos.

## push-rejeitado
- “fetch first”: o remoto tem commits que você não tem. Traga, integre e envie de novo.
- Fez rebase no seu branch? Aí é force push com segurança.
- “protected branch”: abra um pull request.
- `--force` nunca é a primeira resposta.

## recuperar-o-vinculo-com-o-remoto
- Apagar a `.git` perde o que não foi enviado, mas não os seus arquivos.
- Recrie com `git init`, ligue o remoto, faça o fetch e rode `git reset origin/main`.
- Assim o histórico volta inteiro, e as suas mudanças aparecem no `git status`.
- Não faça um primeiro commit novo com force push: isso apaga o histórico de todos.

## finais-de-linha
- O Windows usa CRLF, e o Linux e o macOS usam LF. A mistura faz o arquivo inteiro parecer alterado.
- Resolva no projeto, com um `.gitattributes`, e não na configuração de cada pessoa.
- Depois de criar o arquivo, rode `git add --renormalize .` uma vez.

## manutencao-do-git
- O Git se cuida sozinho. `git maintenance start` agenda a limpeza em segundo plano.
- `git count-objects -vH` mostra o tamanho. `git fsck` confere a integridade.
- `index.lock` preso? Confira se não há outro Git rodando antes de apagar.

## commits-de-respeito
- O padrão mais usado é `tipo(escopo): mensagem`, chamado de Conventional Commits.
- Use o verbo no presente: “corrige”, “adiciona”, “remove”.
- O título diz o que mudou. O corpo explica o porquê.
- Quebra de compatibilidade leva `!` depois do tipo.

## fluxo-profissional
- Comece da `main` atualizada, em um branch novo.
- Commits pequenos, revisados com `git diff --staged`.
- Atualize com rebase, abra o PR e, depois do merge, apague o branch.
- Integre com frequência: branch velho é conflito garantido.

## documentacao-do-repositorio
- O README diz o que é o projeto e como rodar, com comandos que funcionam.
- Modelos em `.github/` fazem issues e PRs chegarem completos.
- Decisões importantes ficam em ADRs curtos, junto do código.
- Documentação que ninguém testa envelhece: siga o README em uma máquina limpa.

## objetos-do-git
- Blob é o conteúdo de um arquivo, sem nome. Tree é a pasta, com os nomes. Commit aponta para uma tree.
- Cada objeto é identificado pelo hash do próprio conteúdo e nunca muda.
- O commit guarda uma foto completa, e não as diferenças. O que não mudou é reaproveitado.

## head-e-referencias
- Referência é um nome que aponta para um commit. Branch, tag e `origin/main` são referências.
- O HEAD aponta para o branch atual, e o branch, para o commit.
- `~` volta gerações pela linha principal. `^2` pega o segundo pai de um merge.

## plumbing-do-git
- Porcelain são os comandos do dia a dia. Plumbing são as peças que eles usam por dentro.
- Em scripts, use plumbing ou `--porcelain`: a saída não muda entre versões.
- Um commit é só blob, tree e um ponteiro que se move.

## sha-256-e-git-3
- O Git 3.0 deve criar repositórios novos com SHA-256, reftable e o branch `main`.
- Repositórios que já existem continuam funcionando como estão.
- SHA-256 e SHA-1 ainda não conversam entre si: confira se o seu serviço aceita antes de usar.

## servidor-git-proprio
- Um servidor com SSH e um repositório bare já bastam.
- Para revisão e permissões, use Forgejo, Gitea ou GitLab.
- Hospedar em casa significa cuidar de atualização, acesso e backup.

## cheat-sheet-de-comandos-git
- Perdido? `git status` diz onde você está e o que fazer a seguir.
- Estragou? `git reflog` mostra os commits que parecem ter sumido.
- Já enviou? Use `git revert`. Ainda não? `git reset`.
- Antes de forçar um push: `--force-with-lease`, e só no seu branch.

## clinica-no-git
- Seis pessoas cuidam de cinco projetos no mesmo repositório, sem parar umas às outras.
- Cinco perigos guiam o desenho: mudanças que brigam, defeito antigo, clone pesado, regra furada e versão misturada.
- Tudo roda no seu computador, com um servidor Git de treino que faz o papel do GitHub.
- O clone caiu de 161 MB para 13 MB, e a fila de merge, de 15,4 para 3,1 segundos.

## clinica-no-git-arquitetura
- Uma regra escrita em três lugares vira três regras diferentes com o tempo.
- O arquivo de regras recebe texto e devolve texto, sem chamar o Git.
- O mapa diz quem depende de quem, e a conta dos afetados sai dele.
- Na dúvida sobre um arquivo comum, o projeto testa tudo.

## clinica-no-git-na-mesa
- Quem chega roda um comando e recebe só as pastas do projeto em que vai trabalhar.
- A conferência do commit olha só o que está preparado, e por isso é quase instantânea.
- A conferência do envio pode demorar mais, porque acontece menos vezes.
- Um hook ajuda quem está distraído, e não impede quem quer pular.

## clinica-no-git-portao
- O servidor é o único lugar em que a regra vale para todos.
- Conferir só o resultado final deixa passar o que entrou e saiu no meio do ramo.
- As regras vêm da cópia do servidor, e não do ramo que está chegando.
- No GitHub, o mesmo papel é das rulesets, do CODEOWNERS e da esteira obrigatória.

## clinica-no-git-fila
- Duas mudanças podem passar sozinhas e quebrar juntas, sem conflito de texto.
- A fila cria a soma antes do merge e testa a soma.
- Testar todas as somas ao mesmo tempo levou 3,1 segundos no lugar de 15,4.
- A main só anda se ainda estiver no ponto que foi testado.

## clinica-no-git-investigacao
- A reclamação do cliente vira uma prova que qualquer versão consegue responder.
- Cortar pela metade precisa de 12 testes, e dizer a pasta suspeita baixa para 7.
- A investigação acontece em outra pasta, sem atrapalhar o seu trabalho.
- Um histórico investigável depende de merges que sempre funcionam.

## clinica-no-git-desempenho
- O clone completo traz todas as versões de todos os arquivos, e quase nenhuma será aberta.
- O clone parcial traz a lista de tudo e busca o conteúdo quando alguém pede.
- Buscar um por um saiu caro, e o git backfill trouxe tudo em uma viagem.
- O clone raso é bom para a esteira e ruim para investigar.

## clinica-no-git-testes-e-entrega
- Cada projeto tem a sua versão, no formato agenda/v1.2.0.
- As notas incluem o que mudou nas bibliotecas que o projeto usa.
- O conserto urgente nasce na main e é copiado para a versão antiga.
- Um teste monta servidor e pessoas em uma pasta temporária e provoca os cinco perigos.
