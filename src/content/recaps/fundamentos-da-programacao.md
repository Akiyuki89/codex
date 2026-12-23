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
