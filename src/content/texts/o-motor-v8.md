> [!definicao]
>
> O **V8** é o motor do Chrome e do Node.js. Ele lê o texto, monta uma **árvore**, gera **bytecode** e começa a executar. As funções que rodam muito são **compiladas na hora** (*JIT*) para código de máquina.

> [!analogia] O intérprete e o decorador
>
> Um **intérprete** traduz o discurso frase por frase: começa já, e é mais lento. Um trecho que se repete todo dia, alguém **decora** e recita de cor: muito mais rápido. Mas, se um dia mudarem a frase, quem decorou trava e precisa **voltar a traduzir**.

```animacao
interprete-e-decorador-js
```

## O caminho

**Do texto ao processador**

```fluxo
Texto | O seu arquivo .js
Árvore | O parser entende a estrutura
Bytecode | O Ignition executa, e anota os tipos que aparecem
Código de máquina | Sparkplug, Maglev e TurboFan, cada um mais caprichado
```

Funções que ninguém chama nem passam pela leitura completa. Por isso código não usado **ainda custa** download e leitura, e menos do que o que roda.

## Ver o bytecode

```js dobrar.js
function dobrar(n) {
  return n * 2
}
dobrar(4)
```

```text node --print-bytecode
Ldar a0
MulSmi [2], FBV[0]
Return
```

Três instruções: carregar o parâmetro, multiplicar por 2, devolver.

## A aposta e o erro

```js aposta.js
function somar(a, b) {
  return a + b
}

const estado = () => (%GetOptimizationStatus(somar) & 8 ? 'otimizada' : 'não otimizada');

%PrepareFunctionForOptimization(somar);
somar(1, 2);
somar(3, 4);
%OptimizeFunctionOnNextCall(somar);
somar(5, 6)
console.log('só números:', estado())

somar('u', 'va')
console.log('chegou um texto:', estado())
```

O resultado:

```text saída
só números: otimizada
chegou um texto: não otimizada
```

Depois de só ver números, o motor compilou uma versão **só para números**. O texto quebrou a aposta, e a versão foi jogada fora: é a **desotimização**. As funções com `%` existem só com essa opção, para estudo. (Aqui o ponto e vírgula é obrigatório: sem ele, `%` viraria o resto da divisão.)

## O que isso muda para você

| Ajuda | Atrapalha |
| --- | --- |
| Funções que recebem sempre o mesmo tipo | `somar(1, 2)` e depois `somar('a', {})` |
| Objetos criados sempre do mesmo jeito | Propriedades postas em ordem diferente |
| Listas só de números ou só de objetos | Listas misturadas e com buracos |

São diferenças de **nanossegundos**. Importam dentro de laços que rodam milhões de vezes. Um pedido à rede custa cem mil vezes mais.

> [!nao] JavaScript é interpretado ou compilado?
>
> Os dois. Começa interpretado, para abrir rápido, e compila enquanto roda. Firefox (SpiderMonkey) e Safari (JavaScriptCore) fazem algo parecido.

> [!atencao] O teste de dez linhas que mente
>
> Medir `a + b` um milhão de vezes mede, muitas vezes, **nada**: o motor percebe que o resultado não é usado e apaga a conta. Meça o seu programa de verdade.
