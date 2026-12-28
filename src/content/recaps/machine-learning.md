## qual-decisao-o-modelo-apoia
- Um modelo só tem valor quando alguém muda uma ação por causa da resposta dele.
- Anote quem usa a saída, em que momento ela chega e o que a pessoa pode fazer com ela.
- No momento da previsão, o modelo só pode usar o que já se sabe naquele instante.
- Os dois jeitos de errar quase nunca custam o mesmo, e esse custo guia o projeto inteiro.

## tipos-de-tarefa-em-ml
- Regressão responde quanto, com um número. Classificação responde qual, com uma categoria.
- Agrupamento junta parecidos sem saber os nomes dos grupos.
- Ranking devolve uma ordem, e detecção de anomalias aponta o que foge do comum.
- Busca acha o que existe, extração copia pedaços para campos, e geração escreve algo novo.

## quando-nao-usar-ml
- Se uma regra curta resolve, ela é mais barata, mais rápida e mais fácil de explicar.
- Baseline é a solução simples que o modelo precisa vencer para merecer existir.
- Sem rótulos, que são as respostas certas do passado, um modelo supervisionado não tem com quem aprender.
- Escreva o critério para abandonar a ideia antes de começar, enquanto ainda é fácil ser honesto.

## pratica-priorizar-tickets
- Com capacidade fixa, o problema é escolher bem quem ocupa as 20 vagas.
- Uma boa medida aqui é a parte dos urgentes que coube nas 20 revisões do dia.
- A ordem de chegada é o baseline, e a escolha perfeita é o teto possível.
- A regra simples já ocupa boa parte do espaço entre os dois. O modelo disputa só o que sobrou.

## vocabulario-de-machine-learning
- Amostra é uma linha da tabela, atributo é uma coluna de entrada, e alvo é a coluna que se quer prever.
- Parâmetro é o que o treino ajusta sozinho. Hiperparâmetro é o que você escolhe antes.
- Treino é a fase de aprender com respostas conhecidas. Inferência é a fase de responder casos novos.
- No código, X costuma guardar os atributos, e y, o alvo.

## paradigmas-de-aprendizado
- No supervisionado, cada exemplo traz a resposta certa. No não supervisionado, não há resposta.
- O semissupervisionado junta poucos exemplos com resposta e muitos sem.
- No autossupervisionado, a resposta sai do próprio dado, como adivinhar a palavra escondida.
- No aprendizado por reforço, o agente age, recebe recompensa ou punição e vai mudando de estratégia.

## generalizacao-e-overfitting
- Generalizar é acertar casos que não estavam no treino.
- A perda mede o tamanho do erro, e o treino tenta diminuir a média dela nos exemplos que tem.
- Capacidade é quanto o modelo consegue se dobrar. Viés indutivo é o que ele supõe antes de ver os dados.
- Subajuste vai mal em tudo. Sobreajuste vai muito bem no treino e mal no resto.

## pratica-do-dado-a-decisao
- O caminho tem coleta, preparo, modelo, limiar e ação, e só uma parte dele é aprendida.
- O treino muda os parâmetros do modelo e as contas do preparo, como médias e escalas.
- Atributos, hiperparâmetros, limiar e ação são escolhas de gente.
- O limiar pode mudar a decisão inteira sem que nenhum parâmetro do modelo mude.

## tipos-e-colecoes-em-python-para-ml
- Atribuir uma lista a outro nome não copia nada, porque os dois nomes apontam para o mesmo objeto.
- Lista guarda ordem e muda. Tupla guarda ordem e não muda. Set não repete. Dicionário liga chave a valor.
- Uma comprehension cria uma coleção a partir de outra em uma linha.
- Desempacotar é abrir uma coleção e dar um nome a cada pedaço.

## fluxo-em-python-para-ml
- Argumentos com nome deixam a chamada legível, e o asterisco na definição obriga a usar o nome.
- Uma closure é uma função que lembra os valores de onde nasceu.
- Um gerador entrega um item por vez, então o arquivo inteiro nunca precisa caber na memória.
- O with fecha o recurso mesmo quando algo dá errado, e o except deve pegar só o erro que você espera.

## organizacao-de-codigo-python-para-ml
- Um módulo é um arquivo .py, e um pacote é uma pasta de módulos.
- Uma dataclass agrupa valores com nome, tipo e valor padrão, ótima para configuração.
- Dicas de tipo não são conferidas ao executar. Quem confere é uma ferramenta à parte ou o editor.
- Uma fixture prepara o cenário do teste, e o log registra o que aconteceu com hora e gravidade.

## pratica-leitor-de-eventos-jsonl
- JSONL é um arquivo de texto com um objeto JSON completo em cada linha.
- O leitor é um gerador: entrega um evento e esquece, então a memória não cresce com o arquivo.
- Linha vazia é ignorada, e evento inválido vai para uma lista de rejeitados com o número da linha.
- O teste de arquivo grande mede o pico de memória, em vez de confiar na intenção.

## ambiente-isolado-para-ml
- Um ambiente virtual é uma pasta com um Python e as bibliotecas de um projeto só.
- O pip instala, e o venv isola. O uv faz os dois e ainda anota as versões exatas.
- pyproject.toml diz o que o projeto quer, e o lockfile diz exatamente o que foi instalado.
- O kernel do Jupyter pode ser outro Python: confira com sys.prefix dentro do notebook.

## reproducao-de-experimentos
- Para repetir um resultado, você precisa do mesmo código, dos mesmos dados, das mesmas versões e da mesma semente.
- A semente faz o gerador de números sorteados repetir a sequência.
- Um notebook só vale se rodar do início ao fim, na ordem, num kernel novo.
- Em outro hardware, compare com uma tolerância, porque a última casa decimal pode mudar.

## estrutura-de-projeto-de-ml
- src guarda o código que vale, tests prova que ele funciona, notebooks serve para explorar e configs guarda as escolhas.
- Treinar e avaliar são comandos separados, que se comunicam por arquivos.
- Segredos e caminhos vêm de variáveis de ambiente, nunca do código.
- Artefato é o que o comando produz: modelo, métricas e a configuração usada.

## pratica-notebook-e-cli-iguais
- O notebook e a CLI chamam a mesma função, então não há duas versões da conta.
- Ambiente limpo é um que acabou de ser criado só com o que está na lista de dependências.
- A tolerância é escrita antes de comparar, e o programa falha quando ela é ultrapassada.
- Ver a comparação falhar de propósito prova que ela funciona.

## arrays-no-numpy
- Um array guarda números do mesmo tipo, em linhas e colunas ou em mais dimensões.
- O shape diz o tamanho de cada dimensão, e o dtype diz o tipo dos números.
- O eixo passado a uma função é o que desaparece no resultado.
- Uma fatia é uma janela para os mesmos dados. Máscara e lista de posições fazem cópia.

## operacoes-no-numpy
- Broadcasting repete o array menor por cima do maior, sem gastar memória com as cópias.
- As formas são comparadas da direita para a esquerda, e cada par precisa ser igual ou ter um 1.
- O asterisco multiplica posição por posição. O arroba faz o produto matricial.
- Crie o gerador de sorteios com default_rng e uma semente, e passe-o adiante.

## desempenho-no-numpy
- Vetorizar é entregar o laço ao NumPy, que o executa em código compilado.
- A conta pode ser rápida e não caber na memória: calcule shape vezes bytes por número antes.
- float32 usa metade do espaço do float64 e guarda cerca de 7 algarismos em vez de 16.
- Uma matriz esparsa guarda só os valores diferentes de zero, com a posição de cada um.

## pratica-cosseno-em-lote
- O cosseno compara a direção de dois vetores e ignora o tamanho deles.
- Em lote, normalize as linhas e use um produto matricial: sai uma tabela de consultas por itens.
- O vetor nulo não tem direção, então a divisão dá NaN. Defina o que responder e escreva no código.
- O laço claro serve de gabarito para conferir a versão rápida.

## pandas-para-ml
- Um DataFrame é uma tabela, uma Series é uma coluna, e o índice é a etiqueta de cada linha.
- agg reduz cada grupo a uma linha. transform devolve o resultado do grupo para cada linha original.
- Contas entre Series se alinham pelo índice, e não pela posição.
- No merge, o argumento validate dá erro quando a junção multiplicaria linhas sem você esperar.

## formatos-de-dados-para-ml
- CSV é texto e não guarda os tipos. Quem lê precisa adivinhar.
- JSONL aceita campos diferentes por linha e é bom para registrar eventos.
- Parquet guarda coluna por coluna, com tipos e compressão, e lê só o que você pedir.
- Polars no modo lazy e DuckDB planejam a consulta antes de ler, e assim evitam trabalho.

## graficos-para-ml
- Histograma mostra a forma de uma coluna. Dispersão mostra duas juntas. Boxplot compara grupos.
- Matplotlib desenha qualquer coisa. Seaborn faz gráficos estatísticos com menos código, por cima dele.
- Escreva a unidade no eixo, porque 300 sem unidade não quer dizer nada.
- Eixo cortado, pontos empilhados e grupos pequenos fazem o desenho mentir sem nenhum dado falso.

## pratica-relatorio-por-cliente
- Reconciliar é provar que a soma do relatório bate com a contagem da fonte.
- Por padrão, o groupby descarta em silêncio as linhas com a chave vazia. Use dropna=False.
- Percentis de clientes não se somam nem se tiram média: calcule sobre os dados originais.
- O volume diário precisa contar os dias zerados, que não aparecem sozinhos.

## vetores-e-distancias
- Um vetor é uma lista ordenada de números, e cada exemplo de uma tabela é um vetor.
- A norma L2 mede em linha reta. A norma L1 soma os passos por eixo.
- O produto interno multiplica posição por posição e soma. Ele cresce quando os dois apontam para o mesmo lado.
- Distância mede o quanto dois pontos estão longe, e ângulo mede se têm a mesma proporção.

## transformacoes-lineares-para-ml
- Multiplicar por uma matriz é passar o ponto por uma máquina que gira, estica ou achata.
- O posto conta quantas direções realmente diferentes a matriz tem.
- Coluna que é combinação de outras não traz informação nova e atrapalha o modelo linear.
- Projetar é achar o ponto mais próximo dentro de um espaço menor, e o erro fica em ângulo reto com ele.

## svd-e-minimos-quadrados
- Autovetor é uma direção que a matriz só estica, e autovalor é o quanto ela estica.
- A SVD escreve qualquer tabela como uma soma de camadas, da mais importante para a menos importante.
- Ficar só com as primeiras camadas é a melhor aproximação possível com aquele tamanho.
- Número de condição alto avisa que um erro pequeno nos dados vira um erro grande nos pesos.

## pratica-projecao-com-svd
- Centralizar vem antes: sem tirar a média, a primeira camada aponta para o meio da nuvem.
- Projetar é multiplicar pelas duas direções mais fortes, e reconstruir é multiplicar de volta.
- O erro de reconstrução é exatamente a força da direção que foi jogada fora.
- Um plano escolhido ao acaso perde mais do que o plano da SVD.

## funcoes-e-derivadas-para-ml
- A exponencial cresce multiplicando. O logaritmo faz o caminho de volta e transforma produto em soma.
- A sigmoide espreme qualquer número entre 0 e 1. A tanh espreme entre -1 e 1. A ReLU zera os negativos.
- A derivada é a inclinação da curva num ponto e diz quanto a saída muda para um empurrãozinho na entrada.
- Derivada positiva pede para descer para a esquerda, e negativa, para a direita. É assim que se treina.

## gradiente-e-regra-da-cadeia
- A derivada parcial mexe num botão só e segura os outros parados.
- O gradiente é a lista de todas as parciais e aponta para onde a função mais cresce.
- Na regra da cadeia, os efeitos de peças em sequência se multiplicam, e os de caminhos diferentes se somam.
- A Jacobiana guarda as inclinações de várias saídas, e a Hessiana guarda como a própria inclinação muda.

## autodiferenciacao
- Diferenças finitas centrais estimam a derivada com um passo para cada lado e servem para conferir.
- Um grafo computacional anota cada conta feita e de quem ela dependeu.
- O modo reverso percorre esse grafo de trás para a frente e acha todas as parciais numa volta só.
- Funções saturadas, overflow e log de zero estragam o treino. O truque log-sum-exp evita o estouro.

## pratica-conferir-o-gradiente
- O gradiente analítico vem da fórmula, e o numérico vem de mexer um pouco em cada parâmetro.
- Compare pelo erro relativo, porque 0,01 é muito perto de 0,02 e nada perto de mil.
- Passo grande erra porque a curva dobra. Passo pequeno demais erra porque faltam algarismos.
- Uma conferência só vale se ela também acusa um gradiente errado de propósito.

## probabilidade-condicional-e-bayes
- Probabilidade condicional é a chance de algo depois que você já sabe de outra coisa.
- A chance de apitar sabendo que há tesouro é diferente da chance de haver tesouro sabendo que apitou.
- Bayes liga as duas usando a taxa-base, que é o quanto o alvo é comum.
- Quando o alvo é raro, a maioria dos alarmes é falsa, mesmo com um bom detector.

## variaveis-aleatorias
- Uma variável aleatória é um número que depende do acaso, junto com a chance de cada valor.
- Para valores contáveis, usa-se a massa. Para medidas contínuas, a densidade, em que a área é que vale.
- Esperança é a média a longo prazo, e variância é a média da distância ao quadrado até ela.
- A covariância diz se duas variáveis sobem juntas, e a marginal é o que sobra ao somar uma delas.

## distribuicoes-de-probabilidade
- Cada distribuição conta uma história. Escolha pela história, e não pela aparência da curva.
- Bernoulli é um sim ou não, e binomial é quantos sins em n tentativas independentes.
- Normal é soma de muitos efeitos pequenos, uniforme é chance igual, e exponencial é tempo até o próximo.
- Poisson conta eventos num intervalo. Nela, a média e a variância são iguais, o que serve de teste.

## pratica-teste-com-classe-rara
- Com 1% de positivos, 90% de sensibilidade e 5% de falsos positivos, só uns 15% dos avisos são verdadeiros.
- A acurácia fica perto de 95% e esconde o problema. Dizer sempre não daria 99%.
- Para melhorar os avisos, baixar os falsos positivos rende muito mais que subir a sensibilidade.
- Com poucos positivos, a precisão medida balança bastante de uma amostra para outra.

## estatistica-descritiva-para-ml
- A média é puxada por valores extremos. A mediana, que é o valor do meio, quase não se mexe.
- O desvio padrão mede a distância típica até a média. A amplitude interquartil mede a largura da metade central.
- Pearson enxerga relação em linha reta, e Spearman enxerga qualquer relação que só sobe ou só desce.
- Correlação perto de zero não prova que não há relação. Olhe o gráfico.

## amostragem-e-bootstrap
- População é tudo o que interessa, e amostra é o pedaço que você tem.
- Mais dados reduzem o acaso, mas não consertam uma amostra escolhida do jeito errado.
- O erro padrão diz o quanto a média balançaria em outra amostra. Para cortá-lo pela metade, são precisos 4 vezes mais dados.
- O bootstrap sorteia a própria amostra, com repetição, para estimar esse balanço sem fórmula.

## intervalos-e-testes-de-hipotese
- Um estimador é a receita que chuta um valor da população a partir da amostra.
- O intervalo de confiança mostra a faixa de valores compatíveis com os dados e diz mais que o valor-p.
- Erro tipo I é ver efeito onde não há. Erro tipo II é não ver o que existe. Potência é a chance de ver.
- Testar vinte coisas e contar só a que deu certo quase garante um falso achado.

## pratica-comparar-duas-coortes
- Coorte é um grupo que começou no mesmo período.
- Os eventos da mesma pessoa se parecem, então mil eventos de cem pessoas não valem mil opiniões.
- Reamostrar por usuário leva junto todos os eventos dele e mantém essa semelhança.
- O intervalo por evento sai estreito demais e anuncia certezas que os dados não têm.

## funcao-objetivo-e-convexidade
- A função objetivo dá uma nota para cada escolha de parâmetros, e treinar é procurar a menor.
- Numa função convexa, qualquer mínimo local é também global, então descer sempre leva ao melhor.
- No ponto de sela, a inclinação é zero, mas ainda dá para descer por outro lado.
- Restrição proíbe uma região. Penalidade deixa entrar e cobra por isso.

## descida-do-gradiente
- A descida do gradiente repete dois passos, medir a inclinação e andar um pouco no sentido contrário.
- Em lote, usa todos os exemplos por passo. No SGD com minibatch, usa um punhado e anda muito mais vezes.
- Momentum guarda embalo. RMSprop ajusta o passo de cada parâmetro. Adam junta os dois.
- AdamW aplica o encolhimento dos pesos à parte, e é um padrão comum em redes neurais grandes.

## taxa-de-aprendizado-e-convergencia
- Taxa pequena demora, e taxa grande oscila ou explode. Ela costuma ser o primeiro ajuste a fazer.
- O agendamento começa com passos maiores e termina com menores, para parar de tremer.
- Colocar as entradas na mesma escala permite uma taxa boa para todos os parâmetros.
- Pare quando a validação deixar de melhorar, e use clipping quando o gradiente der saltos.

## pratica-tres-taxas-de-aprendizado
- Com a mesma reta e os mesmos dados, só a taxa separa o treino que funciona do que explode.
- Para o erro quadrático, a fronteira é 2 dividido pela maior curvatura.
- Oscilar é passar do fundo a cada passo. O erro pode cair mesmo assim, se cada salto for menor.
- Padronizar as entradas muda a curvatura e, com ela, a faixa de taxas que funcionam.

## maxima-verossimilhanca
- Verossimilhança é o quanto cada valor do parâmetro explica os dados que já saíram.
- Máxima verossimilhança escolhe o valor que explica melhor. Trabalha-se com o log para evitar números minúsculos.
- MAP soma ao que os dados dizem um palpite inicial, a prior.
- Uma prior que prefere pesos pequenos é exatamente a regularização L2.

## entropia-e-divergencia-kl
- Surpresa é o quanto uma notícia era improvável. Entropia é a surpresa média.
- A entropia cruzada é a surpresa média de quem acredita numa distribuição enquanto o mundo segue outra.
- A divergência KL é o excesso, quanto a mais se paga por acreditar errado, e não é simétrica.
- Informação mútua mede quanto saber de uma coisa reduz a dúvida sobre outra, até em relações curvas.

## funcoes-de-perda
- O MSE pune muito os erros grandes e leva à média. O MAE pune em proporção e leva à mediana.
- Huber é quadrática perto do zero e linear longe dele, e aguenta valores absurdos.
- A log loss cobra pela chance que o modelo deu ao que de fato aconteceu.
- A perda quantílica cobra preços diferentes para errar para cima e para baixo.

## pratica-custo-da-confianca
- A acurácia só vê o lado do palpite. A log loss vê também a confiança.
- Um erro com 99,9% de certeza pode custar mais que nove acertos juntos conseguem compensar.
- A melhor estratégia para a log loss é dizer a chance em que você realmente acredita.
- Um modelo confiante demais pode ser corrigido sem treinar de novo, amansando as probabilidades.

## grao-da-observacao
- O grão é o que uma linha representa, e precisa caber numa frase curta.
- Em sistemas com vários clientes, a chave de quase tudo inclui o tenant, porque o id 1 existe em cada um.
- Fatos registram o que aconteceu. Dimensões descrevem quem, o quê e onde.
- Para treinar, use o valor que valia na época, e não o cadastro de hoje.

## sql-analitico-para-ml
- Uma CTE dá nome a um passo da consulta, e a leitura vira uma lista de etapas.
- A agregação condicional faz várias contagens numa passada só, cada uma com o seu filtro.
- LAG olha a linha anterior e LEAD olha a seguinte. Em atributos, LEAD quase sempre é olhar o futuro.
- O join as-of pega o último valor conhecido até aquele momento, sem exigir hora igual.

## tempo-do-evento-e-da-ingestao
- O momento do evento diz quando algo ocorreu, e o da ingestão diz quando o seu sistema soube.
- Para montar o passado com honestidade, filtre pelas duas datas.
- Duplicatas são normais em sistemas distribuídos. Escolha uma chave e uma regra para ficar com uma só.
- Guarde em UTC e converta para o fuso de quem lê só na hora de definir o que é um dia.

## pratica-uma-linha-por-conta-e-corte
- O grão da tabela é uma conta em uma data de corte, e isso se testa com uma contagem.
- O evento só entra se ocorreu e chegou antes do corte. As duas condições são necessárias.
- A lista de contas vem do cadastro, para que contas sem nenhum evento também apareçam.
- Um teste com um evento atrasado plantado de propósito prova que a regra funciona.

## janela-de-observacao-e-horizonte
- A unidade é o que recebe uma previsão, e a elegibilidade diz quem merece receber.
- A janela de observação termina na data de corte. Nada depois dela pode virar atributo.
- O horizonte começa depois do corte e, às vezes, depois de uma folga para dar tempo de agir.
- O rótulo só existe quando o horizonte acaba e os dados chegam, então os cortes recentes ficam de fora.

## rotulagem-de-dados
- Rótulos vêm de pessoas, de regras escritas em código ou de várias regras fracas somadas.
- Um guia com exemplos difíceis vale mais que uma definição bonita.
- O kappa desconta a concordância que aconteceria por sorte.
- Rótulo ausente não é negativo, e desfecho que ainda não terminou se chama censura.

## amostragem-do-dataset
- A amostra aleatória é justa em média, e a estratificada garante a presença dos grupos pequenos.
- Viés de sobrevivência é estudar só quem ficou. Viés de exposição é aprender só sobre o que foi mostrado.
- A seleção ativa manda para revisão os casos em que o modelo está em dúvida.
- O conjunto de teste deve ser sorteado ao acaso, mesmo quando o treino foi escolhido a dedo.

## pratica-rotulo-de-inatividade
- Inativo é quem não teve nenhum evento entre o corte e os 14 dias seguintes.
- Um corte só pode ser rotulado se os 14 dias já terminaram antes do fim dos dados.
- Incluir os cortes incompletos inventa inativos, porque silêncio de 3 dias parece silêncio de 14.
- Conte e mostre quantos exemplos foram excluídos e por qual motivo.

## analise-exploratoria
- Comece pelo alvo, vendo quantos exemplos há de cada lado e se isso muda com o tempo.
- Cardinalidade é a quantidade de valores diferentes de uma coluna, e ela decide como tratá-la.
- Valor extremo é um convite para investigar, porque pode ser erro ou o seu melhor cliente.
- Cobertura mostra em que meses e grupos há poucos dados, e ali o modelo estará chutando.

## valores-ausentes
- MCAR falta por puro acaso, MAR falta por algo que você enxerga, e MNAR falta por causa do próprio valor.
- Só no primeiro caso apagar as linhas não entorta o resultado.
- Zero, vazio e -1 podem querer dizer “não sei”. Descubra o código antes de calcular a média.
- O fato de faltar pode ser um bom atributo, então guarde uma coluna dizendo que faltou.

## contratos-de-dados-com-pandera
- Um contrato diz que colunas existem, de que tipo são e que valores aceitam.
- Regras entre colunas e entre tabelas pegam erros que cada coluna, sozinha, não mostra.
- O modo lazy do Pandera junta todas as falhas num relatório, em vez de parar na primeira.
- A quarentena separa as linhas ruins com o motivo, e um limite decide quando parar tudo.

## pratica-defeitos-na-fonte
- Um teste de qualidade só merece confiança depois que você o viu falhar.
- A tabela de defeitos por testes mostra o que está coberto e o que passa sem ninguém ver.
- Coluna ausente deve parar tudo, com uma mensagem que diga qual coluna sumiu.
- Um defeito que mantém valores plausíveis exige comparar com o histórico, e não só com faixas.

## treino-validacao-e-teste
- O treino ensina, a validação ajuda a escolher, e o teste dá a nota final, uma vez só.
- A separação estratificada mantém a mesma fatia de cada classe em todas as partes.
- Se há várias linhas por cliente, o cliente inteiro vai para um lado só.
- Separe do jeito que o modelo será usado, em gente nova, em semana nova ou em fonte nova.

## vazamento-de-dados-em-ml
- Vazamento é usar no treino uma informação que não existirá na hora da previsão.
- Atributos preenchidos depois do desfecho são a forma mais comum e a mais difícil de notar.
- Cópias do mesmo exemplo em treino e teste transformam a prova em memória.
- Médias, seleção de atributos e preenchimentos devem ser aprendidos só com o treino.

## validacao-temporal
- Se o modelo vai prever o futuro, o teste precisa vir depois do treino no calendário.
- A janela expansiva usa todo o passado, e a móvel esquece o que ficou velho.
- Um intervalo entre treino e teste evita que o rótulo de um invada o período do outro.
- Na data do treino, só servem exemplos cujo rótulo já era conhecido naquele dia.

## pratica-particao-aleatoria-ou-temporal
- A forma de separar muda a nota, mesmo sem mexer no modelo.
- O sorteio de linhas responde por clientes conhecidos em semanas já vistas, o que quase nunca existe.
- A separação por tempo imita o uso com os clientes atuais, e a por tempo e cliente imita clientes novos.
- Escolha a separação pelo cenário de produção, e nunca pela nota maior.

## preparar-numeros-para-ml
- Imputar é preencher o vazio com um valor aprendido no treino, guardando uma coluna que diz que faltava.
- Escalar põe as colunas no mesmo tamanho, o que importa para distância, gradiente e regularização.
- Árvores não se importam com escala, então nelas esse passo é dispensável.
- Logaritmo encolhe caudas, clipping corta extremos, e discretizar troca o número por uma faixa.

## preparar-categorias-para-ml
- One-hot cria uma coluna de 0 e 1 para cada valor, sem inventar ordem.
- Ordinal só serve quando a ordem é de verdade, como pequeno, médio e grande.
- Decida antes o que acontece com uma categoria nunca vista, porque ela vai aparecer.
- Target encoding usa a média do alvo por categoria e precisa ser calculado fora da dobra.

## pipeline-do-scikit-learn
- fit aprende e guarda, transform aplica o que foi guardado, e fit_transform faz os dois no treino.
- O ColumnTransformer manda cada coluna para o seu tratamento e junta tudo no fim.
- O Pipeline encadeia os passos e o modelo, e vira um objeto só para treinar, salvar e prever.
- Dentro da validação cruzada, o pipeline refaz o preparo em cada dobra e evita vazamento.

## pratica-pipeline-unica
- Um pipeline só trata números e categorias e devolve a probabilidade.
- Campo nulo e categoria inédita precisam gerar uma previsão, e não um erro.
- Teste cada imprevisto com um caso de uma linha, do jeito que a produção vai mandar.
- Aceitar um campo vazio não quer dizer confiar na previsão. Conte com que frequência isso acontece.

## engenharia-de-atributos
- Recência, frequência e intensidade resumem o comportamento de quase qualquer cliente.
- Razões e diferenças mostram mudança, que costuma dizer mais que o valor puro.
- Uma interação combina dois atributos quando o efeito de um depende do outro.
- Hora, dia da semana e mês dão a volta. Seno e cosseno contam ao modelo que 23h e 0h são vizinhas.

## selecao-de-atributos
- Filtros olham cada coluna sozinha e são baratos, mas não veem pistas que só funcionam juntas.
- A seleção recursiva treina, tira a pior e repete. A regularização L1 zera pesos durante o treino.
- Duas colunas quase iguais dividem a importância, e qualquer uma pode sumir de uma rodada para a outra.
- Meça o custo de cada atributo para coletar, calcular e manter, além do ganho na nota.

## consistencia-entre-treino-e-producao
- Cada atributo precisa de dono, definição, versão e origem anotados.
- Lote e tempo real devem usar a mesma função. Duas implementações sempre se afastam.
- Compare os dois lados com registros reais, e não só com exemplos inventados.
- Um teste de disponibilidade verifica se o dado já existia no instante da decisão.

## pratica-ablacao-de-atributos
- Ablação é retirar uma parte por vez e medir quanta falta ela faz.
- Um grupo pode fazer pouca falta porque outro conta quase a mesma história.
- Compare a queda da nota com a variação entre rodadas antes de chamá-la de efeito.
- O tempo de cálculo entra na decisão, medido do mesmo jeito para todos os grupos.

## baseline-em-ml
- Uma nota sozinha não diz nada. Ela só ganha sentido ao lado da nota de um palpite bobo.
- Para números, a mediana é o melhor palpite fixo pelo erro absoluto, e a média, pelo erro ao quadrado.
- Para categorias, o palpite fixo é a classe mais comum. Com classes raras, ele acerta quase tudo e não serve para nada.
- A referência mais dura é a regra simples que alguém do produto já usa ou escreveria em cinco minutos.

## primeiro-treino-com-scikit-learn
- X é a tabela com uma linha por exemplo e uma coluna por pista. O y é a coluna com as respostas.
- Todo modelo do scikit-learn tem os mesmos verbos, fit para aprender e predict para responder.
- predict_proba dá uma nota de 0 a 1 por classe, e decision_function dá uma nota sem limite.
- O predict é só a nota comparada com um corte, que por padrão é 0,5 e pode não ser o melhor.

## registrar-o-primeiro-resultado
- Meça na validação, que o modelo não viu, e sempre ao lado da referência.
- Leia erros um por um. Os mais confiantes são os que mais ensinam.
- Anote dados, configuração, semente, versão e nota. Um resultado que não se repete não é resultado.
- Registre também o que não deu certo, para ninguém tentar de novo no mês que vem.

## laboratorio-de-classificacao
- Os atributos olham para antes da data de corte, e o rótulo olha para os 14 dias depois dela.
- Entre um corte e o seguinte há uma lacuna de 14 dias, para o rótulo de um não invadir o outro.
- A referência é uma regra de recência, escolhida com os mesmos dados e a mesma métrica do modelo.
- O modelo compensa se o ganho, em contas acertadas, pagar o trabalho de mantê-lo no ar.

## regressao-linear
- A reta tem dois números, a inclinação e o intercepto, que é onde ela começa quando a pista vale zero.
- Resíduo é o valor real menos o previsto. Mínimos quadrados escolhe a reta com a menor soma de resíduos ao quadrado.
- Com pistas muito parecidas entre si, a previsão continua boa, mas os pesos ficam sem sentido.
- Antes de confiar, olhe os resíduos. Curva pede outra forma, e leque pede outro jeito de medir a incerteza.

## regularizacao-ridge-e-lasso
- Regularizar é somar ao erro uma multa pelo tamanho dos pesos.
- Ridge encolhe todos os pesos um pouco. Lasso zera alguns e fica com menos pistas.
- Elastic Net mistura as duas multas e lida melhor com pistas parecidas entre si.
- O tamanho da multa se escolhe por validação, sempre com as pistas na mesma escala.

## alem-da-reta
- Para fazer curva, crie pistas novas a partir da mesma pista e continue somando pesos.
- Splines são curvas curtas emendadas. Elas dobram onde precisa e não enlouquecem nas pontas como o polinômio.
- Para contagens, o modelo de Poisson nunca prevê negativo e entende que dia cheio varia mais.
- A regressão quantílica prevê um percentil, como o tempo que 90% dos chamados não ultrapassam.

## pratica-volume-de-chamados
- A média histórica ignora o dia da semana, e os resíduos denunciam isso na hora.
- Ridge soma efeitos, e Poisson multiplica. Quando o fim de semana corta o volume em porcentagem, multiplicar encaixa melhor.
- O erro médio esconde o problema. A tabela por dia da semana mostra onde ele mora.
- Treine no passado e teste nas semanas seguintes, porque é assim que o modelo será usado.

## regressao-logistica
- O modelo soma pistas vezes pesos e passa o total pela sigmoide, que devolve um número entre 0 e 1.
- Odds é a chance de sim dividida pela chance de não. O logit é o logaritmo das odds.
- Aumentar uma pista em 1 multiplica as odds por exp(peso). É assim que se lê um peso.
- Com três classes ou mais, a softmax reparte 100% entre elas.

## naive-bayes
- Ele pergunta, para cada classe, qual é a chance de ver estas pistas se a classe fosse esta.
- O ingênuo do nome é fingir que as pistas não têm relação entre si, dentro de cada classe.
- Há uma variante para números, uma para contagens de palavras e uma para presença ou ausência.
- Sem suavização, uma única palavra nunca vista zera a chance da classe inteira.

## analise-discriminante
- O modelo descreve cada classe como uma nuvem oval, com centro, tamanho e inclinação.
- Na LDA, todas as nuvens têm a mesma forma, e a fronteira sai reta.
- Na QDA, cada classe tem a sua forma, e a fronteira faz curva. Ela precisa de mais dados.
- Os dois supõem nuvens em forma de sino. Pontos extremos e grupos partidos ao meio os atrapalham.

## pratica-tickets-em-tres-temas
- Compare modelos com a mesma partição e os mesmos vetores, para medir só a diferença entre eles.
- F1 macro dá o mesmo peso a cada tema, e por isso denuncia o modelo que esquece o tema pequeno.
- Com poucos exemplos, Naive Bayes costuma sair na frente. Com mais dados, a logística alcança ou passa.
- As palavras de maior peso mostram o que o modelo aprendeu e denunciam atalhos.

## knn
- KNN não treina quase nada. Ele guarda os exemplos e, na hora da pergunta, procura os k mais parecidos.
- Um k pequeno copia qualquer ruído, e um k grande demais apaga os detalhes.
- Sem colocar as pistas na mesma escala, a de números maiores decide sozinha quem é vizinho.
- Com muitas pistas inúteis, todos os pontos ficam quase à mesma distância, e a palavra vizinho perde o sentido.

## svm
- A SVM procura a fronteira com a maior folga até os pontos dos dois lados.
- Só os pontos da beirada importam. Eles são os vetores de suporte, e tirar os outros não muda nada.
- O C diz quanto custa invadir a rua. C alto aceita rua estreita, e C baixo tolera alguns invasores.
- O kernel mede semelhança de outro jeito e permite fronteiras curvas sem criar as pistas à mão.

## custo-de-knn-e-svm
- Gamma é o alcance de cada exemplo. Alto demais, cada ponto vira uma ilha, e o modelo decora.
- SVR prevê números com um tubo em volta da curva. Erro dentro do tubo sai de graça.
- KNN quase não treina e cobra na consulta. A SVM com kernel cobra no treino, que cresce bem mais rápido que os dados.
- Meça treino, tamanho e consulta com o seu volume antes de escolher.

## pratica-duas-luas
- Nas duas luas, nenhuma reta serve. KNN e SVM com RBF fazem a curva.
- Sem padronizar, a pista de números maiores decide quem é vizinho, e a fronteira vira listras.
- O modelo linear quase não sente a escala aqui, porque o peso dele compensa a unidade.
- Desenhar a fronteira mostra um defeito que o número do acerto só sugere.

## arvores-de-decisao
- A árvore faz uma pergunta por vez e manda cada caso para um lado, até chegar a uma folha com a resposta.
- Em cada nó, ela testa todas as perguntas possíveis e fica com a que deixa os grupos mais puros.
- Gini e entropia medem mistura em classificação. Em regressão, mede-se o espalhamento dos valores.
- Sem limite, ela cria uma folha para cada exemplo e decora. Limite a profundidade, o tamanho das folhas ou pode depois.

## bagging
- Cada árvore recebe um sorteio com repetição do treino, e a resposta final é a média ou o voto.
- A média apaga os erros que cada árvore comete sozinha. Os erros que todas cometem juntas ficam.
- Por isso, árvores diferentes entre si valem mais do que árvores muito boas e iguais.
- Os exemplos que ficaram fora do sorteio servem de teste de graça, com alguns cuidados.

## random-forest
- Random Forest é bagging com mais um sorteio, porque a cada pergunta a árvore só pode olhar algumas pistas.
- Isso piora um pouco cada árvore e as deixa diferentes, e a média sai melhor.
- Extra Trees sorteia também o ponto de corte. Fica mais rápida e ainda mais variada.
- A importância por impureza favorece pistas com muitos valores e é medida no treino. Prefira a permutação.

## pratica-arvore-que-decora
- Sem limite, a árvore acerta 100% do treino até quando as respostas são sorteadas.
- A distância entre treino e validação mede quanto do que ela sabe é decoreba.
- Folhas maiores diminuem a distância. Grandes demais, as duas notas caem juntas.
- A floresta também acerta o treino inteiro e ainda assim vai bem. Olhe a validação, e não só a distância.

## gradient-boosting
- No boosting, os modelos entram em fila, e cada um aprende com o erro que sobrou dos anteriores.
- AdaBoost dá mais peso aos exemplos errados. Gradient boosting prevê o próprio erro.
- Para o erro ao quadrado, o gradiente negativo é o resíduo, o quanto falta para acertar.
- Agrupar os valores em faixas, num histograma, deixa cada árvore muito mais rápida de treinar.

## ferramentas-de-boosting
- As quatro fazem gradient boosting com árvores. Em dados comuns, a diferença de acerto costuma ser pequena.
- O HistGradientBoosting já vem no scikit-learn e resolve a maior parte dos casos.
- LightGBM cresce pela folha que mais ajuda, e XGBoost, por padrão, nível por nível.
- CatBoost troca cada categoria pela média do alvo, calculada só com linhas que vieram antes na fila.

## controlar-o-boosting
- Taxa menor pede mais árvores e costuma dar um resultado um pouco melhor.
- Profundidade e folhas dizem quantas pistas podem se combinar em cada árvore.
- Sortear linhas e colunas a cada árvore acelera e segura a decoreba.
- Parada antecipada escolhe o número de árvores sozinha, com dados que não treinam e não são o teste.

## pratica-boosting-ou-logistica
- Compare com a mesma partição, a mesma métrica e o mesmo número de tentativas de ajuste para todos.
- O ganho do boosting vem de curvas e combinações. Entregue essas pistas à logística, e boa parte do ganho some.
- Latência de uma linha e de um lote grande são contas diferentes. Meça as duas.
- Decida por um ganho mínimo combinado antes de ver os números.

## matriz-de-confusao-precisao-e-recall
- A matriz de confusão conta quatro casos, acertos de cada lado, alarmes falsos e casos perdidos.
- Precisão pergunta quantos avisos eram verdadeiros. Recall pergunta quantos casos reais foram avisados.
- Os dois brigam. F-beta junta os dois num número e deixa você dizer qual importa mais.
- Com várias classes, a macro dá o mesmo peso a cada classe, e a micro, a cada exemplo.

## curvas-roc-e-precisao-recall
- Cada corte dá um par de números. A curva mostra todos os cortes de uma vez.
- AUC é a chance de um caso positivo sorteado receber nota maior que um negativo sorteado.
- Com positivos raros, a ROC pode parecer ótima enquanto a lista de avisos está cheia de alarmes falsos. Olhe a precisão–recall.
- Se só cabem 100 casos por semana, a pergunta é a precisão nos 100 primeiros, e o lift sobre o sorteio.

## limiar-e-custo-do-erro
- Ponha preço nos dois erros. O corte sai da comparação entre eles, e não do hábito de usar 0,5.
- Com probabilidades calibradas, o corte ideal é o custo do alarme falso dividido pela soma dos dois custos.
- Procure o corte na validação e confirme o custo em dados que não participaram da escolha.
- Se a equipe atende um número fixo, use o topo da fila. Se o caso é duvidoso, deixe o modelo passar a vez.

## pratica-vinte-casos-por-dia
- O top 20 usa sempre a equipe inteira, até em dia fraco, quando boa parte da revisão é à toa.
- O limiar fixo respeita o risco, mas transborda nos dias cheios e sobra nos vazios.
- Um limite com teto junta os dois, revisa quem passa do corte, até vinte por dia.
- Avalie por dia. A média do mês esconde a segunda-feira que estourou.

## metricas-de-regressao
- MAE é o erro típico na unidade do problema. RMSE também, e dispara quando há poucos erros enormes.
- R² compara com o palpite constante. Zero é igual à média, e negativo é pior que ela.
- MAPE explode quando o valor real chega perto de zero e perdoa quem chuta baixo.
- WAPE divide a soma dos erros pela soma dos valores, e MASE compara com repetir o valor anterior.

## analise-de-residuos
- Separe os resíduos por faixa de previsão. Se o erro médio de uma faixa não é zero, falta alguma coisa ao modelo.
- Compare média e mediana do resíduo. Se diferem, há poucos erros enormes para um lado.
- Quebre por grupo e por horizonte, porque um viés pode se esconder atrás de outro com sinal trocado.
- Um padrão que se repete tem conserto. Um borrão sem forma é o que sobra do acaso.

## intervalos-de-previsao
- O intervalo de confiança fala da média de muitos casos. O de previsão fala do próximo caso e é bem mais largo.
- Cobertura é a fatia de casos reais que caiu dentro do intervalo. Prometeu 90%, meça se deu 90%.
- Prever dois quantis já dá um intervalo, que se alarga onde o erro é maior, mas sem garantia de cobertura.
- A predição conformal ajusta a largura com dados separados e garante a cobertura média se o futuro for parecido.

## pratica-intervalo-conformal
- Treino ensina, calibração mede a folga, e teste confere. São três conjuntos, sem mistura.
- A cobertura geral pode bater em 90% com um segmento bem abaixo, compensado por outro acima.
- Uma folga por segmento conserta a cobertura de cada um e muda a largura para refletir a dificuldade real.
- Segmento com poucos casos na calibração dá folga instável. Diga quantos casos sustentam cada número.

## classes-desbalanceadas
- O modelo não está quebrado por dizer sempre não. Com corte 0,5 e casos raros, muitas vezes é a resposta coerente.
- Peso por classe faz cada erro na rara custar mais. Reamostrar muda a quantidade de exemplos e tem efeito parecido.
- SMOTE inventa exemplos entre dois vizinhos. Só pode acontecer dentro do treino de cada dobra.
- Todos esses recursos inflam as probabilidades. Antes de usá-los, experimente só baixar o corte.

## calibracao-de-probabilidades
- Calibrado é o modelo que cumpre o que diz. Dos casos com nota 0,8, perto de 80% acontecem.
- Ordenar bem e calibrar bem são coisas diferentes. Um modelo pode ter AUC ótima e notas exageradas.
- Brier e log loss avaliam a probabilidade. O diagrama de confiabilidade mostra onde ela mente.
- Calibrar é ajustar uma curva simples entre a nota e a frequência real, com dados que não treinaram o modelo.

## mudanca-de-prevalencia
- A mesma pista vale chances diferentes em lugares com proporções diferentes de casos.
- Reamostrar o treino muda a proporção de propósito e infla todas as probabilidades.
- A correção multiplica as odds pela razão entre a proporção nova e a antiga.
- Depois de corrigir, refaça a conta do corte e do volume de avisos, porque os dois mudam.

## pratica-pesos-e-calibracao
- Peso por classe muda pouco a ordem da fila e muito o valor das probabilidades.
- No corte 0,5, parece que os pesos ajudaram. No mesmo volume de avisos, a diferença quase some.
- A validação precisa ter a proporção real, porque a precisão e a calibração dependem dela.
- Se quiser pesos e também probabilidades honestas, calibre depois, com dados na proporção real.

## validacao-cruzada
- Divida os dados em partes. Cada parte valida uma vez e treina nas outras rodadas.
- A média das notas balança menos que uma separação só, e o espalhamento avisa o quanto desconfiar.
- Estratificada mantém a proporção das classes. Por grupo, não separa linhas da mesma conta. Temporal treina no passado.
- Se a validação cruzada também escolhe a configuração, a nota dela fica otimista. A aninhada mede sem esse vício.

## busca-de-hiperparametros
- Hiperparâmetros são os botões que você ajusta antes do treino. A busca testa combinações na validação.
- A grade repete valores e desperdiça tentativas. O sorteio cobre melhor quando só alguns botões importam.
- A busca bayesiana usa as tentativas passadas para sugerir a próxima. O Optuna faz isso.
- Podar é abandonar cedo uma tentativa que vai mal. Combine o orçamento antes de começar.

## incerteza-na-comparacao-de-modelos
- Treinar o mesmo modelo com outra semente já muda a nota. Meça esse balanço antes de comemorar um ganho.
- Compare par a par, na mesma dobra e nos mesmos casos, e olhe a diferença.
- No bootstrap, sorteie a unidade independente, que costuma ser a conta, e não a linha.
- Quanto mais tentativas, melhor parece a melhor, mesmo que todas sejam iguais.

## pratica-vinte-tentativas
- Fixe o número de tentativas antes. Assim, ninguém para quando gosta do número nem continua até gostar.
- Registre todas, inclusive as ruins. A melhor sozinha não conta quantas vezes se tentou.
- Escolha pela validação e escreva a decisão antes de abrir o teste.
- A nota do teste costuma sair um pouco menor que a da vencedora, e isso é esperado.

## explicacao-global-de-modelos
- Pesos só se comparam se as pistas estiverem na mesma escala, e mudam de sentido quando elas se repetem.
- A permutação embaralha uma coluna na validação e mede a queda da nota. Vale para qualquer modelo.
- Duas pistas gêmeas dividem o crédito, e as duas podem parecer inúteis. Embaralhe o grupo junto.
- Dependência parcial mostra a forma do efeito, e as curvas ICE mostram se ele é igual para todos.

## explicacao-local-com-shap
- SHAP reparte a diferença entre a previsão e uma referência, e a soma das partes fecha certinho.
- A referência importa. Contra quem você está comparando muda a explicação inteira.
- LIME ajusta um modelo pequeno em volta do caso. Com outro sorteio de vizinhos, a explicação pode mudar.
- Contrafactual responde o que teria de ser diferente. Só serve se a mudança for possível.

## analise-de-erros-em-ml
- Quebre a nota em fatias e procure as que vão pior com casos suficientes para acreditar.
- Leia os erros mais confiantes. Muitos são rótulos errados, e não culpa do modelo.
- Dê a cada erro uma causa, como falta de informação, ruído, rótulo ou situação nova. Cada uma tem um conserto.
- Conte as causas e comece pela mais frequente que você consegue consertar.

## pratica-revisar-vinte-erros
- Sorteie dentro dos erros, em vez de pegar só os piores, para a contagem de causas representar o conjunto.
- Escreva a causa de cada caso antes de contar. Vinte linhas numa tabela bastam para aparecer um padrão.
- A causa vira hipótese, e a hipótese vira um teste com número esperado e resultado em casos novos.
- Uma pista importante para o modelo não prova que mexer nela muda o resultado.

## combinar-modelos
- Combinar só ajuda se os modelos erram em casos diferentes. Cópias do mesmo modelo não somam nada.
- A média de probabilidades aproveita a dúvida de cada um, que o voto joga fora.
- No stacking, um modelo pequeno aprende quanto confiar em cada um dos outros.
- As notas que treinam o stacking precisam vir de fora da dobra, ou ele confia em quem decorou.

## curvas-de-aprendizado-e-ablacao
- A curva de aprendizado mostra a nota conforme os dados crescem. Se ainda sobe, mais dados ajudam.
- A curva de validação mostra a nota conforme um botão gira. No meio, fica o ponto entre simplório e decorador.
- Ablação é tirar uma peça de cada vez. Se ninguém sente falta, a peça sai de vez.
- Um modelo que ganha na média e desaba em um mês ou num grupo não está pronto.

## escolha-do-modelo-final
- Um modelo que perde em qualidade, em velocidade e em custo para outro pode ser descartado sem discussão.
- Entre os que sobram, a escolha é uma troca, e quem decide é o limite do produto.
- O candidato precisa vencer o modelo que está no ar, nos mesmos casos, por uma margem combinada.
- O relatório diz onde o modelo falha e para que ele não deve ser usado.

## pratica-ensemble-vale-a-pena
- Comece pelo custo. Sem ele, qualquer ganho parece motivo para trocar.
- Traduza a métrica em casos acertados por mês, e os casos em dinheiro.
- O ganho mínimo é o custo extra dividido pelo valor de cada caso. Calcule antes de medir.
- Use a ponta de baixo da margem para decidir, porque o ganho medido pode ter sido sorte.

## k-means-e-misturas-gaussianas
- K-means alterna dois passos, cada ponto escolhe o centro mais próximo, e cada centro vai para o meio dos seus pontos.
- O resultado depende de onde os centros começam. Várias largadas e o k-means++ diminuem o azar.
- A inércia sempre cai quando se aumenta o número de grupos, então ela sozinha não escolhe esse número.
- A mistura gaussiana aceita grupos ovais e diz a chance de cada ponto pertencer a cada grupo.

## clusterizacao-hierarquica-e-dbscan
- A clusterização hierárquica junta os dois mais próximos, de novo e de novo, e guarda a história num dendrograma.
- O tipo de ligação decide o formato, com o vizinho mais próximo formando correntes e o mais distante, bolas.
- DBSCAN segue a densidade. Acha grupos de qualquer formato e deixa os pontos isolados sem grupo.
- HDBSCAN dispensa a distância fixa e lida com grupos apertados e folgados na mesma base.

## validar-clusters
- A silhueta compara a distância até o próprio grupo com a distância até o vizinho mais próximo.
- Índices ajudam a comparar opções e não provam que há grupos. Compare com dados sem grupo nenhum.
- Reamostre e agrupe de novo. Grupos que mudam a cada sorteio são desenho da sua ferramenta.
- O teste final é o uso. Cada segmento precisa de um perfil claro, um tamanho e uma ação própria.

## pratica-grupos-de-colecionadores
- Escolha pistas ligadas à ação, como atividade, cartas mantidas e cartas revendidas.
- Use a mesma régua e os mesmos centros em todos os meses, para que o nome do grupo não troque.
- Persistência é a chance de a pessoa continuar no grupo no mês seguinte. Compare com o acaso.
- Um grupo que se desfaz todo mês descreve um momento, e não um tipo de pessoa.

## pca
- PCA cria colunas novas, cada uma uma mistura das antigas, em ordem de quanto espalhamento guardam.
- Centralizar é obrigatório. Padronizar quase sempre, porque a coluna de números maiores domina.
- A variância explicada diz quanto sobrou. Ela mede espalhamento, e não utilidade para a sua resposta.
- Em textos esparsos, use TruncatedSVD. Se quiser partes que só somam, use a fatoração não negativa.

## t-sne-e-umap
- t-SNE e UMAP tentam manter os vizinhos juntos no mapa. O que está longe não tem medida confiável.
- A perplexidade, ou o número de vizinhos, muda o desenho. Olhe mais de um valor.
- O tamanho dos grupos e o espaço entre eles no mapa não querem dizer quase nada.
- Autoencoder é uma rede que aperta os dados num gargalo e tenta reconstruí-los. O gargalo é o espaço latente.

## avaliar-reducao-de-dimensionalidade
- Para comprimir, meça o erro de reconstrução em dados que não ajustaram a redução.
- Para um mapa, meça a vizinhança. Trustworthiness pergunta se os vizinhos do mapa são vizinhos de verdade.
- Mude a escala, a semente e o número de vizinhos. Só confie no que aparece sempre.
- A melhor redução depende do uso, e a prova final é a tarefa que vem depois.

## pratica-pca-e-o-mapa-que-muda
- Com o PCA dentro da pipeline, compare o acerto nas mesmas dobras, com cada número de componentes.
- Poucas componentes bastam para quase todo o acerto, e o limite aparece quando se aperta demais.
- O mesmo t-SNE, com outra semente, põe os grupos em lugares diferentes. Os vizinhos quase não mudam.
- Dados sem nenhum grupo também produzem um mapa com ilhas. Teste com eles antes de concluir.

## anomalias-com-estatistica
- O z-score mede quantos desvios um valor está longe da média, mas o próprio valor estranho incha a média e o desvio.
- Mediana e MAD fazem a mesma conta sem se deixar enganar por poucos valores extremos.
- Compare cada valor com os da mesma hora e do mesmo tipo de dia, e não com a série inteira.
- Uma anomalia pode ser um ponto, um valor comum na hora errada ou uma sequência estranha de valores comuns.

## modelos-de-anomalia
- Isolation Forest corta os dados ao acaso. Quem fica sozinho em poucos cortes é suspeito.
- LOF compara a densidade em volta do ponto com a dos vizinhos, e acha o estranho do bairro.
- One-Class SVM desenha um contorno em volta do normal, e a reconstrução desconfia do que não sabe refazer.
- Todos devolvem uma ordem de suspeita. Quem decide o corte é você.

## operar-deteccao-de-anomalias
- Se houver incidentes no histórico, o detector aprende que incidente é normal. Limpe ou use medidas robustas.
- O limiar sai do número de alertas que a equipe consegue olhar por dia, medido num período comum.
- Conte por incidente, e não por ponto. Dez minutos de queda são um problema só.
- Exigir duas leituras seguidas corta muito alarme falso e custa um pouco de tempo até o aviso.

## pratica-picos-em-uma-api
- Plante os incidentes você mesmo, com hora, duração e tamanho anotados, para ter com o que conferir.
- Dê aos dois detectores o mesmo orçamento de alarmes falsos antes de comparar.
- Conte por incidente e olhe separado os picos, as quedas e os desvios pequenos.
- Dar a hora ao Isolation Forest não basta. Dar o desvio em relação ao esperado muda o jogo.

## sinais-em-series-temporais
- Toda série pode ser lida como tendência, sazonalidade e resto. STL separa as três e aguenta uns poucos valores estranhos.
- Estacionária é a série cujo jeito não muda com o tempo. Muitos modelos clássicos supõem isso.
- Diferenciar é prever a mudança no lugar do valor. A diferença simples tira a tendência, e a sazonal tira o vaivém.
- A autocorrelação compara a série com ela mesma no passado. A parcial desconta os dias do meio do caminho.

## modelos-de-previsao-temporal
- Repetir o último valor ou a semana passada é a régua mínima, e muita previsão cara não passa dela.
- Suavização exponencial dá mais peso ao recente. Holt-Winters acrescenta tendência e sazonalidade.
- ARIMA prevê com os valores e os erros recentes de uma série diferenciada. SARIMA faz o mesmo por ciclo.
- No boosting, use só defasagens que já existirão na hora de prever, e o que se sabe do futuro, como o calendário.

## backtesting
- Backtesting repete a cena real em várias datas do passado, sempre treinando só com o que vinha antes.
- Uma data só pode ser sorte. Olhe a média e também o pior caso entre as origens.
- A recursiva usa as próprias previsões como pista e soma erros. A direta treina um modelo por distância.
- O erro cresce com o horizonte, então informe o erro e o intervalo de cada distância, e não um número só.

## pratica-prever-24-horas
- Toda previsão sai à meia-noite, com o que já se sabia, e o teste repete isso por 28 noites.
- O adversário é a mesma hora da semana anterior, que não custa nada.
- Separe os horários de pico dos comuns, porque é no pico que faltar servidor dói.
- Escolha o que prever com margem para cima quando faltar custa mais que sobrar.

## dados-para-recomendacao
- Nota e curtida são explícitas, raras e de poucas pessoas. Clique e compra são implícitos, muitos e ambíguos.
- Só recebe clique quem foi mostrado. Sem guardar o que apareceu na tela, popular e bom ficam misturados.
- Negativo amostrado é um item sorteado no lugar do “não gostou”. Ele acelera o treino e engana a avaliação.
- Para quem é novo, use popularidade, contexto e uma ou duas perguntas. Para item novo, use as características.

## gerar-candidatos-em-recomendacao
- Popularidade é a régua mínima. Conteúdo recomenda parecidos com o que a pessoa já tem.
- Filtragem colaborativa usa só quem mexeu com o quê. Itens que andam com as mesmas pessoas são parentes.
- Fatorar a matriz dá a cada pessoa e a cada item uma lista curta de números. O produto das duas é a afinidade.
- ALS, BPR e duas torres mudam o jeito de aprender esses números. Só as torres com características cobrem item novo.

## qualidade-da-recomendacao
- Recall@K diz quanto do que a pessoa quis entrou nos K. NDCG@K dá mais valor a quem acerta no topo.
- Calcule por pessoa e só depois tire a média. E mostre separado quem tem muito e quem tem pouco histórico.
- Diversidade, novidade e cobertura revelam o que o acerto esconde, como dez itens iguais ou só os famosos.
- Separe por tempo e só recomende o que estava à venda naquele dia, ou a nota sai inflada.

## pratica-recomendar-cartas
- Recomende só o que a pessoa ainda não tem e que já tinha sido lançado na data do corte.
- O adversário é a lista das mais populares, igual para todos.
- Reporte em separado quem tem muitas, poucas e nenhuma carta. A média esconde os novos.
- Para quem o modelo não atende, tenha um plano B escrito e diga quantas pessoas caem nele.

## learning-to-rank
- Pointwise dá uma nota a cada item, pairwise aprende quem vence quem, e listwise olha a lista inteira.
- Os exemplos vêm em grupos, um por consulta. Só faz sentido comparar itens da mesma consulta.
- LambdaMART é boosting que dá mais atenção às trocas que mais mudam o topo da lista.
- Clique depende da posição. Sem corrigir, o modelo aprende a repetir a vitrine antiga.

## multirrotulo-e-saidas-multiplas
- Multiclasse é escolher uma etiqueta. Multirrótulo é marcar quantas couberem, inclusive nenhuma.
- Um classificador por etiqueta é simples e ignora que elas andam juntas. A cadeia passa a resposta de um para o próximo.
- Se as classes têm ordem, errar por um é menos grave que errar por três. Use um modelo e uma métrica que saibam disso.
- Para prever vários números, comece com um modelo para cada. Cuide das regras entre eles, como partes que somam o total.

## analise-de-sobrevivencia
- Censura é saber só que o evento ainda não aconteceu até certo dia. Isso é informação, e não um buraco.
- Jogar fora os censurados, ou fingir que o evento foi hoje, faz o tempo parecer menor do que é.
- Kaplan–Meier desenha a chance de ainda não ter acontecido, dia a dia, usando cada um enquanto foi visto.
- Cox compara riscos entre casos. O índice de concordância mede se a ordem dos tempos saiu certa.

## pratica-retorno-em-sete-dias
- Voltou em sete dias é classificação. Quanto tempo até voltar é sobrevivência. Escolha pela decisão.
- Quem foi visto por três dias e não voltou ainda não tem resposta para a pergunta dos sete dias.
- Marcar esse caso como não voltou estraga a taxa. Tirar só ele, mantendo os recentes que já voltaram, também.
- A sobrevivência usa cada pessoa pelo tempo em que ela foi vista e responde a qualquer prazo observado.

## perceptron
- Um neurônio multiplica cada entrada pelo seu peso, soma tudo, junta o bias e passa o resultado por uma função de ativação.
- O bias é a nota de partida. Ele desloca a decisão sem depender de nenhuma entrada.
- O perceptron aprende corrigindo os pesos só quando erra.
- Um neurônio sozinho separa o mundo com uma linha reta. Problemas como o XOR não cabem em uma linha.

## rede-neural-densa
- Uma camada densa é uma multiplicação de matriz mais um bias. A saída de uma camada é a entrada da próxima.
- Sem ativação no meio, várias camadas valem o mesmo que uma só.
- ReLU corta os negativos com um bico. GELU faz quase o mesmo com uma curva suave.
- A conexão residual soma a entrada à saída do bloco, e o sinal atravessa redes fundas sem sumir.
- Logits são as notas cruas. Sigmoid serve para sim ou não de cada classe, e softmax para escolher uma entre várias.

## backpropagation
- No forward, os dados atravessam a rede e saem como palpite, e a perda mede o tamanho do erro.
- No backward, o erro volta camada por camada, e a regra da cadeia diz a parte de cada peso.
- Cada camada só precisa do que recebeu na ida e do recado que chegou na volta.
- Pesos iguais no começo fazem todos os neurônios aprenderem a mesma coisa.
- Xavier e He escolhem o tamanho dos pesos iniciais para o sinal não sumir nem estourar.

## pratica-xor-em-numpy
- Uma camada oculta basta para o XOR, que nenhum neurônio sozinho resolve.
- O gradiente escrito à mão foi conferido com diferenças finitas em todos os pesos, com diferença desprezível.
- Com poucos neurônios, algumas sementes ficam presas. Com mais neurônios, a chance de acertar sobe.
- Resolver quatro casos conhecidos não prova generalização: não há caso novo para testar.

## tensores-no-pytorch
- Um tensor é um bloco de números com forma, tipo (dtype) e lugar onde mora (device).
- Pesos e entradas costumam ser float32, e rótulos de classe são int64. Misturar os dois é um erro comum.
- view e reshape mudam a leitura dos mesmos números. permute troca a ordem dos eixos.
- Depois de um permute, os números ficam fora da ordem de leitura, e o view reclama. O reshape resolve, copiando se for preciso.
- from_numpy divide a memória com o array. torch.tensor faz uma cópia.

## autograd-no-pytorch
- requires_grad=True liga a gravação das contas de um tensor.
- O grafo é dinâmico, montado de novo a cada execução. Por isso, if e for comuns funcionam dentro da rede.
- backward soma no .grad em vez de substituir. Limpe os gradientes antes de cada passo.
- detach tira um tensor da gravação, e no_grad e inference_mode a desligam em um trecho inteiro.

## modulos-do-pytorch
- nn.Module guarda as camadas e sabe listar todos os parâmetros que devem ser treinados.
- Uma camada dentro de uma lista comum do Python fica invisível para o otimizador. Use nn.ModuleList.
- Sequential serve para filas simples. Escreva o forward quando houver atalho, desvio ou mais de uma entrada.
- CrossEntropyLoss recebe logits (lote, classes) e rótulos inteiros (lote). BCEWithLogitsLoss recebe duas formas iguais e rótulos float.

## pratica-numpy-igual-ao-pytorch
- Copiar pesos para o PyTorch pede a matriz virada, porque nn.Linear guarda saída por entrada.
- Logits, perda e gradientes bateram em float64, com diferenças menores que 1e-16.
- Em float32 a diferença cresce, e a tolerância do teste precisa acompanhar.
- Testar as três coisas em ordem mostra em que ponto as contas se separam.

## dataset-e-dataloader
- O Dataset responde a duas perguntas, quantos exemplos existem e qual é o exemplo de número i.
- O DataLoader embaralha, junta exemplos em lotes e pode usar processos ajudantes, os workers.
- A collate_fn diz como juntar os exemplos. Ela é necessária quando eles têm tamanhos diferentes.
- Embaralhe o treino. Na validação, a ordem não muda a métrica, e a transformação aleatória fica de fora.
- Estatísticas de normalização vêm só do treino e valem para todos.

## loop-de-treinamento
- Cada passo tem quatro movimentos, limpar os gradientes, prever, voltar com o erro e ajustar os pesos.
- train e eval mudam o comportamento de dropout e BatchNorm. Não desligam o cálculo de gradientes.
- Na validação, use eval junto com inference_mode ou no_grad.
- Some a perda pesada pelo tamanho do lote, porque o último lote costuma ser menor.
- Anote perda de treino, perda de validação, métrica e exemplos por segundo em cada época.

## checkpoints-no-pytorch
- O state_dict é um dicionário com nome e valor de cada peso. Guarde ele, e não o objeto da rede.
- Para usar o modelo, bastam os pesos. Para continuar o treino, guarde também otimizador, scheduler, época e geradores.
- O otimizador tem memória própria. Sem ela, a retomada dá um solavanco.
- Mantenha dois arquivos, o último, para retomar, e o melhor na validação, para usar.
- Só carregue arquivos de quem você confia e mantenha weights_only ligado.

## pratica-interromper-e-retomar
- Decorar 32 exemplos é um teste do código. Se a perda não vai a quase zero, há defeito.
- Com o estado completo, o treino retomado terminou com pesos idênticos aos do treino contínuo.
- Salvar só os pesos dá um treino que funciona e segue outro caminho.
- A igualdade exata vale para a mesma máquina, as mesmas versões e a mesma quantidade de threads.

## regularizacao-em-redes-neurais
- Dropout desliga neurônios sorteados no treino e usa todos na previsão.
- Weight decay encolhe os pesos um pouquinho a cada passo. Use AdamW, que separa isso do gradiente.
- BatchNorm normaliza cada coluna usando o lote. LayerNorm normaliza cada exemplo sozinho.
- Aumento de dados cria variações que não mudam a resposta certa.
- Early stopping guarda a melhor época na validação e para quando ela não melhora mais.

## depurar-o-treino-de-redes
- Meça a norma do gradiente de cada camada. Perto de zero, a camada não aprende. Enorme, ela dispara.
- clip_grad_norm_ limita o tamanho do passo quando o gradiente explode.
- NaN nasce de log de zero, divisão por zero ou estouro. Procure o primeiro lugar em que ele aparece.
- Ativações presas nas pontas da sigmoide ou da tanh estão saturadas e quase não deixam o gradiente passar.
- Hooks são registros que você instala nas camadas para espiar os valores sem mudar a rede.

## treinar-mais-rapido-na-gpu
- A GPU faz milhares de contas iguais ao mesmo tempo, e cada viagem de dados até ela custa caro.
- Mande lotes inteiros, e não um número por vez. Chamar item a cada passo obriga a GPU a parar e esperar.
- Precisão mista usa 16 bits nas contas pesadas e 32 bits onde a precisão importa.
- FP16 tem alcance curto e precisa do GradScaler. BF16 tem o alcance do FP32 e dispensa essa ajuda.
- Acúmulo de gradientes imita um lote grande com pouca memória.

## pratica-tres-ablacoes
- Mude uma coisa por vez. Duas mudanças juntas não dizem qual delas agiu.
- Repita com várias sementes. Uma rodada só confunde sorte com efeito.
- Registre perda de treino, perda de validação, tempo e memória, porque ganho em uma pode custar caro em outra.
- Rode cada configuração em um processo separado, para o pico de memória de uma não contaminar o da outra.

## convolucao-e-imagens
- Uma imagem é um bloco de números com canais, altura e largura.
- A convolução passa um filtro pequeno por toda a imagem, com os mesmos pesos em cada posição.
- O stride é o tamanho do passo. O padding põe uma borda para a imagem não encolher.
- O pooling resume cada pedacinho em um número e diminui a imagem.
- O campo receptivo é a região da foto que um neurônio enxerga. Ele cresce a cada camada.

## cnn-resnet-e-vision-transformer
- A CNN empilha convoluções. O começo vê detalhes, e o fim vê o conjunto.
- A ResNet soma a entrada à saída de cada bloco e permite redes muito mais fundas.
- O Vision Transformer corta a foto em quadrados e deixa cada um olhar para todos os outros.
- Transfer learning reaproveita uma rede treinada em outra tarefa. Com poucos exemplos, costuma ser o melhor começo.
- No descongelamento gradual, treina-se primeiro a saída e depois, com taxa menor, as camadas mais fundas.

## deteccao-e-segmentacao-de-imagens
- Classificação dá um nome à foto inteira. Recuperação acha fotos parecidas.
- Detecção devolve caixas com nome e confiança. Segmentação diz de quem é cada pixel.
- IoU é a área em comum dividida pela área total das duas caixas.
- A AP resume precisão e recall de uma classe, e o mAP é a média entre as classes.
- Dice mede a sobreposição de máscaras. Acerto de pixels engana quando o objeto é pequeno.

## pratica-classificar-imagens-proprias
- Fotos do mesmo objeto físico ficam todas do mesmo lado da divisão.
- Com fotos sorteadas, a nota subiu porque a rede reconheceu o objeto, e não a categoria.
- Um modelo bom em luz normal pode despencar com a foto escura.
- Variar brilho e contraste no treino segurou boa parte da queda.

## redes-recorrentes
- Uma sequência vira janelas de tamanho fixo ou lotes com enchimento e máscara.
- A RNN lê um passo por vez e atualiza um estado oculto, a memória dela.
- LSTM e GRU têm portões que decidem o que apagar, o que anotar e o que mostrar.
- No backpropagation através do tempo, a volta percorre cada instante, e o gradiente pode sumir ou explodir.
- Cortar a volta em trechos poupa memória e limita o quanto a rede aprende do passado distante.

## audio-e-espectrogramas
- Amostrar é medir o som muitas vezes por segundo. A taxa precisa ser maior que o dobro da maior frequência.
- Abaixo disso surge o aliasing, e um som agudo aparece disfarçado de grave.
- A FFT diz quais frequências existem no trecho inteiro. A STFT diz quais existem em cada momento.
- A escala mel aperta os agudos e abre os graves, parecido com o ouvido humano.
- Normalize o volume e varie ruído, tempo e faixas no treino, sem mudar o que foi dito.

## transcricao-e-sinais
- A convolução temporal causal só olha para trás. A dilatada pula passos e enxerga longe com poucas camadas.
- O CTC resolve o encaixe entre muitos quadros de som e poucas letras, sem marcar o tempo de cada letra.
- Para ler a saída do CTC, junte as repetições vizinhas e depois tire os brancos.
- WER soma trocas, faltas e sobras de palavras e divide pelo tamanho do texto correto. Pode passar de 100%.
- Em classificação por janela, separe por gravação, e não por janela.

## pratica-gru-ou-media-movel
- Divida o tempo primeiro e corte as janelas depois. Assim, nenhuma janela fica dos dois lados.
- Deixe um intervalo do tamanho da janela entre treino e teste.
- A média móvel é um adversário fraco para sinais que oscilam. Ponha também uma regressão linear na disputa.
- Compare com o erro mínimo possível, dado pelo ruído. Abaixo dele, desconfie de vazamento.

## texto-e-normalizacao-em-nlp
- Duas letras iguais na tela podem ser guardadas de formas diferentes. Normalize o Unicode logo na entrada.
- Tirar acentos ajuda na busca e apaga diferenças reais, como avó e avô. Guarde também o texto original.
- Tokenizar é cortar o texto em pedaços. O corte decide o que o modelo consegue enxergar.
- Lematizar leva a palavra à forma do dicionário. Stopwords são palavras muito comuns, e nem todas são descartáveis.
- N-gramas de palavras guardam a ordem próxima. N-gramas de caracteres toleram erros de digitação.

## bag-of-words-tf-idf-e-bm25
- Bag of Words transforma um texto em contagens, uma coluna por palavra do vocabulário, e esquece a ordem.
- TF-IDF multiplica a frequência no texto pela raridade no conjunto.
- Quase tudo na tabela é zero. A matriz esparsa guarda só o que existe.
- O índice invertido parte da palavra e chega à lista de documentos. É o que torna a busca rápida.
- O BM25 melhora o TF-IDF em dois pontos, a repetição perde força e o texto longo não leva vantagem.

## aplicacoes-de-nlp-classico
- Classificação de intenção responde o que a pessoa quer. TF-IDF com regressão logística é um começo forte e barato.
- Extração de entidades tira nomes, datas, valores e códigos do texto.
- Formato fixo pede expressão regular. Nome livre pede modelo.
- Identificadores precisam de um corte que não os quebre e de um campo de busca exata.
- Reserve um destino para mensagens que não pertencem a nenhuma intenção.

## pratica-busca-com-erros-de-digitacao
- Pedaços de letras salvam consultas com erro de digitação, em que a palavra inteira não existe no índice.
- Tirar o acento dos dois lados resolve um grupo inteiro de falhas de graça.
- Pedaços de letras também acharam códigos digitados sem o traço, como ERR 420.
- O risco aparece com um código que não existe. A busca por letras devolve um parecido, com cara de resposta certa.

## embeddings
- Um embedding é uma lista de números que representa um item. Itens parecidos ficam próximos.
- O Word2Vec aprende palavras pelas vizinhas. O GloVe usa contagens de vizinhança, e o FastText soma pedaços de letras.
- Nesses três, cada palavra tem um vetor só, qualquer que seja a frase.
- Embeddings contextuais mudam com a frase, e banco de praça se separa de banco de dinheiro.
- Pooling junta os vetores das palavras em um vetor da frase, sem contar o enchimento.

## aprendizado-contrastivo
- O treino mostra pares que combinam, para aproximar, e pares que não combinam, para afastar.
- Negativos difíceis se parecem com a resposta e ensinam mais que os sorteados.
- A triplet loss exige uma folga entre o par certo e o errado.
- A InfoNCE trata o lote como uma prova de múltipla escolha, em que só uma opção é o par certo.
- Falsos negativos são pares que combinam e entraram como errados. Eles ensinam o contrário do que se quer.

## bi-encoder-e-cross-encoder
- O bi-encoder transforma cada texto em vetor, sozinho. Os vetores dos documentos ficam prontos antes da busca.
- O cross-encoder lê pergunta e documento juntos e dá uma nota. É mais preciso e precisa rodar para cada par.
- O arranjo comum usa os dois, o primeiro para achar candidatos e o segundo para ordenar poucos.
- Com vetores de tamanho 1, cosseno e produto escalar dão a mesma ordem.
- Alguns modelos esperam um prefixo ou instrução na consulta. Esquecer não dá erro, só piora a busca.

## pratica-busca-lexical-ou-densa
- A busca densa encontrou sinônimos que não dividem nenhuma palavra com o texto.
- Nos termos técnicos, as duas quase empataram. A densa trocou um código de erro por outro parecido.
- Compare as posições caso a caso. A média sozinha esconde que cada busca erra em um lugar diferente.
- Vinte pares mostram tendências, e não provam qual busca é melhor para o seu acervo.

## tokenizacao-de-texto
- O modelo não lê letras nem palavras. Ele lê números, e cada número é um pedaço de texto, o token.
- Palavras inteiras deixam muita coisa de fora. Bytes cobrem tudo e fazem filas enormes. Subpalavras ficam no meio.
- O BPE junta, passo a passo, o par de pedaços vizinhos que mais aparece.
- WordPiece e Unigram também usam subpalavras, com outra régua para escolher os pedaços.
- Tokens especiais marcam começo, fim, enchimento e lacuna. O desconhecido marca o que o vocabulário não cobre.

## sequencias-mascaras-e-padding
- O modelo recebe três tabelas alinhadas, os IDs dos tokens, a máscara e as posições.
- Padding completa os textos curtos, e a máscara diz ao modelo o que ignorar.
- Truncar corta o que passa do limite. Escolha de propósito o que cortar.
- Packing junta vários textos curtos em uma sequência só e desperdiça menos.
- Para prever o próximo token, o alvo é a própria entrada deslocada uma casa. O enchimento recebe -100 e não conta.

## custo-em-tokens
- Modelos cobram, limitam e demoram por token, e não por palavra.
- A quantidade de tokens por palavra depende do tokenizador e da língua. Meça com o tokenizador do seu modelo.
- A janela de contexto é dividida entre instruções, dados, histórico e resposta. Reserve a resposta primeiro.
- JSON identado, código e tabelas gastam muito em chaves repetidas, espaços e sinais.
- Corte repetição de formato antes de cortar informação.

## pratica-dois-tokenizadores
- O mesmo texto ocupou quantidades bem diferentes de tokens nos dois tokenizadores.
- Com o mesmo limite, cada um perdeu campos diferentes.
- O corte pelo fim leva embora o que está no fim, e não o que importa menos.
- Montar o texto por prioridade, com o registro longo por último, salvou todos os campos.

## atencao-em-transformers
- Cada token faz uma pergunta (Q), mostra um rótulo (K) e oferece um conteúdo (V).
- A nota é o produto entre a pergunta e o rótulo. A softmax transforma as notas em porcentagens.
- Dividir pela raiz de d_k segura o tamanho das notas, e o treino não trava em uma escolha só.
- A máscara causal impede um token de olhar para os que vêm depois.
- Várias cabeças fazem perguntas diferentes ao mesmo tempo, cada uma em um pedaço do vetor.

## bloco-transformer
- Um bloco tem duas partes, a atenção, em que os tokens trocam informação, e a MLP, em que cada um trabalha sozinho.
- Cada parte soma o resultado à entrada, em uma conexão residual.
- Normalizar antes de cada parte costuma deixar redes fundas mais fáceis de treinar.
- A atenção não sabe a ordem das palavras. A posição precisa ser informada.
- O RoPE gira Q e K conforme a posição, e a nota passa a depender da distância entre os tokens.

## familias-de-transformers
- O encoder deixa cada token olhar para os dois lados. Serve para entender, classificar e gerar embeddings.
- O decoder causal só olha para trás. Serve para escrever, um token por vez.
- O encoder-decoder lê a entrada inteira e escreve outra, com atenção cruzada entre as duas.
- O que muda entre as famílias é a máscara, o treino e a saída. As peças são as mesmas.
- Para classificar em volume, um encoder pequeno costuma ser mais barato que um gerador.

## pratica-atencao-causal
- Se mudar um token altera uma saída anterior a ele, o modelo está vendo o futuro.
- O teste troca cada posição, e não só a última, e compara com a saída original.
- Um erro de máscara não dá mensagem. A perda fica boa demais, e a geração sai ruim.
- Uma máscara deslocada em uma casa já entrega a resposta ao modelo.

## corpus-para-modelo-de-linguagem
- Anote de cada texto a origem, a permissão de uso e a data. Poder ler um texto não quer dizer poder treinar com ele.
- Limpe o que não é linguagem útil e tire as cópias, também as quase iguais.
- Separe por documento antes de cortar as janelas. Janelas do mesmo texto são irmãs.
- A mistura de domínios define no que o modelo fica bom. Meça em caracteres ou tokens, e não em número de arquivos.
- Procure trechos do teste dentro do treino. Se aparecerem, a nota está inflada.

## objetivos-de-modelos-de-linguagem
- O treino causal esconde o futuro e pergunta qual é o próximo token, em todas as posições.
- O treino com máscara esconde alguns tokens e deixa olhar os dois lados.
- Nos dois casos, o próprio texto é o gabarito. Ninguém precisa rotular nada.
- Perplexidade é a exponencial da perda, algo como entre quantas opções iguais o modelo está em dúvida.
- Perplexidades com tokenizadores diferentes não se comparam. Converta para bits por caractere.

## treinar-um-decoder-pequeno
- O modelo de bigramas só olha para a letra anterior. É uma tabela de contagens e serve de adversário.
- Um decoder pequeno, treinado do zero em segundos, já aprende palavras e a ordem das frases de um texto regular.
- Acompanhe a perda no treino e na validação. Quando elas se separam, a decoreba começou.
- Gere amostras sempre com o mesmo começo e a mesma semente, para comparar etapas do treino.
- Para medir memorização, procure trechos longos do texto gerado dentro do treino.

## pratica-bigramas-ou-transformer
- A comparação só vale com a mesma tokenização, o mesmo vocabulário e o mesmo conjunto reservado.
- O decoder ficou muito à frente dos bigramas e empatou com uma tabela que olha oito letras.
- O teste foi aberto uma vez, no fim. As escolhas foram feitas na validação.
- Um texto regular favorece os dois modelos. Em prosa livre, as perdas são maiores.

## geracao-de-texto-em-llms
- O modelo devolve uma chance para cada token. Quem escolhe é a regra de decodificação.
- Greedy pega sempre o mais provável. Beam search guarda alguns caminhos e compara as frases inteiras.
- Temperatura baixa concentra a escolha nos favoritos, e temperatura alta espalha.
- Top-k e top-p cortam as opções improváveis antes do sorteio.
- Defina limite de tokens e sinal de parada, e confira por qual motivo a geração parou.

## prompts-para-llms
- Um bom prompt diz quem lê a resposta, o que fazer, com que dados, em que formato e o que fazer na dúvida.
- Exemplos mostram o formato e os casos difíceis melhor do que adjetivos.
- Separe os dados da instrução com marcas claras. Isso ajuda, e não é uma barreira de segurança.
- O template de chat transforma a conversa em uma sequência com tokens especiais. Use o do modelo.
- Guarde o prompt com versão e teste cada mudança no mesmo conjunto de casos.

## saidas-estruturadas-de-llms
- Um esquema diz quais campos existem, de que tipo são e quais valores são aceitos.
- Valide toda resposta no seu código, mesmo que o serviço prometa JSON certo.
- JSON válido não quer dizer verdadeiro. Confira também se o dado existe no texto de origem.
- Com formato inválido, tente de novo poucas vezes, mostrando o erro, e depois desista com elegância.
- Dê ao modelo um jeito de dizer que não sabe, e às pessoas uma fila para os casos duvidosos.

## pratica-extrair-campos-de-tickets
- JSON válido, acerto por campo e omissão são medidas diferentes. Uma taxa única esconde o problema.
- O modelo entregou formato perfeito com números errados, que parecem legítimos.
- Conferir se o valor existe no texto transformou erros silenciosos em casos para revisão.
- Para campos de formato fixo, a expressão regular ganhou do modelo.

## o-que-e-rag
- RAG junta duas etapas: buscar trechos nos seus documentos e gerar uma resposta apoiada neles.
- Se a pessoa quer achar um documento, a busca direta entrega o link e termina ali.
- Contas exatas são trabalho do SQL, porque um modelo de linguagem não soma linhas de uma tabela.
- RAG compensa quando a resposta está espalhada em textos e precisa ser escrita em poucas frases.

## indexacao-no-rag
- Indexar é fazer antes, com calma, o trabalho que deixaria a pergunta lenta.
- O caminho é fonte, extração, normalização, fragmentação, vetorização e gravação.
- Cada trecho guarda de onde veio, em que versão e quem pode ler.
- A versão do corpus diz com que conjunto de documentos uma resposta foi dada.

## consulta-no-rag
- A leitura tem quatro passos: escolher candidatos, montar o contexto, gerar e conferir.
- O filtro de permissão vem antes da comparação, para o trecho proibido nunca virar candidato.
- O contexto leva um identificador em cada trecho, e a resposta cita esses identificadores.
- Quando nenhum candidato serve, a resposta certa é dizer que não encontrou.

## pratica-busca-sql-ou-rag
- Classificar perguntas reais antes de programar mostra se o projeto precisa mesmo de RAG.
- Uma regra de palavras acerta boa parte e erra onde a mesma palavra pede caminhos diferentes.
- Informação insuficiente é uma classe própria, e nenhuma palavra da pergunta a denuncia.
- A tabela de classes vira, depois, o primeiro conjunto de testes do sistema.

## conectores-de-documentos-para-rag
- Um conector lê uma fonte e devolve blocos num formato único, com tipo e texto.
- Markdown e HTML dizem o que é título e o que é lista. PDF guarda letras em posições.
- PDF escaneado é uma foto: sem camada de texto, só OCR consegue ler.
- Tabelas, figuras e código pedem tratamento próprio, porque texto corrido perde o sentido deles.

## limpeza-de-documentos-para-rag
- Em página de duas colunas, ler de cima para baixo mistura frases que não se conhecem.
- Linhas que se repetem no topo ou no pé de quase todas as páginas são moldura, e saem.
- Uma linha quebrada volta a ser frase, e cada item de lista fica com o título que o explica.
- Duplicatas ocupam as vagas do top K, e versões vencidas respondem com segurança a coisa errada.

## identidade-e-origem-dos-trechos
- O id diz qual é o trecho, a versão diz qual edição, e o hash diz se o texto mudou.
- Seção, página, URL e offsets levam a pessoa até a linha exata da origem.
- Tenant e grupos dizem quem pode ler, e a vigência diz a partir de quando e até quando vale.
- O teste da etiqueta é cortar a origem nos offsets e obter o trecho, letra por letra.

## pratica-tres-formatos-rastreaveis
- Cada formato tem o seu endereço natural: página no PDF, âncora no HTML, linha no Markdown.
- A prova é reler a origem do zero e achar o mesmo texto no endereço guardado.
- O programa também precisa falhar quando a origem muda, e isso faz parte do teste.

## chunking
- Chunk é o pedaço de texto que o sistema guarda, busca e entrega ao modelo.
- A janela fixa corta de tantos em tantos tokens, sem ler, e às vezes parte uma frase ao meio.
- A divisão recursiva tenta cortar por seção, depois por parágrafo e, por último, por frase.
- A divisão semântica corta onde o assunto muda, e paga um vetor por frase para descobrir.

## chunks-com-estrutura
- Um pedaço perde o assunto quando o título ficou no pedaço anterior.
- Escrever o caminho da seção no começo do pedaço devolve o assunto a custo baixo.
- Buscar pelo filho pequeno e entregar o pai grande junta precisão com contexto.
- Tabela leva o cabeçalho em cada parte, e código se corta em funções inteiras.

## experimentos-de-chunking
- A sobreposição protege a frase que caiu na emenda, e cobra em pedaços repetidos.
- Pedaços minúsculos atrapalham a busca, e pedaços enormes passam do limite do modelo.
- O gabarito marca a posição da evidência no documento original, e não o número do pedaço.
- Com esse gabarito, dá para mudar o corte à vontade sem anotar tudo outra vez.

## pratica-tamanho-do-chunk
- O orçamento de contexto fica fixo em 1024 tokens, e cada corte se vira com ele.
- O acerto é medido pela passagem original, marcada no documento antes de qualquer corte.
- Pedaços grandes deixam espaço vazio no orçamento quando o próximo não cabe.
- Diferenças de uma ou duas perguntas não decidem nada. Repita com outros acervos sorteados.

## escolher-modelo-de-embedding
- O modelo precisa ter visto português e textos parecidos com os seus.
- O que passa do limite de entrada é descartado sem erro, e some da busca.
- A dimensão multiplica a memória do índice. O número de trechos multiplica de novo.
- Licença e latência eliminam candidatos antes de qualquer teste de qualidade.

## codificar-textos-em-lote
- Alguns modelos esperam uma palavra na frente, para saber se o texto é pergunta ou passagem.
- O lote aproveita a máquina, e juntar textos de tamanho parecido evita trabalho com vazio.
- Pooling resume um vetor por token em um vetor por texto, e a normalização deixa todos com tamanho 1.
- A chave do cache leva o conteúdo, o modelo, a revisão e o prefixo.

## trocar-o-modelo-de-embedding
- Cada modelo tem o seu espaço, e uma distância entre espaços diferentes não significa nada.
- A dimensão igual engana, porque a conta funciona e o resultado é acaso.
- O índice novo é montado em paralelo, enquanto o antigo continua atendendo.
- A troca é um ponteiro, e voltar atrás é mover o ponteiro de novo.

## pratica-dois-modelos-de-embedding
- Separar as perguntas por tipo mostra onde cada modelo falha, e a média esconde isso.
- O tamanho do índice depende da dimensão, e por isso empata aqui.
- O tempo de codificação depende do modelo, da máquina e do tamanho dos textos.
- Com 34 perguntas, uma diferença pequena ainda pode ser sorte.

## busca-vetorial-exata
- A busca exata lê todas as linhas permitidas, e por isso nunca perde um vizinho.
- Cada operador mede uma distância diferente, e o índice só serve ao operador para o qual foi criado.
- O filtro de cliente e de grupo fica no WHERE, antes da ordenação.
- Ela é a referência que diz quanto um índice aproximado errou.

## hnsw-e-ivfflat
- A busca aproximada olha uma parte pequena das linhas e às vezes perde um vizinho.
- HNSW é um grafo em andares, e o ef_search diz quanto ele procura antes de parar.
- IVFFlat separa os vetores em listas, e o probes diz quantas listas abrir.
- O recall aproximado é a parte do top K exato que o índice devolveu.

## operar-busca-vetorial-no-postgresql
- O EXPLAIN ANALYZE mostra se o índice foi usado e quantos blocos foram lidos.
- O índice vetorial entrega os vizinhos do acervo todo, e o filtro joga fora os que não servem.
- Com filtro raro, sobram poucos candidatos. A busca iterativa continua até completar o LIMIT.
- Partição por cliente dá a cada um o próprio índice e evita que um atrapalhe o outro.

## pratica-top-10-exato-ou-aproximado
- O gabarito é a busca exata com o mesmo filtro de cliente, e não a do acervo todo.
- Separar por cliente mostra que a média geral esconde o caso raro.
- O p95 é o tempo que 95 em cada 100 consultas não passam.
- A melhor escolha muda conforme o tamanho do cliente.

## candidatos-da-busca-hibrida
- A busca lexical acha a palavra exata, e por isso brilha em códigos, siglas e nomes.
- A busca densa acha o sentido, mesmo quando nenhuma palavra coincide.
- O ranking de texto do PostgreSQL não conhece a raridade das palavras no acervo. O BM25 conhece.
- As duas listas se juntam pelo id do trecho, para nenhum trecho aparecer duas vezes.

## reciprocal-rank-fusion
- Notas de buscas diferentes não se somam, porque cada uma tem a sua escala.
- O RRF usa só a posição em cada lista, e quem aparece bem nas duas sobe.
- Normalizar e pesar as notas dá mais controle, e exige calibrar com exemplos.
- O MMR troca o quinto trecho igual aos outros por um que traz algo novo.

## reranking
- O reranker lê a pergunta e o trecho juntos, e por isso nota detalhes que o vetor perdeu.
- Ele só reordena o que recebeu. O documento que não virou candidato continua perdido.
- O custo cresce com o número de candidatos, porque cada par é uma leitura nova.
- Um prazo e um plano B garantem a resposta quando o reranker demora.

## pratica-quatro-buscas
- As quatro buscas respondem às mesmas perguntas, com o mesmo acervo e o mesmo corte final.
- Anotar a posição do documento em cada etapa mostra onde ele caiu.
- A híbrida não vence por ser híbrida. Aqui, a densa sozinha empatou ou passou na frente.
- Um documento fora dos candidatos nunca volta, por melhor que seja o reranker.

## interpretar-a-pergunta-no-rag
- Antes de buscar, descubra a intenção, os nomes citados e o período de tempo.
- Datas relativas como ontem precisam de uma data de hoje definida pelo servidor.
- Se dois assuntos cabem na mesma pergunta, uma pergunta curta de volta custa menos que um chute.
- Palavras como ele e isso apontam para mensagens anteriores, e sozinhas não dizem nada à busca.

## expandir-a-consulta-no-rag
- Reescrever produz uma pergunta que se entende sem ler a conversa.
- Multi-query busca com várias versões da mesma pergunta e junta as listas.
- Decompor separa uma pergunta de duas partes em duas buscas.
- HyDE busca com uma resposta imaginada, e pode desviar se a imaginação errar o assunto.

## roteamento-de-consultas-no-rag
- O roteador escolhe entre banco, documentos, os dois ou nenhum.
- Para o banco, o modelo preenche parâmetros de uma lista permitida, e nunca escreve SQL livre.
- Cliente e permissões vêm da sessão, e não entram nos parâmetros que o modelo escolhe.
- Um limite de passos e uma condição de parada impedem que a busca rode para sempre.

## pratica-conversa-com-pronomes
- A pergunta com pronome, sozinha, manda a busca para qualquer lugar.
- Usar o histórico inteiro na busca mistura o assunto velho com o novo.
- Reescrever com a última entidade citada resolve o pronome e respeita a troca de assunto.
- O teste registra a consulta final e a fonte esperada, e não só a resposta.

## orcamento-de-contexto
- O espaço do modelo é dividido entre instruções, pergunta, trechos e a resposta que ainda virá.
- Reserve primeiro a saída. Os trechos ficam com o que sobrar.
- Informação no meio de um contexto longo tende a ser menos aproveitada que nas pontas.
- Tirar frases repetidas e fora do assunto abre espaço sem inventar nada.

## citacoes-e-fundamentacao
- Fundamentar é ligar cada afirmação ao identificador de um trecho que foi mesmo recuperado.
- Uma citação só vale quando leva à página e ao trecho, e o texto está lá.
- O programa confere se o trecho existe. Se ele sustenta a frase é outra pergunta.
- Quando duas fontes se contradizem, data e autoridade decidem, e a resposta conta que havia conflito.

## abstencao-no-rag
- A resposta sai num formato fixo, com afirmações, referências e o que ficou faltando.
- O código confere se os IDs existem e se toda afirmação tem apoio.
- Há três finais, responder tudo, responder uma parte e dizer o que falta, ou não responder.
- A nota da busca, sozinha, separa mal o que tem resposta do que não tem.

## pratica-duas-politicas-em-conflito
- A vigência é um filtro aplicado antes da busca, e não um palpite do modelo.
- A mesma pergunta tem respostas diferentes conforme a data em que se pergunta.
- A conferência corta o documento nos offsets citados e compara letra por letra.
- O teste inclui uma citação adulterada, para provar que o conferidor acusa.

## conjunto-de-avaliacao-para-rag
- O conjunto junta perguntas reais sem dados pessoais e casos escritos para cobrir buracos.
- Ele precisa de perguntas curtas, de várias etapas e de algumas sem resposta no acervo.
- Cada pergunta leva a evidência, com nota para o trecho que responde e para o que só ajuda.
- Monte o conjunto antes de mexer em modelo, corte ou índice. Sem ele, tudo é opinião.

## metricas-de-busca
- Hit@K pergunta se veio algum certo entre os K primeiros.
- Precision@K mede quanto da lista presta, e Recall@K mede quanto do que presta veio.
- MRR olha só o lugar do primeiro acerto.
- NDCG premia pôr o mais relevante no topo e compara com a melhor ordem possível.

## protocolo-de-avaliacao-de-busca
- As escolhas são feitas nas perguntas de desenvolvimento, e o teste é visto uma vez, no fim.
- Um trecho sem julgamento não é um trecho errado. Às vezes, ele é uma evidência que ninguém anotou.
- A análise pareada compara os dois sistemas em cada pergunta e olha as diferenças.
- Quebrar por idioma, tema e cliente mostra quem perde com a mudança.

## pratica-hit-e-recall
- Hit@5 olha se apareceu pelo menos um. Recall@5 conta a parte que apareceu.
- Com três fontes e uma recuperada, o hit dá nota máxima e o recall dá um terço.
- A métrica certa depende de a pergunta precisar de uma fonte ou de todas.
- Uma média de hits perfeita pode esconder respostas pela metade em todas as perguntas.

## rubrica-de-resposta-gerada
- Correção compara com a verdade. Fidelidade compara com os trechos entregues ao modelo.
- Uma resposta pode ser fiel a um documento velho e estar errada.
- Completude conta quantos pontos esperados apareceram.
- Precisão das citações confere se cada fonte citada sustenta a frase em que está.

## medir-abstencao
- Há dois erros opostos, recusar o que tinha resposta e responder o que não tinha.
- Cobertura é a parte das perguntas que o sistema aceita responder.
- Em geral, quanto menos ele responde, mais acerta no que responde.
- O ponto certo da curva depende do preço de cada erro.

## juiz-llm-e-ragas
- Na revisão cega, a pessoa não sabe qual sistema escreveu a resposta.
- O kappa desconta a concordância que aconteceria por sorte.
- Um juiz automático só merece confiança depois de comparado com notas humanas.
- O teste de regressão trava a mudança quando a nota cai além do combinado.

## pratica-onde-o-rag-falhou
- Dar ao gerador a evidência ideal separa o que é culpa dele do que é culpa da busca.
- Se ele erra até com a página certa na mão, melhorar a busca não resolve.
- Se a evidência estava entre os candidatos e não foi ao contexto, o defeito é da seleção.
- Cada célula da matriz tem um conserto e um responsável diferentes.

## autorizacao-no-rag
- Quem é a pessoa e de que cliente ela é vêm do login conferido no servidor, nunca da pergunta.
- O filtro de acesso roda dentro do banco, antes de escolher os vizinhos mais próximos.
- A política no banco segura o vazamento quando uma consulta esquece o filtro.
- Texto recuperado é dado. Se ele trouxer uma ordem, a permissão não pode depender de o modelo recusar.

## isolamento-de-cache-e-historico-no-rag
- A chave do cache leva cliente, permissões, versão do acervo e a pergunta.
- O histórico pertence a uma pessoa e a uma sessão, e o servidor confere os dois.
- O log guarda identificadores e números, e evita o texto da pergunta e dos trechos.
- O link da citação confere o acesso no clique, porque a permissão pode ter mudado.

## sincronizar-o-indice-do-rag
- A sincronização compara a fonte com o índice e só mexe na diferença.
- Rodar duas vezes seguidas não muda nada na segunda, e isso é testável.
- Revogar acesso é urgente e não espera a próxima indexação.
- Mudança grande vai para um índice paralelo, com troca e volta em um passo.

## pratica-dois-clientes-e-revogacao
- Títulos iguais com respostas distintas fazem qualquer vazamento aparecer na hora.
- O teste passa por quatro portas, busca, contexto, cache e link.
- A revogação precisa valer nas quatro, na consulta seguinte.
- Um teste só merece confiança depois de falhar com o defeito colocado de propósito.

## rag-hierarquico
- O trecho pequeno é bom de achar. O trecho grande é bom de ler.
- Vários filhos do mesmo pai viram uma entrega só, com limite de tamanho.
- Expandir para os vizinhos é mais barato que entregar o pai, e pode parar uma frase antes da exceção.
- O resumo ajuda a achar o assunto. Quem prova a resposta é o texto original.
- Todo resumo guarda de onde veio e uma marca do texto que resumiu, para saber quando ficou velho.

## graphrag
- Entidade é a coisa. Relação é a ligação entre duas coisas. Cada ligação guarda o documento que a prova.
- Resolver identidade é juntar os nomes da mesma coisa sem juntar coisas diferentes de mesmo nome.
- A travessia tem limite de passos e de tipos de ligação, senão traz o grafo quase todo.
- GraphRAG também agrupa o grafo e resume cada grupo, para perguntas sobre o conjunto.
- Montar o grafo custa caro. Só vale se as perguntas são sobre ligações.

## rag-multimodal
- Uma linha de tabela sem o cabeçalho é só um monte de números.
- Imagem pode ser buscada pela legenda, pelo texto extraído ou por um vetor da própria imagem.
- Um vetor por página faz a média de tudo. Vários vetores guardam cada parte.
- Vários vetores acham melhor o detalhe, e ocupam muito mais espaço.
- Se o documento cabe inteiro no contexto, essa é a primeira alternativa a testar.

## pratica-cruzar-documentos
- A pergunta de vários saltos só está atendida se todas as evidências entraram no contexto.
- Sem um orçamento igual para todos, a comparação não vale.
- Seguir links alcança o documento que não se parece com a pergunta.
- Seguir links gasta espaço. Com orçamento curto, as páginas alcançadas nem cabem.
- O contexto longo ganha sempre que tudo cabe, e paga por tudo em cada pergunta.

## diagnosticar-erros-de-llm
- Erro de conhecimento some quando você cola o fato certo no prompt.
- Erro de formato ou de estilo some quando você mostra um exemplo pronto.
- Erro de raciocínio continua mesmo com o fato na mão, e some quando uma ferramenta faz a conta.
- Teste uma ajuda por vez, para saber qual delas resolveu.

## prompt-rag-ou-treinamento
- Exemplos no prompt ensinam formato em minutos, sem treinar nada.
- RAG entrega fatos que mudam, com fonte, e atualizar é trocar o documento.
- O ajuste supervisionado muda o comportamento e o estilo, e não serve para guardar fatos que mudam.
- O pré-treino continuado ensina a língua de uma área e pede muito texto.

## viabilidade-do-fine-tuning
- Ter os dados guardados não significa ter o direito de treinar com eles.
- Só os pesos já pedem parâmetros vezes bytes, e o treino completo pede várias vezes isso.
- O treino é um gasto que se repete a cada modelo base novo e a cada mudança da tarefa.
- Antes de treinar, confira se o seu teste é grande o bastante para enxergar o ganho esperado.

## pratica-trinta-erros-por-causa
- A causa vem de um teste que muda uma coisa só, e não do palpite de quem lê o erro.
- Uma boa hipótese diz o número que a derrubaria, escrito antes de rodar.
- Aqui a hipótese caiu, porque parte dos erros de fato vinha da busca, e não do documento velho.
- Confira também se o conserto quebrou respostas que estavam certas.

## dados-para-fine-tuning
- Cada exemplo traz o pedido e a resposta que você assinaria embaixo.
- O template de conversa junta as mensagens com tokens de controle, e cada modelo tem o seu.
- Use no treino o mesmo template do uso real, chamando apply_chat_template.
- Tire as quase cópias e separe o teste por família de tarefa, para não medir memória.

## treinar-um-fine-tuning
- Fine-tuning continua o treino de um modelo pronto, com os seus exemplos e um passo pequeno.
- A máscara põe -100 nas posições do pedido, e a perda ignora essas posições.
- Truncar corta o fim, que é onde fica a resposta. Conte quantos exemplos perderam o alvo.
- Packing junta exemplos curtos na mesma linha para não gastar conta com enchimento.

## avaliar-um-fine-tuning
- O rival do modelo ajustado é o modelo base com o mesmo prompt, e também com o melhor prompt.
- Uma média só esconde regressões. Dê uma nota por habilidade e por domínio.
- Treinar só a tarefa nova pode apagar as antigas por completo.
- Misturar uma parte de exemplos antigos no treino costuma preservar o que já funcionava.

## pratica-fine-tuning-de-extracao
- Os dois concorrentes usam o mesmo modelo e são medidos nos mesmos tickets, campo por campo.
- Com exemplos no prompt, o modelo pegou o formato e copiou o número, e errou a maioria dos temas.
- O ajuste acertou todos os temas e piorou na urgência, porque o treino não tinha frases com “não é”.
- No “tudo certo”, os dois empataram. Só a nota por campo mostrou a diferença.
- Clientes, frases e moldes do teste ficam fora do treino, senão a nota mede memória.

## lora
- LoRA congela os pesos originais e treina duas matrizes magras que se somam a eles.
- O rank diz quão magras elas são. Rank maior aprende mais e custa mais.
- O alpha, dividido pelo rank, regula a força da correção.
- Desligar o adaptador devolve o modelo original, sem nenhuma perda.

## memoria-e-qlora
- A memória do treino tem quatro donos: pesos, gradientes, estados do otimizador e ativações.
- QLoRA guarda os pesos congelados em 4 bits e treina só o adaptador, em precisão maior.
- Gradient checkpointing joga fora ativações e as recalcula depois, trocando tempo por memória.
- Acumular gradientes simula um lote grande com vários lotes pequenos.

## entregar-um-modelo-adaptado
- O adaptador separado é um arquivo pequeno, e a mesma base atende várias tarefas.
- Fundir soma a correção aos pesos e dá as mesmas respostas, sem a peça extra.
- Quantizar depois do treino encolhe o arquivo. Meça a nota em cada degrau.
- Destilar treina um modelo menor para imitar as probabilidades do maior.
- Adaptador só funciona com a base, a revisão e o tokenizer com que nasceu.

## pratica-dois-ranks-de-lora
- Compare com tudo igual, menos o rank: dados, semente, passos e teste.
- Cada rank roda em um processo separado, para o pico de memória não se misturar.
- Oito vezes mais parâmetros treinados quase não mudaram a memória, porque a base domina a conta.
- O intervalo da diferença incluiu o zero, e nenhum dos dois ficou bom o bastante para publicar.

## dados-de-preferencia
- Pessoas comparam duas respostas com mais firmeza do que dão notas de 1 a 10.
- Permita o empate, e conte-o. Forçar a escolha cria ruído com cara de opinião.
- Sorteie a ordem e repita uma parte dos casos com a ordem invertida.
- Verifique se a resposta mais longa ganha só por ser mais longa.

## rlhf-e-dpo
- O modelo de recompensa aprende a dar nota a partir de pares em que alguém escolheu um lado.
- No RLHF, o modelo gera respostas, recebe notas e é puxado para as melhores, sem se afastar muito da referência.
- O PPO limita o tamanho de cada passo, para o treino não dar saltos.
- O DPO usa os pares direto na perda, sem modelo de recompensa e sem gerar respostas durante o treino.

## riscos-do-treino-por-preferencia
- A recompensa é uma cópia imperfeita do que você quer, e o treino acha a diferença entre as duas.
- Otimizar demais pode subir a nota do avaliador e derrubar a qualidade real.
- O modelo pode perder variedade e passar a recusar pedidos legítimos.
- Uma taxa de vitória sem intervalo não diz se houve melhora.

## pratica-avaliacao-as-cegas
- A ficha do avaliador não traz a origem. A chave fica em outro arquivo.
- Cada par é julgado duas vezes, com a ordem invertida, e quem muda de lado não tem preferência ali.
- Só preferência que resiste à inversão e se repete entre pessoas serve para treino.
- A regra de decisão é escrita antes de abrir a chave.

## chamada-de-ferramentas-e-mcp
- O modelo não executa nada. Ele devolve o nome da ferramenta e os argumentos.
- O schema diz quais argumentos existem e de que tipo, e o seu código confere antes de rodar.
- No MCP, ferramentas são escolhidas pelo modelo, recursos pelo aplicativo e prompts pelo usuário.
- Na versão atual do MCP, cada pedido leva a versão e as capacidades. O antigo aperto de mãos saiu.

## execucao-segura-de-ferramentas
- Trate os argumentos do modelo como entrada de um desconhecido, e recuse campos que você não pediu.
- Quem é o usuário e de qual cliente vem da sessão, e nunca de um argumento escrito pelo modelo.
- Ação que sai do sistema pede aprovação presa àqueles argumentos exatos.
- Uma chave de idempotência faz a segunda tentativa devolver o resultado da primeira.

## resiliencia-de-ferramentas-de-ia
- Toda chamada tem um prazo, e a tarefa inteira tem outro, que manda nos demais.
- Repita poucas vezes, com espera crescente, e só o que pode ser repetido sem dano.
- Devolva o que conseguiu e diga o que faltou, em vez de falhar por inteiro.
- O texto que volta de uma ferramenta é informação para ler, e nunca uma ordem para cumprir.

## pratica-ferramenta-so-de-leitura
- O cliente dono dos dados vem do ambiente do servidor, e a ferramenta nem tem esse argumento.
- O schema publicado proíbe campos extras, e o servidor confere de novo na chegada.
- Job de outro cliente e job inexistente devolvem a mesma resposta, letra por letra.
- O banco é aberto em modo de leitura, para que nem um defeito no código consiga escrever.

## orquestracao-de-agentes-de-ia
- No fluxo fixo, o código decide a ordem. No agente, o modelo decide a cada volta.
- O roteador é o meio-termo. Ele escolhe um entre poucos caminhos conhecidos.
- Um plano escrito pelo modelo deve ser conferido por código antes de rodar.
- Guardar o estado a cada passo permite retomar de onde parou, sem repetir efeitos.

## memoria-de-agentes-de-ia
- O modelo não lembra nada entre chamadas. O seu programa reenvia o que importa.
- O estado da tarefa fica em campos, no banco, e não perdido no meio da conversa.
- Resumir economiza espaço e perde detalhe. Fixe à parte o que não pode sumir.
- Memória entre conversas pede consentimento, origem, validade e um jeito de corrigir e apagar.

## controle-de-agentes-de-ia
- Todo agente precisa de três tetos, de passos, de custo e de tempo, conferidos pelo código.
- Repetir a mesma ferramenta com os mesmos argumentos é sinal de ciclo.
- Ao parar, entregue o que foi feito e o motivo, para uma pessoa continuar dali.
- Avalie o resultado e também o caminho, porque acertar por sorte ou por meio proibido não vale.

## pratica-fluxo-fixo-ou-agente
- Compare nos mesmos casos e com as mesmas falhas, sorteadas uma vez só.
- Custo por tarefa concluída divide o gasto total, com os fracassos dentro, pelo número de acertos.
- Com tudo funcionando, os dois empataram em acertos, e o fluxo fixo gastou cerca de metade.
- Com ferramentas fora do ar, o agente contornou parte das falhas, pagando mais por acerto.

## rastrear-experimentos-com-mlflow
- Uma execução guarda parâmetros, métricas, etiquetas e arquivos, sempre juntos.
- Sem a versão dos dados e do código, um número bom não pode ser repetido.
- Guarde também a semente, a máquina, as versões e a duração.
- O MLflow funciona num arquivo local, sem servidor, desde o primeiro dia.

## registro-de-modelos
- A assinatura diz os nomes e tipos do que entra e do que sai, e recusa o que não combina.
- O preparo dos dados e o limiar fazem parte do modelo. Publicados à parte, eles se desencontram.
- A ficha conta para que serve, com que dados foi feito, onde erra e onde não usar.
- O registro guarda versões numeradas do pacote inteiro.

## governanca-de-modelos
- Pesos baixados da internet têm dono e licença, e nem toda licença permite uso comercial.
- Os critérios de aprovação são escritos antes e conferidos por código.
- Uma pessoa com nome responde por cada versão publicada.
- Um apelido como producao aponta para a versão em uso, e voltar atrás é mudar o apelido.

## pratica-reproduzir-em-outro-ambiente
- Guarde 50 entradas fixas e as previsões delas junto com cada modelo.
- A tolerância é escolhida antes, a partir do que uma diferença causaria na decisão.
- Aqui, refazer o treino com outras versões deu previsões idênticas, e a precisão de 32 bits mudou só as últimas casas.
- Compare também as decisões, porque uma diferença minúscula pode cair em cima do limiar.

## pipelines-de-treino
- Cada etapa recebe um arquivo, confere e entrega outro. Se falhar, a próxima não começa.
- Um snapshot é uma cópia dos dados que nunca muda, com o nome tirado do conteúdo.
- O modelo novo só é promovido se vencer o atual no mesmo conjunto, dentro das regras.
- O orquestrador cuida de agenda, ordem, repetição e registro, e não da lógica do treino.

## feature-store
- A loja offline guarda o histórico para treinar, e a online guarda o valor mais recente para prever.
- A junção no ponto do tempo entrega o valor que se conhecia naquela data, e nunca um valor do futuro.
- Backfill é recalcular o passado com a regra nova, respeitando as mesmas datas.
- Validade e valor padrão precisam ser iguais nos dois lados.

## ci-cd-e-treino-continuo
- Em ML, a mudança pode vir do código, dos dados ou do mundo, e cada uma pede um teste.
- CI roda testes rápidos em toda alteração, com um lote pequeno e fixo de dados.
- CD entrega o mesmo pacote já testado, sem treinar de novo no caminho.
- CT treina de novo por agenda, por volume ou por queda de qualidade, e ainda passa pela promoção.

## pratica-reprocessar-sem-duplicar
- Cada linha tem uma chave que vem da origem, e o banco recusa a segunda cópia.
- O lote inteiro entra em uma transação, para não ficar pela metade.
- Uma coluna inválida para o pipeline antes do treino, e o campeão continua o mesmo.
- A prova é um teste que conta linhas e compara a versão publicada antes e depois.

## servir-modelos-com-fastapi
- O Pydantic confere tipos e faixas antes de o modelo ver qualquer número.
- Carregue o modelo uma vez, no início do processo, e nunca a cada pedido.
- No gRPC, o contrato mora em um arquivo proto, e campos novos ganham números novos.
- Num lote, cada item tem a própria resposta, com sucesso ou erro.

## topologia-nestjs-e-python
- O NestJS cuida de identidade, limites e regra de produto, e o Python só do modelo.
- O serviço de modelo fica em rede interna e nunca recebe o navegador direto.
- Trabalho longo vai para uma fila, e o cliente recebe um número para acompanhar.
- Mensagem que falha várias vezes vai para uma fila separada, onde alguém investiga.

## operar-um-servico-de-modelo
- Pronto quer dizer modelo carregado e uma previsão de teste feita.
- Com limite de concorrência, o excesso recebe uma recusa rápida, em vez de uma espera sem fim.
- O prazo viaja com o pedido, e trabalho vencido nem começa.
- O plano B é uma regra simples e previsível, e a resposta diz que veio dela.

## pratica-endpoint-de-previsao
- O endpoint e o lote usam o mesmo pacote e a mesma função de preparo.
- A igualdade é testada em contas de verdade do conjunto, incluindo as que ficam perto do limiar.
- Quando o modelo passa do prazo, uma regra responde, e a resposta avisa a origem.
- Um teste com o defeito plantado mostra que a comparação sabe reprovar.

## batching-e-kv-cache
- O batching dinâmico espera um instante para juntar pedidos e processa todos de uma vez.
- O KV cache guarda as contas dos tokens já lidos, e cada token novo custa pouco.
- O prefill lê a pergunta inteira de uma vez, e a decodificação escreve um token por vez.
- A memória do cache cresce com o tamanho do texto e com o número de conversas ao mesmo tempo.

## onnx-e-vllm
- O ONNX descreve o modelo em um arquivo neutro, e o ONNX Runtime o executa sem PyTorch.
- Depois de exportar, compare as saídas com as do modelo original.
- O vLLM junta batching contínuo, KV cache e cache de prefixo em um servidor pronto para LLMs.
- Réplicas aumentam quantos pedidos cabem, e dividir o modelo só serve quando ele não cabe em uma placa.

## medir-inferencia
- TTFT é a espera até o primeiro token, e a latência entre tokens é o ritmo depois dele.
- A média esconde os casos ruins, e p95 e p99 mostram quem mais sofre.
- Vazão e latência puxam para lados opostos, então informe as duas juntas.
- O custo que importa é por resposta útil, e não por resposta enviada.

## pratica-achar-o-limite-do-servico
- Escreva o limite de p95 antes de medir, para o resultado não escolher a regra.
- Varie uma coisa por vez, primeiro a concorrência e depois o tamanho do contexto.
- Depois que os núcleos enchem, mais concorrência só vira fila.
- A capacidade escolhida leva uma folga, porque o teste é mais comportado que a vida.

## implantar-modelos
- A imagem guarda código e bibliotecas, e a configuração diz qual modelo carregar.
- Em shadow, o modelo novo responde em silêncio, e ninguém recebe a resposta dele.
- No canário, uma parte pequena e fixa das pessoas usa o novo, e a porta abre aos poucos.
- Modelo, prompt, índice e schema voltam juntos, porque foram testados juntos.

## drift-e-observabilidade-de-modelos
- O trace mostra em que etapa o tempo de cada pedido foi gasto, e com qual versão.
- Compare entradas, scores e embeddings de hoje com um período de referência.
- Data drift muda as entradas, label shift muda a proporção das respostas e concept drift muda a regra.
- O concept drift é o mais traiçoeiro, porque pode piorar o modelo sem mexer nas entradas.

## qualidade-e-incidentes-em-ml
- Uma coorte só recebe nota depois que o prazo do rótulo venceu para todos.
- Com muitos dados, qualquer diferença mínima tem p-valor pequeno, então olhe o tamanho do efeito.
- O orçamento de erro diz quanta falha cabe no mês e quando parar de lançar novidades.
- O runbook lista sinais, primeiras ações e quem decide, antes de a crise chegar.

## pratica-simular-drift
- A mudança nas entradas disparou o PSI, e a qualidade ficou igual.
- A mudança na regra quase não apareceu nas entradas, e a qualidade caiu.
- Reverter resolve defeito do último deploy, e não resolve mudança do mundo.
- Retreinar pede rótulos maduros do período novo, em quantidade suficiente.

## privacidade-de-dados-em-ml
- Cada coluna precisa de um motivo e de um prazo, e sem os dois ela não entra.
- Trocar o CPF por um código é pseudonimizar, e o dado continua sendo pessoal.
- Expressões regulares acham CPF e e-mail, e deixam passar nomes e histórias.
- Apagar na origem não apaga trechos, embeddings, cache, datasets e modelos derivados.

## seguranca-de-sistemas-com-llm
- Abrir um pickle executa código, então use formatos que só guardam números.
- Fixe versões e confira o hash do modelo antes de carregar.
- Pedir ao modelo que ignore instruções externas ajuda, e não garante.
- Trate a saída do modelo como texto de um desconhecido, e confira permissões no código.

## equidade-em-modelos
- Uma média boa pode esconder um grupo pequeno em que o modelo quase não funciona.
- Grupo com poucos dados no treino costuma errar mais, e poucos dados no teste escondem isso.
- Olhe qual erro acontece e o que ele custa para a pessoa, além da porcentagem.
- Quem recebe a decisão precisa saber que ela existe e ter como pedir revisão.

## pratica-bloqueios-de-release
- Cada risco vira um teste com dados sintéticos e um limite escrito antes de rodar.
- O bloqueio devolve um código de erro, e o CI para sem depender de alguém ler um relatório.
- Poucos casos em um grupo também reprovam, porque sem medida não há aprovação.
- Os três testes falharam na primeira versão, e isso mostra que eles sabem falhar.

## como-estudar-machine-learning
- Machine Learning é mostrar exemplos para o computador descobrir a regra, em vez de escrevê-la.
- A trilha tem 13 etapas, e você não precisa fazer todas para chegar ao seu objetivo.
- Marque um assunto como sabido quando conseguir explicá-lo com um exemplo seu.
- Uma prática só termina quando você a refaz e aponta ao menos uma limitação.

## bibliotecas-de-machine-learning
- Escolha a ferramenta pela tarefa que tem na mão, e não pela lista de tendências.
- NumPy, pandas, Matplotlib e scikit-learn bastam para as seis primeiras etapas.
- Aprenda uma ferramenta de cada tipo, e só compare com outra quando a primeira incomodar.
- Arquivo de modelo pode executar código ao abrir, então só carregue o que tem origem confiável.

## laboratorio-da-reta-em-numpy
- Treinar é repetir quatro passos, prever, medir o erro, achar a direção e dar um passinho.
- O gradiente diz para que lado cada número deve ir, e dá para calculá-lo à mão com três pontos.
- Taxa pequena demais demora, e grande demais faz o erro explodir.
- O mesmo laço treina uma reta de dois números e uma rede de bilhões.

## experimentos-ab
- O sorteio deixa os dois grupos parecidos em tudo, menos na novidade, e por isso a diferença pode ser atribuída a ela.
- Uma métrica primária decide o teste, e as métricas de guarda só servem para impedir um estrago.
- O tamanho da amostra sai da menor diferença que vale a pena enxergar, escolhida antes de começar.
- Espiar todo dia e parar no primeiro resultado bom multiplica os alarmes falsos.

## inferencia-causal
- O efeito em uma pessoa é a diferença entre dois futuros, e só um deles acontece.
- O confundidor causa o tratamento e o resultado, e precisa ser levado em conta.
- O colisor é consequência dos dois, e controlar por ele cria uma relação que não existe.
- Sem sorteio, o efeito depende de hipóteses que os dados não conseguem provar sozinhos.

## metodos-causais
- O escore de propensão é a chance de cada pessoa ter recebido o tratamento.
- Dar mais peso a quem é raro no seu grupo faz os dois grupos ficarem parecidos.
- Diferenças em diferenças desconta o que teria mudado de qualquer jeito, se os grupos andavam em paralelo.
- Uplift estima em quem a ação funciona, que é diferente de quem tem mais risco.

## pratica-confundidor-simulado
- A simulação é o único lugar em que o efeito verdadeiro é conhecido, e por isso serve para testar o método.
- Comparar usuários do mesmo nível de atividade derruba quase todo o exagero.
- Três ajustes diferentes chegaram perto do efeito verdadeiro, porque o confundidor estava na tabela.
- Quando parte do confundidor fica escondida, todos os ajustes erram juntos e com pose de certeza.

## modelagem-bayesiana
- O prior é o que se acha antes dos dados, e o posterior é o que se acha depois deles.
- A resposta é uma distribuição inteira, que mostra o palpite e o tamanho da dúvida.
- O pooling parcial faz quem tem poucos dados emprestar informação do grupo.
- MCMC passeia pelos valores possíveis, e a inferência variacional ajusta uma forma simples, mais rápida e menos fiel.

## aprendizado-online
- O modelo online guarda só os pesos e se corrige a cada exemplo, sem reler os dados antigos.
- Ele acompanha um mundo que muda, e um modelo congelado fica para trás.
- Preveja primeiro e aprenda depois, porque a nota só vale se o exemplo era novidade.
- Se a resposta demora dias, o aprendizado também demora, e a avaliação precisa imitar essa espera.

## incerteza-em-modelos
- A incerteza aleatória vem do acaso do mundo, e juntar mais exemplos não a elimina.
- A incerteza do modelo vem da falta de exemplos, e encolhe quando eles chegam.
- A verificação preditiva pede ao modelo que invente dados e compara com os de verdade.
- Rotular primeiro os casos mais duvidosos costuma economizar trabalho, com alguns cuidados.

## pratica-taxa-de-falha-beta-binomial
- A estimativa bruta oscila entre 0% e 100% quando há poucos eventos.
- A beta-binomial puxa cada cliente para o grupo, e a força do puxão cai conforme os dados chegam.
- O grupo é aprendido só com outros clientes, para não usar o gabarito.
- Com muitos eventos, as duas estimativas se encontram.
- Um grupo só pode mostrar o contrário da regra, e repetir a simulação revela o que é sorte.

## formulacao-do-aprendizado-por-reforco
- O agente vê um estado, escolhe uma ação e recebe uma recompensa e um novo estado.
- Num processo de Markov, o estado atual já traz tudo o que importa do passado.
- O desconto faz um prêmio distante valer menos que o mesmo prêmio agora.
- A equação de Bellman diz que uma casa vale o prêmio do passo mais o valor da próxima casa.

## algoritmos-de-aprendizado-por-reforco
- O bandit é o caso sem estados, em que só é preciso descobrir a melhor opção perdendo pouco no caminho.
- Q-learning aprende supondo que vai jogar bem depois, e SARSA aprende com o que ele mesmo faz.
- O DQN troca a tabela por uma rede neural, para quando há estados demais.
- O gradiente de política ajusta direto as chances de cada ação, e o PPO limita o tamanho de cada ajuste.

## avaliar-aprendizado-por-reforco
- Explorar demais desperdiça, e explorar de menos prende o agente no primeiro acerto.
- On-policy aprende com o que o agente faz agora, e off-policy aprende também com dados de outro jogador.
- Dados históricos só informam sobre ações que alguém já tentou.
- Reporte várias sementes e assista às partidas, porque a recompensa pode subir pelo motivo errado.

## pratica-agente-no-gymnasium
- A política aleatória é o baseline, e a solução calculada com as regras do jogo é o teto.
- A dispersão entre sementes faz parte do resultado, e não é um detalhe de rodapé.
- Treino e avaliação usam partidas diferentes, e a avaliação não faz jogadas ao acaso.
- Com chão liso, nem a política perfeita chega sempre, e a nota precisa ser lida contra esse limite.

## grafos-para-ml
- Um grafo tem nós, que são as coisas, e arestas, que são as ligações entre elas.
- A aresta pode ter direção e peso, e escolher errado muda o sentido dos resultados.
- A matriz de adjacência é quase toda zero, e por isso se guardam só as ligações que existem.
- Componentes, centralidade e comunidades descrevem ilhas, pontos importantes e turmas.

## redes-neurais-em-grafos
- O node2vec passeia pelo grafo e dá números parecidos a nós que aparecem nos mesmos passeios.
- Em cada camada de uma GNN, o nó junta a própria informação com um resumo dos vizinhos.
- GCN usa uma média com pesos fixos, GraphSAGE sorteia vizinhos e serve para nós novos, e GAT aprende a quem dar atenção.
- Empilhar camadas demais deixa todos os nós iguais.

## predicao-em-grafos
- Dá para prever o rótulo de um nó, o rótulo do grafo inteiro ou uma ligação que ainda não existe.
- Para treinar previsão de links, é preciso inventar exemplos de não ligação, e o jeito de inventar muda a nota.
- Na avaliação transdutiva, o nó de teste já estava no grafo, e na indutiva, ele é novidade.
- Se o grafo cresce com o tempo, corte pela data e esconda as arestas futuras.

## pratica-prever-links
- Num grafo bipartido, as arestas só ligam uma coleção a um item, nunca itens entre si.
- A popularidade é um adversário forte e barato, e precisa estar em toda tabela de resultados.
- Tudo o que entra no modelo, inclusive as contagens, vem de antes do corte.
- Usar as arestas futuras no grafo leva a uma nota alta que não existe na vida real.

## modelos-generativos
- Um modelo generativo aprende como os dados se espalham e sorteia exemplos novos dali.
- O VAE comprime e reconstrói, com um espaço interno arrumado para poder sortear.
- A GAN põe um gerador contra um fiscal, e pode acabar repetindo sempre a mesma saída.
- A difusão aprende a tirar ruído aos poucos e cria começando de ruído puro.

## modelos-multimodais
- Uma rede lê a imagem, outra lê o texto, e as duas escrevem no mesmo espaço de vetores.
- No treino contrastivo, a foto deve ficar perto da própria legenda e longe das outras do lote.
- Com um bom mapa, dá para classificar imagens escrevendo os nomes das classes, sem treinar de novo.
- A atenção cruzada deixa cada palavra consultar pedaços da imagem, e é assim que um modelo descreve o que vê.

## avaliar-modelos-generativos
- Fidelidade pergunta se cada saída convence, e variedade pergunta se o conjunto cobre tudo.
- A correspondência confere se a saída atende ao pedido, e não se é bonita.
- Uma métrica automática resume muito e pode dar nota ótima a um conjunto errado.
- Copiar o treino engana quase toda métrica, e por isso é preciso procurar cópias de propósito.

## pratica-busca-entre-imagem-e-texto
- Duas redes pequenas aprendem a pôr cada desenho perto da própria legenda.
- O teste usa combinações de forma, cor, tamanho e lugar que nunca apareceram no treino.
- Recall@5 pergunta se o par certo está entre os cinco primeiros, e precisa ser lido junto do acaso.
- Os erros mostram qual detalhe o modelo confunde, e isso vale mais que a média.

## memoria-no-treino-distribuido
- Pesos, gradientes, estados do otimizador e ativações dividem a memória do treino.
- Com Adam em 32 bits, cada parâmetro custa 16 bytes, quatro vezes o tamanho do modelo.
- As ativações crescem com o lote e com o tamanho da entrada, e o resto não.
- Dá para recalcular ativações, dividir os estados entre máquinas ou guardar parte na memória comum.

## paralelismo-de-treino
- No DDP, cada processo tem o modelo inteiro e uma fatia dos dados, e todos fazem a média dos gradientes.
- O resultado é o mesmo de um lote grande em uma máquina só, a menos de arredondamento.
- FSDP e ZeRO repartem pesos, gradientes e estados quando o modelo inteiro não cabe em cada GPU.
- O paralelismo tensorial corta as matrizes, e o de pipeline corta a rede em etapas.

## reproduzir-pesquisa-em-ml
- Antes de acreditar no ganho, veja se o baseline teve o mesmo cuidado que a novidade.
- Reproduzir em escala menor testa a ordem dos resultados, e não o número exato.
- A ablação tira uma peça por vez para saber qual delas faz o trabalho.
- Mais GPUs trazem mais conversa entre elas, e o ganho por GPU diminui.

## pratica-reproduzir-uma-tabela
- O critério de sucesso é escrito antes de rodar.
- Todo desvio do artigo é declarado, inclusive o que parece não ter importância.
- Comparar divisão por divisão mostra diferenças que as médias, sozinhas, deixariam em dúvida.
- Uma GPU que custa três vezes mais só compensa se for mais de três vezes mais rápida no seu treino.

## projeto-previsao-de-inatividade
- Cada linha é uma conta em um dia, com pistas dos 30 dias anteriores e rótulo dos 14 seguintes.
- A nota principal imita o trabalho, com 20 revisões por dia e por cliente.
- A mesma conta aparece em muitos dias, e por isso a incerteza se calcula sorteando contas.
- O modelo só substitui a regra de recência se o ganho se repetir.
- Prever quem vai parar não prova que a revisão evita a parada, e isso pede um experimento.

## projeto-modelo-de-linguagem-de-laboratorio
- O treino do zero serve para entender as peças, e não para ter um modelo útil.
- Bigramas e Transformer só se comparam com o mesmo tokenizador e a mesma perda por token.
- Versões do mesmo documento ficam do mesmo lado da divisão, senão o teste mede memória.
- Na extração, F1 por campo mostra onde cada opção falha, e a validade do JSON é uma conta à parte.
- Ler cinco falhas ensina mais que a segunda casa decimal da nota.

## projeto-copiloto-de-documentacao
- O conjunto de perguntas vem antes da busca, dividido em desenvolvimento e teste, com as categorias preservadas.
- O filtro de cliente e de acesso acontece antes da nota, e nunca depois.
- Compare as buscas no mesmo teste e mostre a contagem junto da média.
- Abster-se é uma resposta, e se mede dos dois lados, quando devia e quando não devia.
- Um teste de acesso que falha bloqueia a publicação, sem negociação.

## projeto-operacao-na-aws-com-nestjs-e-python
- Comece no computador, com Docker Compose, e só depois escolha os serviços da AWS.
- Defina o objetivo de serviço e o orçamento antes do teste, para o resultado não virar opinião.
- Mensagem repetida é normal numa fila, e quem protege é o banco, com uma chave única.
- A nova versão começa com pouco tráfego e volta sozinha se piorar.
- Boa parte das peças pode sair enquanto o volume é pequeno, e isso também se entrega por escrito.

## cheat-sheet-de-machine-learning
- Comece pela decisão, passe pela regra simples e só então escolha um modelo.
- A métrica vem do custo do erro, e é escolhida antes de ver os resultados.
- Nota boa demais é motivo para procurar vazamento.
- Use a busca da página, e siga os links para a explicação com calma.

## cheat-sheet-de-scikit-learn-e-pytorch
- Os blocos formam um roteiro só, do arquivo de dados ao modelo salvo, e rodam na ordem.
- No scikit-learn, o preparo mora dentro do pipeline para não vazar.
- No PyTorch, o passo é sempre limpar, prever, voltar e ajustar.
- Fixe a semente e anote as versões antes de comparar resultados.

## cheat-sheet-de-llms-e-rag
- Fato que muda pede busca, formato pede exemplo no prompt e estilo constante pede ajuste.
- No RAG, meça a busca antes da resposta, porque trecho não achado ninguém conserta depois.
- Permissão se confere no servidor e no banco, nunca no prompt.
- Modelo, prompt, índice e esquema são publicados e desfeitos juntos.

## detector-de-fraude
- O sistema recebe uma compra de cartão e responde se ela deve ser segurada para confirmação.
- Os dados são inventados por um programa. Os resultados não valem para banco nenhum.
- Cinco perigos guiam o desenho: raridade, futuro que vaza, contas diferentes, corte no chute e mundo que muda.
- No mês de teste, o prejuízo inventado cai de R$ 294 mil para R$ 105 mil, com menos da metade das fraudes pegas.

## detector-de-fraude-dados
- Dados fáceis demais fazem qualquer modelo parecer bom.
- Viagens e dias de compras criam gente honesta com cara de golpe.
- Um golpe discreto imita o dono, e um golpe novo só aparece no último mês.
- A semente fixa faz todo mundo obter os mesmos dados.

## detector-de-fraude-atributos
- O valor sozinho diz pouco. O que importa é o valor perto do costume daquele cartão.
- O mesmo código calcula os atributos no treino e no serviço, e por isso eles não divergem.
- Primeiro se olha, depois se guarda. Trocar a ordem deixa a compra se comparar com ela mesma.
- A memória de cada cartão é pequena e não cresce com o número de compras.

## detector-de-fraude-treino
- A divisão é por data: treina no passado, escolhe no meio e confere no fim.
- Sete dias ficam de fora entre um pedaço e outro, porque a resposta da fraude demora a chegar.
- A divisão sorteada dá nota 0,65 a 0,69. A divisão por data dá 0,53, que é a verdadeira.
- O modelo simples vem primeiro, para saber quanto o outro acrescenta.

## detector-de-fraude-limiar
- O modelo dá uma nota. Quem decide é uma regra, e ela precisa saber quanto custa errar.
- Deixar passar custa o valor da compra. Segurar uma compra honesta custa R$ 12, no nosso exemplo.
- O corte escolhido na validação foi 0,048, dez vezes menor que o 0,5 de costume.
- A decisão que olha o valor da compra empatou com o corte fixo neste teste.

## detector-de-fraude-servico
- A versão óbvia procura o histórico a cada compra e leva de 2 a 7 ms. A do projeto leva 0,03 ms.
- Um pedido repetido recebe a mesma resposta e não conta duas vezes.
- Se o modelo falhar, uma regra simples decide, e a resposta avisa que foi ela.
- Um modelo treinado com outros atributos nem chega a subir.

## detector-de-fraude-vigia
- O PSI compara a distribuição de hoje com a de quando o modelo aprendeu.
- Ele acusou na hora um sistema que passou a mandar o valor em centavos.
- Ele não viu o golpe novo, que caiu de 74% para 40% de acerto sem mexer nas entradas.
- Treinar de novo com os dados recentes recuperou só uma parte.

## detector-de-fraude-testes-e-entrega
- Os testes não conferem se o modelo é bom. Conferem se o sistema em volta dele não mente.
- Apagar o futuro não pode mudar o passado: esse teste acha vazamento.
- O modelo entra no ar calado, só anotando, antes de segurar a primeira compra.
- Toda decisão contra uma pessoa precisa de um caminho para ela reclamar.
