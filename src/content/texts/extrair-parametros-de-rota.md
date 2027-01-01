> [!definicao]
>
> Combinando **crase**, **`infer`** e **recursão**, um tipo consegue **ler** um texto. De `'/zonas/:zona/caixas/:codigo'`, ele tira os nomes `zona` e `codigo`, e a sua função passa a exigir os dois.

> [!analogia] Ler o endereço por partes
>
> A Lia lê um endereço com lacunas: "Rua das Flores, número **:numero**, apartamento **:apto**". Ela vai da esquerda para a direita. Achou dois pontos? Anota o nome. Chegou ao fim, entrega a lista: "preciso que me digam o **numero** e o **apto**".

```animacao
endereco-com-lacunas-ts
```

## Uma lacuna

```ts uma.ts
type Lacuna<R> = R extends `${string}:${infer Nome}` ? Nome : never

type A = Lacuna<'/caixas/:codigo'>
//   ^?
type B = Lacuna<'/caixas'>
//   ^?
type C = Lacuna<'/caixas/:codigo/notas'>
//   ^?
```

O resultado:

```text saída
type A = "codigo"
type B = never
type C = "codigo/notas"
```

O terceiro pegou **demais**: levou tudo depois dos dois pontos. É preciso parar na próxima barra.

## Parar na barra e continuar

```ts todas.ts
type Lacunas<R extends string> =
  R extends `${string}:${infer Nome}/${infer Resto}`
    ? Nome | Lacunas<`/${Resto}`>
    : R extends `${string}:${infer Nome}`
      ? Nome
      : never

type A = Lacunas<'/caixas/:codigo/notas'>
//   ^?
type B = Lacunas<'/zonas/:zona/caixas/:codigo'>
//   ^?
type C = Lacunas<'/inicio'>
//   ^?
```

O resultado:

```text saída
type A = "codigo"
type B = "codigo" | "zona"
type C = never
```

**Lendo /zonas/:zona/caixas/:codigo**

```fluxo
Achou dois pontos e uma barra depois | Anota zona
Sobrou /caixas/:codigo | Lê de novo
Achou dois pontos, sem barra depois | Anota codigo
Acabou | zona ou codigo
```

## Cobrar os valores

```ts montar.ts
type Lacunas<R extends string> =
  R extends `${string}:${infer Nome}/${infer Resto}`
    ? Nome | Lacunas<`/${Resto}`>
    : R extends `${string}:${infer Nome}`
      ? Nome
      : never

function montar<R extends string>(rota: R, valores: Record<Lacunas<R>, string>) {
  return Object.entries<string>(valores).reduce(
    (texto, [nome, valor]) => texto.replace(`:${nome}`, encodeURIComponent(valor)),
    rota as string,
  )
}

console.log(montar('/zonas/:zona/caixas/:codigo', { zona: 'sul', codigo: 'A 1' }))
montar('/zonas/:zona/caixas/:codigo', { zona: 'sul' })
```

O resultado:

```text saída
montar.ts:16:39 - error TS2741: Property 'codigo' is missing in type '{ zona: string; }' but required in type 'Record<"codigo" | "zona", string>'.

16 montar('/zonas/:zona/caixas/:codigo', { zona: 'sul' })
                                         ~~~~~~~~~~~~~~~
```

Faltou o `codigo`, e a mensagem diz o nome. Ninguém declarou essa lista: ela foi **lida do texto**. Sem a última linha, o programa mostra:

```text saída
/zonas/sul/caixas/A%201
```

## Receber os valores prontos

O mesmo tipo serve do outro lado, no servidor:

```ts servidor.ts
type Lacunas<R extends string> =
  R extends `${string}:${infer Nome}/${infer Resto}`
    ? Nome | Lacunas<`/${Resto}`>
    : R extends `${string}:${infer Nome}`
      ? Nome
      : never

function rota<R extends string>(caminho: R, tratar: (p: Record<Lacunas<R>, string>) => string) {
  return (valores: Record<Lacunas<R>, string>) => `${caminho} -> ${tratar(valores)}`
}

const ver = rota('/caixas/:codigo', (p) => `mostrando ${p.codigo}`)
console.log(ver({ codigo: 'A1' }))
```

O resultado:

```text saída
/caixas/:codigo -> mostrando A1
```

Os tipos do Express usam essa técnica: em `app.get('/caixas/:codigo', ...)`, `req.params.codigo` já aparece.

## Só funciona com o texto exato

```ts solto.ts
type Lacuna<R> = R extends `${string}:${infer Nome}` ? Nome : 'desconhecido'

const rota: string = '/caixas/:codigo'
type A = Lacuna<typeof rota>
//   ^?
```

O resultado:

```text saída
type A = "desconhecido"
```

Se o caminho foi guardado como `string`, não há texto para ler. Escreva-o direto na chamada ou guarde em um `const` sem anotação.

> [!atencao] Leitores de texto em tipos são frágeis
>
> Um parâmetro opcional, como `:codigo?`, ou um asterisco pedem novos casos. Para rotas de verdade, use os tipos da biblioteca. Aprender como funciona ajuda a entender os erros dela.
