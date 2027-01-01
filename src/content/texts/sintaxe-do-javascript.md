> [!definicao]
>
> **Sintaxe** é a gramática da linguagem. Como em português, há regras para a frase fazer sentido. A "frase" do JavaScript se chama **instrução**, e um conjunto delas entre chaves se chama **bloco**.

> [!analogia] O bilhete na geladeira
>
> A Bia deixa um bilhete para o ajudante: "Ligue a máquina. Lave as colheres." Cada frase é uma **instrução**, e o ponto final separa uma da outra. Embaixo há um quadrado desenhado: "**Se chover** [ recolha as cadeiras; feche o toldo ]". O quadrado é o **bloco**: tudo ali dentro só vale se chover.

```animacao
bilhete-na-geladeira-js
```

## Instruções e blocos

```js turno.js
let chovendo = true

console.log('Liga a máquina')

if (chovendo) {
  console.log('Recolhe as cadeiras')
  console.log('Fecha o toldo')
}

console.log('Abre a porta')
```

O resultado:

```text saída
Liga a máquina
Recolhe as cadeiras
Fecha o toldo
Abre a porta
```

Troque `true` por `false` e as duas linhas de dentro das chaves somem. As outras continuam.

## Expressão: o trecho que vira valor

| Trecho | Vira |
| --- | --- |
| `2 + 3` | `5` |
| `'casqui' + 'nha'` | `'casquinha'` |
| `chovendo` | `true` |
| `5 > 10` | `false` |

Uma pergunta ajuda a separar: **dá para pôr dentro de um `console.log(...)`?** Se dá, é expressão.

```js expressao.js
console.log(2 + 3)
console.log(5 > 10)
console.log('casqui' + 'nha')
```

O resultado:

```text saída
5
false
casquinha
```

Já `if (...) { ... }` é uma ordem, não um valor. Não cabe ali dentro.

## Os sinais que você vai ver o tempo todo

| Sinal | Nome | Serve para |
| --- | --- | --- |
| `( )` | Parênteses | Chamar funções e agrupar contas |
| `{ }` | Chaves | Blocos e objetos |
| `[ ]` | Colchetes | Listas e acesso por posição |
| `' '`, `" "`, `` ` ` `` | Aspas e crase | Textos |
| `;` | Ponto e vírgula | Fim de instrução |
| `=` | Igual | Guardar um valor, e não comparar |

Tudo que abre precisa fechar. Quando falta um, o motor avisa antes de rodar qualquer linha:

```js aberto.js
console.log('Esta linha nem chega a rodar')
if (true) {
  console.log('Faltou fechar')
```

O resultado:

```text saída
aberto.js:4
SyntaxError: Unexpected end of input
```

"Unexpected end of input" quer dizer: **o arquivo acabou e eu ainda esperava alguma coisa**.

## Maiúsculas contam

`total`, `Total` e `TOTAL` são **três nomes diferentes**. `Console.log` não existe; `console.log`, sim.

## Recuo: organização para os olhos

Estes dois trechos fazem o mesmo. Qual você prefere consertar às onze da noite?

```js
if(aberto){atender();limpar()}
```

```js
if (aberto) {
  atender()
  limpar()
}
```

> [!nao] Ninguém alinha na mão
>
> Um programa chamado formatador, como o Prettier, arruma recuos e aspas toda vez que você salva. Veja [linters e formatadores](/conceitos/linters-e-formatters).

> [!atencao] Chaves opcionais, problema certo
>
> Com uma linha só, o `if` aceita ficar sem chaves. Um dia alguém acrescenta a segunda linha, e ela roda **sempre**, chova ou não. Escreva as chaves mesmo para uma linha.
