> [!definicao]
>
> **Erro de tipo** é uma reclamação do compilador: ele leu o código e achou algo que não combina. Nada rodou ainda. **Erro de execução** acontece com o programa em movimento: uma linha foi executada e falhou.

> [!analogia] Recusado na porta, quebrado na estrada
>
> O conferente recusa uma caixa porque a etiqueta está errada: é o **erro de tipo**. Outra caixa passa, com a etiqueta perfeita, e **quebra na estrada** porque o caminhão caiu em um buraco: é o **erro de execução**. Etiqueta nenhuma evita buraco.

```animacao
recusada-ou-quebrada-ts
```

## Lado a lado

| | Erro de tipo | Erro de execução |
| --- | --- | --- |
| Quem aponta | O `tsc` e o editor | O Node.js ou o navegador |
| Quando | Antes de rodar | Na hora em que a linha roda |
| Cara da mensagem | `error TS2322: ...` | `TypeError: ...` |
| Quem vê | Quem programa | Talvez o cliente |
| Cobre | O código inteiro | Só o caminho que foi executado |

## Um sem o outro

**Tem erro de tipo, mas roda.** O conferente reclama e o resultado sai certo por sorte:

```ts sorte.ts
let peso = 2
peso = '2'

console.log('Peso:', peso)
```

O resultado:

```text saída
sorte.ts(2,1): error TS2322: Type 'string' is not assignable to type 'number'.
```

```text saída
Peso: 2
```

**Passa na conferência, mas quebra.** As etiquetas estão certas. O conteúdo do texto é que não é um JSON válido:

```ts azar.ts
const texto = '{ peso: 2 }'
const caixa = JSON.parse(texto)

console.log(caixa)
```

O resultado:

```text saída
conferente: nenhum erro
```

```text saída
SyntaxError: Expected property name or '}' in JSON at position 2 (line 1 column 3)
```

Em JSON, os nomes precisam de aspas duplas: `{ "peso": 2 }`. O conferente não lê o que há **dentro** de um texto.

## Com erro, o arquivo é gerado?

Sim. Isso surpreende muita gente. O `tsc` reclama e, mesmo assim, escreve o JavaScript:

```bash
npx tsc sorte.ts
ls sorte.*
```

```text saída
sorte.ts(2,1): error TS2322: Type 'string' is not assignable to type 'number'.
sorte.js
sorte.ts
```

A ideia é não travar quem está migrando um projeto antigo. Para exigir a casa limpa, use `noEmitOnError`:

```bash
npx tsc --noEmitOnError sorte.ts
```

```text saída
sorte.ts(2,1): error TS2322: Type 'string' is not assignable to type 'number'.
sorte.ts
```

Agora só existe o `sorte.ts`. Nenhum JavaScript saiu.

## Onde cada um é tratado

```ramos
Que tipo de erro apareceu?
Tem um código TS e um número -> Corrija o código ou o tipo
É TypeError ou ReferenceError no console -> Ache a linha e veja o valor real
Só acontece às vezes -> O dado veio de fora: confira a entrada
```

> [!atencao] Não publique com a lista cheia
>
> Como o JavaScript sai mesmo com erros, é possível publicar sem perceber. Em um projeto de equipe, rode `npx tsc --noEmit` antes de publicar e pare se ele falhar.
