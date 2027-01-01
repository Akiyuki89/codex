> [!definicao]
>
> Um tipo mapeado comum muda só os campos do **primeiro nível**. Um tipo mapeado **profundo** chama **a si mesmo** para cada campo que for outro objeto, e a mudança desce até o fundo.

> [!analogia] Caixas dentro de caixas
>
> O Téo cola "não mexer" na caixa grande. Dentro há outra, e dentro dela, mais uma. O adesivo de fora **não protege** as de dentro. Para proteger tudo, a regra precisa ser: "cole o adesivo e, **se houver caixa dentro, repita**".

```animacao
adesivo-ate-o-fundo-ts
```

## O primeiro andar não chega

```ts raso.ts
interface Galpao {
  nome: string
  doca: { numero: number; aberta: boolean }
}

const galpao: Readonly<Galpao> = { nome: 'Norte', doca: { numero: 1, aberta: true } }

galpao.doca.aberta = false
console.log(galpao.doca)
```

O resultado:

```text saída
{ numero: 1, aberta: false }
```

`Readonly` travou `nome` e `doca`. O que está **dentro** de `doca` continuou solto.

## Descer sozinho

```ts fundo.ts
type TravadoFundo<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends object
    ? { readonly [K in keyof T]: TravadoFundo<T[K]> }
    : T

interface Galpao {
  nome: string
  doca: { numero: number; aberta: boolean }
  caixas: { codigo: string }[]
}

declare const galpao: TravadoFundo<Galpao>

galpao.doca.aberta = false
galpao.caixas.push({ codigo: 'X' })
```

O resultado:

```text saída
fundo.ts:15:13 - error TS2540: Cannot assign to 'aberta' because it is a read-only property.

15 galpao.doca.aberta = false
               ~~~~~~

fundo.ts:16:15 - error TS2339: Property 'push' does not exist on type 'readonly { readonly codigo: string; }[]'.

16 galpao.caixas.push({ codigo: 'X' })
                 ~~~~
```

Leia em três perguntas:

```ramos
O que é T?
Uma função -> Deixe como está
Um objeto ou uma lista -> Trave os campos e desça em cada um
Texto, número ou outro valor comum -> Deixe como está
```

A lista também foi travada, e virou uma lista sem `push`.

## Opcional até o fundo

Muito usado em configuração, em que se informa só o que muda:

```ts parcial.ts
type ParcialFundo<T> = T extends readonly unknown[]
  ? T
  : T extends object
    ? { [K in keyof T]?: ParcialFundo<T[K]> }
    : T

interface Config {
  rede: { porta: number; seguro: boolean }
  zonas: string[]
}

const padrao: Config = { rede: { porta: 80, seguro: true }, zonas: ['norte'] }

function configurar(mudancas: ParcialFundo<Config>): Config {
  return {
    rede: { ...padrao.rede, ...mudancas.rede },
    zonas: mudancas.zonas ?? padrao.zonas,
  }
}

console.log(configurar({ rede: { porta: 3000 } }))
```

O resultado:

```text saída
{ rede: { porta: 3000, seguro: true }, zonas: [ 'norte' ] }
```

Aqui a lista ficou **inteira**, de propósito: uma lista com itens opcionais não faz sentido.

## Cuidado com o que não é "só dados"

`Date`, `Map` e classes também são objetos. Uma versão descuidada abriria um `Date` e transformaria cada método dele em opcional. Acrescente-os à lista do que não se abre: `T extends Date | Map<any, any> ? T : ...`.

## Preciso mesmo?

| Situação | Melhor caminho |
| --- | --- |
| Estado que ninguém deve mudar | `readonly` nos tipos certos, na origem |
| Configuração com partes opcionais | Um tipo próprio para as mudanças |
| Testes que montam objetos enormes | Uma função que cria o objeto com valores padrão |
| Dados constantes escritos no código | `as const` |

Bibliotecas como a `type-fest` já trazem versões testadas, com os casos especiais tratados.

> [!atencao] Um opcional profundo esconde erros
>
> Com tudo opcional, um objeto **vazio** passa. Não use `ParcialFundo` para calar reclamações de objetos incompletos.
