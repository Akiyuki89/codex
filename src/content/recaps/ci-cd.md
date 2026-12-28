## integracao-e-entrega-continuas
- CI integra e verifica o trabalho de todos com frequência. CD mantém o resultado sempre pronto para publicar.
- Gere o pacote uma vez e promova o mesmo para todos os ambientes.
- O pipeline só encontra o que os testes verificam. Teste lento ou instável acaba ignorado.

## mare-em-ci-cd
- A esteira testa, calcula, empacota e publica um serviço de verdade, sem depender de nenhuma empresa.
- Cinco perigos guiam o desenho: espera longa, cache mentiroso, pacote trocado, versão ruim e publicações que se atropelam.
- Mudar um texto do site passou de 4,8 segundos para 0,2.
- Uma versão com defeito causou cerca de 700 erros na troca seca e menos de 10 na publicação aos poucos.

## mare-em-ci-cd-arquitetura
- As tarefas são uma lista de dados com comando, entradas, dependências e saídas.
- O núcleo decide a ordem sem rodar nada, e por isso é testado em milésimos de segundo.
- Pastas, processos e cache são portas que podem ser trocadas.
- O arquivo do GitHub Actions não guarda nenhuma regra da esteira.

## mare-em-ci-cd-cache
- A chave do cache é um resumo de tudo o que pode mudar o resultado.
- Cada tarefa roda em uma pasta que tem só as entradas declaradas.
- Se a dependência foi refeita e deu o mesmo resultado, quem vem depois não é refeito.
- Só o que deu certo é guardado, e nunca pela metade.

## mare-em-ci-cd-ordem
- Uma tarefa entra assim que as dependências dela terminam, sem esperar uma etapa inteira.
- Quem tem mais trabalho pela frente entra primeiro.
- O caminho mais longo é o piso: nenhuma quantidade de máquinas baixa dele.
- Depois de uma falha, as tarefas independentes seguem, e as dependentes são puladas.

## mare-em-ci-cd-pacote
- O que vai ao ar é o mesmo arquivo que passou nos testes, e não outro montado do mesmo código.
- Com data, ordem e dono fixos, o mesmo conteúdo gera os mesmos bytes.
- O nome do pacote é a impressão digital dele.
- Configuração de ambiente fica fora do pacote.

## mare-em-ci-cd-publicacao
- As duas versões ficam no ar ao mesmo tempo, e um porteiro reparte os pedidos.
- A decisão compara a versão nova com a antiga no mesmo período.
- Voltar é só mudar o porteiro, porque a versão antiga nunca foi desligada.
- Uma trava e um número de ordem impedem que publicações se atropelem.

## mare-em-ci-cd-desempenho
- Medir a primeira volta engana, porque quase toda volta do dia muda pouca coisa.
- Mudar um porto refaz 4 tarefas de 9, e mudar um texto refaz 2.
- Mexer no cálculo rende pouco, e a tabela mostra isso também.
- Na troca seca, até uma versão boa fez algumas pessoas verem erro.

## mare-em-ci-cd-testes-e-entrega
- A esteira também é um programa, e também precisa de testes.
- Versões com erro, lentas e que nem abrem são publicadas de propósito.
- O arquivo do GitHub Actions só prepara a máquina e chama a esteira.
- Um placar lê o diário e mostra quanto se publica e quanto se volta atrás.
