> [!definicao]
>
> O TypeScript confere o **código que você escreveu**, comparando etiquetas. Ele não vê os dados que só vão chegar depois, não sabe se a regra do negócio está certa e obedece quando você pede para ele não olhar.

> [!analogia] O conferente tem hora e lugar
>
> O conferente trabalha **na porta do galpão, antes da viagem**. Ele não vai junto no caminhão. Não prova a comida para saber se está salgada. E, se o Téo carimbar "**pode passar, eu garanto**", ele deixa passar sem abrir.

```animacao
carimbo-pode-passar-ts
```

## Buraco 1: dados de fora

O arquivo, a internet e o formulário só existem quando o programa roda. Aqui a resposta veio com o peso em texto:

```ts resposta.ts
type Pedido = { cliente: string; peso: number }

const chegou = '{"cliente":"Lia","peso":"4"}'
const pedido: Pedido = JSON.parse(chegou)

console.log(pedido.peso + 1)
```

O resultado:

```text saída
41
```

O conferente aprovou, e a conta saiu `41`. `JSON.parse` devolve `any`, e o `any` passa por qualquer porta. A solução é **conferir o valor com o programa rodando**:

```ts conferida.ts
const chegou = '{"cliente":"Lia","peso":"4"}'
const dados: unknown = JSON.parse(chegou)

if (typeof dados === 'object' && dados !== null && 'peso' in dados && typeof dados.peso === 'number') {
  console.log(dados.peso + 1)
} else {
  console.log('Pedido recusado: o peso precisa ser um número')
}
```

O resultado:

```text saída
Pedido recusado: o peso precisa ser um número
```

## Buraco 2: a regra errada

```ts regra.ts
function calcularDesconto(preco: number, porcento: number): number {
  return preco + (preco * porcento) / 100
}

console.log(calcularDesconto(100, 10))
```

O resultado:

```text saída
110
```

O desconto **aumentou** o preço. Número entrou, número saiu: para as etiquetas, está tudo certo. Quem pega isso é um **teste**.

## Buraco 3: o carimbo "eu garanto"

| Escrita | O que você está dizendo |
| --- | --- |
| `any` | "Não olhe este valor" |
| `valor as Pedido` | "Trate como pedido, eu garanto" |
| `valor!` | "Não está vazio, eu garanto" |
| `// @ts-ignore` | "Não reclame da próxima linha" |

Se a garantia for falsa, o erro volta com o programa rodando:

```ts garantia.ts
const caixas = ['livros', 'roupas']
const vidro = caixas.find((caixa) => caixa === 'vidro')!

console.log(vidro.toUpperCase())
```

O resultado:

```text saída
conferente: nenhum erro
```

```text saída
TypeError: Cannot read properties of undefined (reading 'toUpperCase')
```

## Buraco 4: fora da prateleira

Uma lista com duas caixas não tem a de número 9. Pelo padrão, o conferente não avisa:

```ts prateleira.ts
const caixas = ['livros', 'roupas']
const nona = caixas[9]
//    ^?

console.log(nona)
```

O editor diz que `nona` é um texto. O programa mostra a verdade:

```text saída
const nona: string
undefined
```

A opção `noUncheckedIndexedAccess` tapa este buraco, e o `tsc --init` já a deixa ligada.

## Quem cuida do quê

| Risco | Quem protege |
| --- | --- |
| Peças que não encaixam | TypeScript |
| Dados de fora | Validação, à mão ou com uma biblioteca como o Zod |
| Regra errada | Testes |
| Rede fora do ar, disco cheio | Tratamento de erros |

> [!atencao] Segurança não é tipo
>
> Um campo `senha: string` não protege senha nenhuma. Permissões, limites de tamanho e limpeza do que o usuário digita precisam de código que **roda**, no servidor.
