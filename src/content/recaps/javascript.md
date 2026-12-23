## variaveis-e-tipos
- `const` não recebe outro valor, e `let` recebe. Evite `var`, que tem regras antigas.
- `undefined` é ausência de valor. `null` é “vazio” de propósito.
- O JavaScript converte tipos sozinho: `"5" + 1` vira `"51"`. E `0.1 + 0.2` não dá exatamente `0.3`.

## condicionais
- `if`, `else` e `switch` escolhem qual trecho executar.
- Coloque a condição mais específica primeiro. A mais ampla, no começo, engole as outras.
- Retornos antecipados evitam muitos níveis de `if`.

## lacos-de-repeticao
- `while` repete enquanto a condição vale, `for` conta e `for...of` percorre os itens.
- O erro clássico é errar o limite por um. Se a condição nunca fica falsa, o laço não termina.
- Dois laços aninhados sobre a mesma lista fazem n² voltas.

## funcoes
- Uma função recebe dados, faz um trabalho e devolve um resultado com `return`.
- Mostrar não é devolver: `console.log` não entrega o valor a quem chamou.
- Prefira funções curtas, que não alteram dados de fora.

## escopo-e-closures
- `let` e `const` valem só dentro do bloco `{ }` em que nasceram.
- Closure é a função que continua acessando as variáveis do lugar em que foi criada. Ela guarda o acesso, não uma cópia.
- `var` em um laço com callbacks faz todos verem o último valor.

## arrays-e-objetos
- Array guarda valores em ordem, a partir da posição 0. Objeto guarda valores com nome.
- `b = a` não copia: as duas variáveis apontam para o mesmo objeto.
- `const` não impede alterar o conteúdo, e ler o que não existe devolve `undefined`.

## modulos-es
- Cada arquivo tem escopo próprio, publica com `export` e usa com `import`.
- No navegador e no Node.js, o caminho leva a extensão, como `./soma.js`.
- Cuidado com dependências circulares e com a mistura com CommonJS (`require`).

## event-loop
- O JavaScript executa um trecho por vez. O que demora avisa quando termina, por uma fila.
- `async` não torna um cálculo pesado leve: ele continua bloqueando tudo. Para isso existem os workers.
- `setTimeout(fn, 0)` roda o mais cedo possível, e não na hora.

## promises-e-async-await
- A promise representa um resultado que ainda vai chegar. O `await` pausa a função sem bloquear o programa.
- Operações independentes podem correr juntas, com `Promise.all`.
- Trate as rejeições e limite quantas operações disparam ao mesmo tempo.

## bubble-sort
- Compara vizinhos e troca os que estão fora de ordem. A cada volta, o maior valor vai para o fim.
- Se uma volta passa sem trocas (`swapped`), a lista está ordenada.
- Custa O(n²): serve para aprender, não para listas grandes.

## selection-sort
- Procura o menor valor da parte não ordenada e o leva para o fim da parte ordenada.
- Faz poucas trocas, mas sempre compara tudo: O(n²), mesmo com a lista pronta.

## insertion-sort
- Pega um valor por vez e o encaixa na parte já ordenada.
- Vai bem em listas pequenas ou quase ordenadas, e é estável.
- Em listas grandes e fora de ordem, custa O(n²).

## shell-sort
- É um Insertion Sort que começa comparando valores distantes e termina com os vizinhos.
- Os saltos maiores reduzem os deslocamentos. O desempenho depende dos incrementos escolhidos.
- Não é estável.

## merge-sort
- Divide a lista até sobrar um valor em cada parte e junta as partes já em ordem.
- Custa O(n log n) sempre e é estável, graças ao `<=` na junção.
- O preço é a memória extra das sublistas.

## quick-sort
- Escolhe um pivot, separa menores e maiores e repete em cada lado.
- Em média custa O(n log n). Com um pivot ruim, chega a O(n²).
- Usar o primeiro ou o último como pivot é o pior caso em uma lista já ordenada.
