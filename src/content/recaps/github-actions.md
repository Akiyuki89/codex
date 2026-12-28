## o-que-e-github-actions
- GitHub Actions executa tarefas quando algo acontece no repositório.
- O uso mais comum é CI/CD: testar cada mudança e publicar o que foi aprovado.
- Tudo fica em arquivos YAML dentro de .github/workflows, versionados com o código.
- Também serve para tarefas agendadas, etiquetas, avisos e relatórios.

## workflow-do-github-actions
- O arquivo tem três blocos principais: on diz quando, permissions diz o que pode, jobs diz o que fazer.
- Jobs rodam em paralelo, cada um em uma máquina nova. Steps rodam em ordem, na mesma máquina.
- uses chama uma action pronta. run executa um comando.
- O arquivo precisa estar em .github/workflows, com extensão .yml ou .yaml.

## primeiro-workflow-do-github-actions
- Crie a pasta .github/workflows, coloque um arquivo YAML, faça commit e push.
- O resultado aparece na aba Actions e ao lado do commit.
- No log, abra o primeiro passo vermelho. Os seguintes costumam ser consequência.

## gatilhos-do-github-actions
- push roda quando chega commit. pull_request roda quando a proposta abre ou muda.
- Os filtros branches, tags e paths evitam execuções inúteis.
- No pull_request, o código testado é o resultado da junção com a branch de destino.
- Eventos criados com o GITHUB_TOKEN em geral não disparam outros workflows.

## execucao-manual-e-agendada
- workflow_dispatch cria um botão com campos. schedule roda em horários definidos por cron.
- O horário é em UTC, a menos que você informe timezone.
- O agendamento pode atrasar e só vale para o arquivo da branch padrão.
- Em repositório público parado por 60 dias, o GitHub desliga os agendamentos.

## runners-do-github-actions
- Runner é a máquina que executa o job. As do GitHub nascem limpas e somem no fim.
- Comece com ubuntu-latest. Windows e macOS custam mais e só valem quando o projeto precisa.
- latest muda de versão com o tempo. Fixe, como ubuntu-24.04, se isso quebra você.
- Cada job recebe uma máquina própria: nada passa de um para o outro sem pedir.

## jobs-e-dependencias
- Sem needs, todos os jobs começam juntos.
- needs cria a ordem e forma um grafo. Se um job falha, quem depende dele é pulado.
- Separe jobs quando ganhar paralelismo, outra máquina ou outra permissão.
- Cada job a mais paga de novo o preço de baixar código e instalar.

## steps-e-actions
- run executa um comando seu. uses executa uma action pronta.
- Cada run abre um terminal novo: cd e export não passam para o próximo passo.
- Arquivos passam, porque a máquina é a mesma dentro do job.
- Prefira actions oficiais e poucas. Para dois comandos, um run é melhor.

## contextos-e-expressoes
- O que está entre ${{ }} é calculado pelo GitHub antes de o comando chegar ao terminal.
- Contextos são as fontes de dados: github, env, vars, secrets, needs, matrix, steps e inputs.
- Comparação de texto ignora maiúsculas. Um texto não vazio, até 'false', vale como verdadeiro.
- Texto que vem de fora nunca deve entrar direto em um run.

## variaveis-no-github-actions
- env vive no arquivo. vars vive nas configurações do GitHub. secrets é cifrado.
- O escopo mais próximo vence: step, depois job, depois workflow.
- GITHUB_ENV cria uma variável para os próximos passos do mesmo job.
- Configuração que muda por ambiente vai em vars do environment, sem mexer no arquivo.

## outputs-entre-jobs
- Um passo com id grava em GITHUB_OUTPUT, e os seguintes leem em steps.id.outputs.nome.
- Para outro job, declare outputs no job e leia em needs.job.outputs.nome.
- Outputs são textos pequenos. Arquivos vão por artefato.
- Uma lista em JSON pode virar matrix no próximo job com fromJSON.

## condicoes-e-falhas
- Todo passo tem um if escondido: success(). Depois de uma falha, os seguintes são pulados.
- failure() roda só se algo falhou. !cancelled() roda sempre, menos quando cancelam.
- continue-on-error deixa o passo falhar sem derrubar o job.
- Um job com if: always() depois de needs precisa conferir o resultado, ou esconde a falha.

## ci-de-projeto-node
- A ordem comum é instalar, lint, tipos, testes e build: do mais rápido ao mais lento.
- Use npm ci, que respeita o package-lock e falha se ele estiver desatualizado.
- Leia a versão do Node do .nvmrc para o CI e o time usarem a mesma.
- Tipos merecem um passo próprio: muitos executores de teste ignoram erro de tipo.

## matrix-no-github-actions
- A matrix cria um job para cada combinação de valores.
- fail-fast vem ligado: a primeira falha cancela as outras. Desligue para ver o quadro completo.
- include acrescenta casos e exclude retira.
- As combinações multiplicam: 3 versões em 3 sistemas são 9 máquinas cobradas.

## servicos-no-github-actions
- services sobe contêineres antes dos passos e os remove no fim.
- Sem health check, os testes começam antes de o banco aceitar conexões.
- Com passos direto na máquina, acesse por localhost e a porta publicada.
- Com o job dentro de contêiner, acesse pelo nome do serviço.

## cache-no-github-actions
- Para npm, basta cache: npm no setup-node.
- A chave é o segredo: use o hash do arquivo de travas, para mudar quando as dependências mudam.
- Um cache nunca é alterado. Conteúdo novo exige chave nova.
- Cache é para acelerar. Se ele sumir, tudo deve continuar funcionando.
- Nunca guarde segredo em cache: pull requests conseguem lê-lo.

## artefatos-no-github-actions
- Artefato é um arquivo produzido pela execução: pacote, relatório, imagem de tela.
- upload-artifact guarda, download-artifact busca em outro job.
- Gere o pacote uma vez e publique exatamente o mesmo em todos os ambientes.
- Defina retention-days: artefatos ocupam espaço cobrado.

## checks-obrigatorios
- Um workflow sozinho só informa. Quem impede o merge é a regra da branch.
- O check obrigatório é identificado pelo nome do job. Renomear o job quebra a regra.
- Exija um job que resume os outros, e não cada combinação da matrix.
- Com fila de merge, acrescente o gatilho merge_group.

## segredos-no-github-actions
- Segredos ficam cifrados no GitHub e entram no workflow pelo contexto secrets.
- Passe o segredo por env, só no passo que precisa dele.
- A máscara do log procura o texto exato. Em base64 ou cortado, o segredo aparece.
- Workflows de fork não recebem segredos. É proteção, não defeito.
- O melhor segredo é o que não existe: prefira OIDC para nuvem.

## environments-e-aprovacao
- Um environment reúne segredos, variáveis e regras de um destino, como produção.
- O job que o usa espera as regras: revisor, tempo ou branch permitida.
- Os segredos do ambiente só são entregues depois da aprovação.
- Em repositório privado, exigir revisor depende do plano da conta.

## permissoes-do-github-token
- Todo job recebe um token temporário para falar com o GitHub.
- Declare permissions sempre. Ao declarar uma, as outras ficam sem acesso.
- Comece com contents: read no topo e aumente só no job que precisa.
- O token expira com o job e só vale para o repositório atual.

## oidc-no-github-actions
- O GitHub emite um token assinado que diz quem é o workflow. A nuvem confere e devolve acesso temporário.
- Não há chave para guardar, vazar ou trocar.
- Restrinja pelo campo sub: repositório e branch, ou repositório e environment.
- Repositórios criados depois de 15 de julho de 2026 têm IDs numéricos dentro do sub.
- OIDC não reduz permissões sozinho: o papel na nuvem também precisa ser mínimo.

## actions-de-terceiros
- Uma action de terceiros roda com acesso ao seu código e aos segredos do job.
- Tag pode ser movida. SHA completo não.
- O lockfile de workflows trava também as actions que as suas actions usam.
- Ative o Dependabot para github-actions, ou as versões travadas envelhecem.

## injecao-de-script
- A expressão é trocada por texto antes de o terminal ler. O que vier dentro vira parte do comando.
- Título, descrição, nome de branch e mensagem de commit são escritos por qualquer pessoa.
- Passe o valor por env e use a variável entre aspas.
- O actionlint e o zizmor encontram esse erro sozinhos.

## pull-request-target
- pull_request roda o código do PR sem segredos. É o certo para testar.
- pull_request_target roda o código da sua branch padrão com segredos e permissão de escrita.
- Juntar os dois mundos, baixando o código do PR com segredos por perto, entrega a chave ao estranho.
- Use só para tarefas que não executam o código do PR, como etiquetar.

## workflows-reutilizaveis
- Um workflow com workflow_call pode ser chamado por outro, como uma função com parâmetros.
- Ele é chamado no nível do job, com uses, e traz os próprios jobs e máquinas.
- Passe segredos pelo nome. Evite secrets: inherit fora da organização.
- De outro repositório, trave a referência com SHA ou tag protegida.

## actions-compostas
- Uma action composta empacota uma sequência de passos para usar como um só.
- Todo run dentro dela precisa declarar o shell.
- Ela roda na máquina de quem chamou e não tem jobs próprios.
- Action composta reaproveita passos. Workflow reutilizável reaproveita jobs inteiros.

## criar-action-em-javascript
- Use JavaScript quando houver lógica, chamadas à API ou necessidade de rodar em Windows e Linux.
- O pacote @actions/core lê entradas, grava saídas e mostra erros.
- O GitHub não roda npm install: publique o arquivo único já empacotado em dist.
- Publique com tag de versão e mantenha uma tag maior, como v1.

## concorrencia-no-github-actions
- concurrency agrupa execuções: no mesmo grupo, só uma roda por vez.
- Em PR, cancele a antiga: cancel-in-progress true.
- Em deploy, não cancele no meio: deixe a próxima esperar.
- Por padrão, só a última fica na espera. Com queue: max, todas ficam na fila.

## deploy-com-github-actions
- Todo deploy tem a mesma forma: gerar uma vez, guardar, publicar, conferir e saber voltar.
- Publique o mesmo pacote testado, identificado pelo commit.
- Verifique a saúde depois de publicar. Deploy sem verificação é esperança.
- Volte publicando a versão anterior, e não correndo para consertar em produção.

## releases-com-github-actions
- Uma tag como v1.4.0 pode disparar a criação da release.
- O GitHub escreve as notas a partir dos pull requests.
- Publique no npm sem token, com publicação confiável por OIDC.
- Um atestado prova qual workflow e qual commit geraram o arquivo.

## monorepo-no-github-actions
- O filtro paths no gatilho é simples, mas trava o PR se o check for obrigatório.
- O caminho seguro é sempre rodar o workflow e decidir dentro dele quais jobs executar.
- Um job final, sempre executado, vira o único check obrigatório.
- Inclua o que é compartilhado: mudar a biblioteca comum afeta todos os apps.

## self-hosted-runners
- Runner próprio é uma máquina sua que busca trabalho no GitHub.
- Vale para rede privada, hardware especial ou volume muito alto.
- Nunca use em repositório público: um estranho rodaria código dentro da sua rede.
- Prefira runners efêmeros, que atendem um job e são destruídos.

## custo-e-desempenho-no-github-actions
- Repositório público não paga pelos runners padrão. Privado consome a cota mensal.
- Cada job é arredondado para o próximo minuto. Muitos jobs curtos saem caros.
- macOS custa cerca de dez vezes o Linux.
- Primeiro cancele o que é inútil, depois use cache, e só então paralelize.

## depurar-workflows
- actionlint acha erros de sintaxe, expressão e segurança antes do push.
- act executa workflows na sua máquina com Docker, mas não é idêntico ao GitHub.
- Repita só os jobs que falharam, com a opção de log de depuração.
- Escreva um resumo da execução em GITHUB_STEP_SUMMARY.

## cheat-sheet-de-github-actions
- Todo workflow deve ter permissions, timeout-minutes e actions com versão travada.
- Valor pequeno passa por output, arquivo por artefato, dependência por cache.
- Texto de estranhos entra por env, nunca direto no run.

## hortas-no-github-actions
- Seis projetos vivem em um repositório, e cada mudança testa só o que ela atinge.
- Uma ação própria, sem nenhuma dependência, calcula as partes da matriz.
- Quem roda código não pode escrever, e quem pode escrever não roda código.
- Mudar o calendário passou de 12,8 para 4,5 segundos de testes, pagando alguns minutos a mais.

## hortas-no-github-actions-arquitetura
- O YAML responde quando, em que ordem e com que permissão.
- As decisões moram em funções puras, que rodam em qualquer computador.
- O fluxo sempre começa e sempre termina com uma resposta única.
- Em pull request, um commit novo cancela a volta anterior, e na main nada é cancelado.

## hortas-no-github-actions-matriz
- A matriz pode vir de um job anterior, em JSON.
- Dividir por duração funciona melhor que dividir por quantidade de arquivos.
- Sem saber o que mudou, a resposta segura é testar tudo.
- A ação não tem dependências, então não precisa de pasta dist.

## hortas-no-github-actions-reutilizavel
- O fluxo reutilizável recebe uma parte e não sabe quantas existem.
- Listas viajam como texto JSON, porque as entradas não aceitam lista.
- O programa que recebe a lista confere cada nome antes de usar.
- Pulado não é falha, e o ci-ok sabe a diferença.

## hortas-no-github-actions-seguranca
- O fluxo começa sem permissão, e cada job pede só a sua.
- Uma etiqueta como v7 pode mudar de lugar, e o SHA do commit não.
- Prender por SHA exige um robô que proponha as atualizações.
- Um inspetor automático pega em segundos o que uma revisão cansada deixa passar.

## hortas-no-github-actions-publicacao
- O job que roda código do repositório só consegue ler.
- O job que consegue escrever não baixa o repositório.
- O atestado prova qual fluxo, de qual commit, gerou o arquivo.
- Cada projeto tem a própria fila de publicação.

## hortas-no-github-actions-desempenho
- A maior economia é não testar o que não mudou.
- Uma máquina por projeto quase não ajuda quando um projeto concentra o trabalho.
- Dividir por duração cortou a espera a um terço e aumentou os minutos pagos.
- Cada máquina arredonda para cima, então partes pequenas demais custam caro.

## hortas-no-github-actions-testes-e-entrega
- As decisões da ação são testadas sem GitHub e sem rede.
- Um teste lê os próprios fluxos e recusa peça solta e permissão a mais.
- O act executa o ci.yml em cópias descartáveis, inclusive com um defeito de propósito.
- O que só existe no GitHub é listado, e conferido lá na primeira semana.
