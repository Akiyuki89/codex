> [!definicao]
>
> Uma **união** junta tipos com `|`, que se lê "ou". `string | number` aceita um texto **ou** um número. Quem recebe não sabe qual dos dois veio, e por isso precisa conferir antes de usar.

> [!analogia] Caixa ou envelope
>
> Na doca chega "caixa **ou** envelope". O que o Téo pode fazer sem olhar? Só o que serve para os dois: pesar, carimbar, anotar o destino. **Empilhar** só dá com caixa. **Dobrar**, só com envelope. Antes de empilhar, ele olha o que é.

```animacao
caixa-ou-envelope-ts
```

## Aceitar os dois

```ts codigo.ts
function mostrarCodigo(codigo: string | number) {
  return `Código: ${codigo}`
}

console.log(mostrarCodigo('A12'))
console.log(mostrarCodigo(77))
```

O resultado:

```text saída
Código: A12
Código: 77
```

Colocar em um texto funciona com os dois. Já isto, não:

```ts maiuscula.ts
function mostrarCodigo(codigo: string | number) {
  return codigo.toUpperCase()
}
```

O resultado:

```text saída
maiuscula.ts:2:17 - error TS2339: Property 'toUpperCase' does not exist on type 'string | number'.
  Property 'toUpperCase' does not exist on type 'number'.

2   return codigo.toUpperCase()
                  ~~~~~~~~~~~
```

Número não tem `toUpperCase`. Se **um** dos dois não tem, o conferente não deixa.

## Conferir libera

```ts confere.ts
function mostrarCodigo(codigo: string | number) {
  if (typeof codigo === 'string') {
    return codigo.toUpperCase()
  }

  return codigo.toFixed(0).padStart(4, '0')
}

console.log(mostrarCodigo('a12'))
console.log(mostrarCodigo(77))
```

O resultado:

```text saída
A12
0077
```

Dentro do `if`, `codigo` é texto. Depois dele, só pode ser número. O TypeScript acompanha o raciocínio. Isso se chama **estreitamento** e tem um módulo só dele.

## Com objetos

Sem conferir, só os campos comuns existem:

```ts volumes.ts
type Caixa = { destino: string; altura: number }
type Envelope = { destino: string; folhas: number }

function anotar(volume: Caixa | Envelope) {
  console.log(volume.destino)
  console.log(volume.altura)
}
```

O resultado:

```text saída
volumes.ts:6:22 - error TS2339: Property 'altura' does not exist on type 'Caixa | Envelope'.
  Property 'altura' does not exist on type 'Envelope'.

6   console.log(volume.altura)
                       ~~~~~~
```

`destino` passou, porque os dois têm. `altura`, só a caixa.

Parece contraditório: juntar tipos com "ou" **diminui** o que você pode fazer. Mas é isso mesmo. Mais possibilidades, menos certezas.

## Parênteses mudam tudo

| Escrita | Quer dizer |
| --- | --- |
| `(string \| number)[]` | Uma lista com textos e números misturados |
| `string[] \| number[]` | Ou uma lista só de textos, ou uma só de números |
| `string \| number[]` | Um texto sozinho, ou uma lista de números |

## Onde a união aparece

- Opções fechadas: `'norte' | 'sul'`.
- Valor que pode faltar: `string | undefined`.
- Função que aceita um ou vários: `string | string[]`.
- Resultado que pode ser sucesso ou falha.

> [!atencao] Não some tudo por precaução
>
> `string | number | boolean | null` empurra para quem usa o trabalho de conferir quatro casos. Aceite só o que de fato chega. Se veio de fora e você não sabe o que é, o tipo certo é `unknown`.
