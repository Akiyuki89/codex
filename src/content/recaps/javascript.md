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

## planilha-em-javascript
- O projeto é uma planilha com fórmulas, desfazer, gravação no navegador e abas que conversam.
- Cinco perigos guiam o desenho: volume, recálculo, ciclo, tela travada e duas abas abertas.
- Nenhuma biblioteca vai para o navegador, só módulos que você escreve.
- Na medição final, mudar uma célula entre um milhão levou perto de 40 ms até aparecer na tela.

## planilha-em-javascript-arquitetura
- O domínio recebe pares de célula e texto e devolve valores, sem tocar no navegador.
- Os números moram numa fila contínua de memória, com uma posição para cada célula.
- As portas são descritas em comentários JSDoc, porque JavaScript puro não tem interfaces.
- Dois arquivos encaixam as peças: um do lado da tela e outro do lado do worker.

## planilha-em-javascript-formulas
- O texto vira pedaços, e os pedaços viram uma função montada com closures.
- Cada sinal tem uma força, e a comparação das forças resolve a ordem das contas.
- A leitura acontece uma vez; depois disso, refazer a conta é só chamar a função.
- Erros como divisão por zero são valores que passam adiante, sem try e catch no meio da conta.

## planilha-em-javascript-dependencias
- O grafo guarda, para cada célula, quais fórmulas a leem.
- Uma faixa grande é um nó só, e cada fórmula que a usa se liga a ele.
- A ordem certa sai de uma contagem: só é refeito quem já não espera por ninguém.
- Quem nunca chega a zero espera por si mesmo, e isso é um ciclo.

## planilha-em-javascript-tela
- Só existem na página as linhas que cabem na tela, mais uma.
- A linha que sai por cima é reaproveitada embaixo, sem criar nem apagar elementos.
- O desenho acontece no máximo uma vez por quadro, mesmo com muitos eventos de rolagem.
- O leitor de tela recebe o tamanho verdadeiro da planilha pelos atributos aria.

## planilha-em-javascript-worker
- O worker guarda a planilha inteira, e a página só conhece o pedaço que mostra.
- Cada pedido leva um número, e a resposta volta com o mesmo número.
- Se o worker quebra, a página abre outro, que relê o que estava guardado.
- Uma resposta atrasada é ignorada quando a pessoa já foi para outra célula.

## planilha-em-javascript-desfazer-e-abas
- Cada mudança leva um número de vez e o nome da aba que a fez.
- A mais nova vence em todo lugar, então as cópias terminam iguais em qualquer ordem.
- Desfazer só volta a célula que ainda está como você a deixou.
- O IndexedDB guarda uma ficha por célula, e a comparação acontece dentro da transação.

## planilha-em-javascript-desempenho-e-entrega
- O cronômetro vai do Enter até a célula nova ser pintada, e não só até a conta terminar.
- Com cem mil células, mudar uma caiu de cerca de 1,2 segundo para 36 milissegundos.
- Dez vezes mais células quase não mudam o tempo, porque o trabalho depende do que foi afetado.
- Um dos testes derruba o motor de propósito e confere que nada guardado se perdeu.
