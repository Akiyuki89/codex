> [!definicao]
>
> **Tagged template** é um texto entre crases com uma **função grudada na frente**. Em vez de montar a frase direto, o JavaScript entrega os pedaços para a função, e ela decide o resultado.

> [!analogia] O conferente do cartão
>
> O cartão da Bia tem espaços em branco. Agora há um conferente: antes de colar o que o cliente ditou, ele **olha cada recheio**. Nome em letra feia? Passa a limpo. Recado malcriado? Não cola. A parte impressa do cartão passa direto, porque foi a Bia quem escreveu.

```animacao
conferente-do-cartao-js
```

## Como os pedaços chegam

```js pedacos.js
function mostra(textos, ...valores) {
  console.log('textos: ', textos)
  console.log('valores:', valores)
}

const nome = 'Léo'
const bolas = 3
mostra`Oi, ${nome}! São ${bolas} bolas.`
```

O resultado:

```text saída
textos:  [ 'Oi, ', '! São ', ' bolas.' ]
valores: [ 'Léo', 3 ]
```

Repare: **não há parênteses** na chamada. Há sempre um texto a mais do que valores, porque a frase começa e termina com texto.

## Um uso de verdade: proteger a página

Um cliente pode digitar sinais de HTML no nome. Se isso for parar na página do jeito que veio, o navegador tenta **interpretar**. A etiqueta troca os sinais perigosos por versões inofensivas:

```js html.js
const trocas = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const limpa = (v) => String(v).replace(/[&<>"]/g, (c) => trocas[c])

function html(textos, ...valores) {
  return textos.reduce((saida, t, i) => saida + limpa(valores[i - 1]) + t)
}

const apelido = 'Léo <o rei do sorvete>'
console.log(html`<li>${apelido}</li>`)
```

O resultado:

```text saída
<li>Léo &lt;o rei do sorvete&gt;</li>
```

O `<li>` escrito por você passou. O que veio de fora foi limpo. É por isso que separar **textos** de **valores** tem tanto valor.

## Onde você vai encontrar

| Biblioteca | Parece com | O que faz |
| --- | --- | --- |
| lit | ``html`<p>${x}</p>` `` | Monta a página com segurança |
| styled-components | ``styled.button`color: ${cor}` `` | Cria componentes com estilo |
| postgres | ``sql`select * from t where id = ${id}` `` | Envia o valor separado da consulta |

## String.raw: barras como estão

```js raw.js
console.log(`C:\novo\texto`)
console.log(String.raw`C:\novo\texto`)
```

O resultado:

```text saída
C:
ovo	exto
C:\novo\texto
```

Na primeira linha, `\n` virou quebra de linha e `\t` virou tab. Com `String.raw`, a barra continua sendo barra.

> [!atencao] Parece SQL, e a diferença é enorme
>
> `` sql`... ${id}` `` de uma boa biblioteca manda o valor **à parte**, e o banco nunca o confunde com comando. Montar a mesma frase com crases comuns abre a porta para [injeção](/conceitos/sql-injection). Uma palavrinha antes da crase muda tudo.
