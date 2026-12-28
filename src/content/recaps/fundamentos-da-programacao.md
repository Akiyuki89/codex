## programacao-orientada-a-objetos
- Um objeto reúne dados e as operações permitidas sobre eles.
- As quatro ideias são encapsulamento, abstração, herança e polimorfismo.
- Não use herança só para reaproveitar código: hierarquias profundas tornam as mudanças arriscadas.

## programacao-funcional
- O programa é uma composição de funções. As puras dão sempre o mesmo resultado e não alteram nada fora delas.
- Os dados não são alterados: cria-se uma cópia com a mudança.
- Efeitos sempre existem. O objetivo é deixá-los isolados.

## listas-encadeadas
- Cada nó guarda um valor e a referência para o próximo. O último aponta para `null`.
- Inserir em um ponto conhecido é barato. Chegar a uma posição custa O(n).
- Ao inserir, ligue o novo nó ao resto antes de mudar a referência anterior, ou o resto se perde.

## arvores-binarias-de-busca
- Menores à esquerda e maiores à direita, em toda a subárvore, e não só entre pai e filho.
- Equilibrada, a busca custa O(log n). Com valores inseridos em ordem, vira uma fila e custa O(n).
- Árvores AVL e rubro-negras se reequilibram sozinhas.

## elevadores-do-predio
- O programa simula dez horas de um prédio de vinte andares, com duas mil viagens, em poucos milissegundos.
- Três regras de atendimento disputam o mesmo dia, com as mesmas pessoas.
- As regras do prédio não sabem quais estruturas de dados estão por baixo.
- A mesma semente repete o dia inteiro, acontecimento por acontecimento.

## elevadores-do-predio-agenda
- A simulação pergunta o tempo todo qual é o próximo acontecimento.
- O monte binário deixa o mais próximo sempre no topo, sem ordenar o resto.
- Com 20 mil itens, tirar um exige cerca de 14 degraus em vez de 20 mil olhadas.
- Empates saem na ordem em que foram marcados.

## elevadores-do-predio-filas-e-paradas
- Na lista ligada, cada um conhece só o vizinho da frente e o de trás.
- Quem desiste sai do meio da fila sem que ninguém procure por ele.
- A árvore de busca responde qual é a próxima parada acima ou abaixo.
- A árvore é escrita com recursão: a função se chama para resolver um pedaço menor.

## elevadores-do-predio-pessoas
- O sorteio parte de uma semente: mesma semente, mesmas pessoas.
- As pessoas são sorteadas antes, para que toda regra enfrente o mesmo dia.
- Cada cabine cuida dos próprios passageiros e das próprias reservas.
- Um comando desenha o prédio em qualquer minuto do dia.

## elevadores-do-predio-simulacao
- O relógio não anda de segundo em segundo: ele salta para o próximo acontecimento.
- Seis tipos de acontecimento contam o dia inteiro.
- Avisos velhos continuam na agenda e são ignorados na hora certa.
- Uma impressão digital resume tudo o que aconteceu, na ordem.

## elevadores-do-predio-estrategias
- Cada regra são três perguntas respondidas por funções que não mudam nada.
- Ir ao andar mais próximo deixa mais de um quarto das pessoas ir pela escada.
- Varrer o prédio foi a melhor regra no dia comum.
- Com o dobro de gente, juntar por destino passou à frente.

## elevadores-do-predio-falhas-e-testes
- As peças rápidas são conferidas contra versões lentas e óbvias.
- Uma cabine quebra com gente dentro, e todos chegam mesmo assim.
- Um teste achou uma cabine lotada que andava sem nunca entregar ninguém.
- Estragar o código de propósito mostra se os testes prestam atenção.

## elevadores-do-predio-desempenho
- Trocamos uma peça de cada vez para saber de quem é o ganho.
- A agenda sozinha deixou a torre dezoito vezes mais rápida.
- A árvore só fez diferença depois que a agenda ficou rápida, e a lista ligada não fez.
- As seis versões viveram exatamente o mesmo dia.
