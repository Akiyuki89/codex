> [!definicao]
>
> **`strict`** é uma opção do `tsconfig.json` que liga várias conferências ao mesmo tempo. Com ela, o conferente não aceita caixa sem etiqueta nem caixa que talvez esteja vazia.

> [!analogia] O conferente distraído
>
> Com `strict` desligado, o conferente está **no celular**. Ele percebe se você mandar um sofá no lugar de um envelope, mas deixa passar caixa sem etiqueta e caixa vazia. Com `strict` ligado, ele guarda o celular e olha cada uma.

```animacao
conferente-no-celular-ts
```

## A diferença em um arquivo

```ts frete.ts
function calcularFrete(peso) {
  return peso * 3
}

const caixas = ['livros', 'vidro']
const pedida = caixas.find((caixa) => caixa === 'tijolos')

console.log(calcularFrete(2))
console.log(pedida.length)
```

Com o rigor **desligado**, nenhuma reclamação:

```bash
npx tsc --noEmit --strict false frete.ts
```

```text saída
(nenhum erro)
```

Só que o programa quebra ao rodar:

```text saída
6
TypeError: Cannot read properties of undefined (reading 'length')
```

Com o rigor **ligado**, que é o padrão, os dois problemas aparecem antes:

```bash
npx tsc --noEmit frete.ts
```

```text saída
frete.ts:1:24 - error TS7006: Parameter 'peso' implicitly has an 'any' type.

1 function calcularFrete(peso) {
                         ~~~~

frete.ts:9:13 - error TS18048: 'pedida' is possibly 'undefined'.

9 console.log(pedida.length)
              ~~~~~~
```

- **Linha 1:** `peso` ficou sem tipo, e então vale "qualquer coisa" (`any`). Isso é o `noImplicitAny`.
- **Linha 9:** `find` pode não achar nada. Isso é o `strictNullChecks`.

## Consertando

```ts frete-certo.ts
function calcularFrete(peso: number) {
  return peso * 3
}

const caixas = ['livros', 'vidro']
const pedida = caixas.find((caixa) => caixa === 'tijolos')

console.log(calcularFrete(2))
console.log(pedida?.length ?? 'não encontrada')
```

O resultado:

```text saída
6
não encontrada
```

O `?.` só continua se houver valor, e o `??` escolhe um texto reserva.

## O que a chave liga

| Regra | O que ela pega |
| --- | --- |
| `noImplicitAny` | Parâmetro sem tipo, que viraria "qualquer coisa" |
| `strictNullChecks` | Valor que pode ser `null` ou `undefined` |
| `strictFunctionTypes` | Função entregue onde cabe outra, com parâmetros que não combinam |
| `strictBindCallApply` | Argumentos errados em `call`, `bind` e `apply` |
| `strictPropertyInitialization` | Campo de classe que nunca recebeu valor |
| `strictBuiltinIteratorReturn` | Fim de um iterador tratado como "qualquer coisa" |
| `noImplicitThis` | `this` sem tipo conhecido |
| `useUnknownInCatchVariables` | Erro do `catch` usado sem conferir |

Não é preciso decorar. Cada uma tem a sua hora ao longo da trilha.

## Ligado por padrão, desde quando?

| Versão do TypeScript | Sem escrever nada |
| --- | --- |
| Até a 5.9 | Desligado |
| 6.0 em diante | Ligado |

Escreva `"strict": true` mesmo assim. Quem abrir o projeto sabe o que vale, seja qual for a versão.

Dá para desligar **uma** regra e manter o resto:

```json
"strict": true,
"strictPropertyInitialization": false
```

> [!nao] E o "use strict" do JavaScript?
>
> É outra coisa, apesar do nome. `"use strict"` é uma regra do JavaScript que vale com o programa rodando. O `strict` do TypeScript só existe na conferência.

> [!atencao] Não desligue para calar os erros
>
> Em um projeto novo, ligar custa nada. Em um projeto antigo, ligar pode mostrar centenas de erros, e cada um é um lugar que já podia falhar. Há um jeito de fazer isso por etapas, sem parar a equipe.
