> [!definicao]
>
> Arquivos **`.tsx`** misturam TypeScript com **JSX**, a escrita de telas que parece HTML. Nos dois, o sinal `<` tem uso: abre uma tag ou abre um tipo. Em uma arrow function genérica, o TypeScript **não sabe qual é**.

> [!analogia] A placa com dois sentidos
>
> No galpão comum, uma seta pintada no chão quer dizer "**siga por aqui**". Na ala nova, seta quer dizer "**vitrine**". Quem entra na ala nova e pinta a seta antiga cria confusão. A solução é um detalhe a mais na pintura, uma bolinha ao lado, que só existe na seta de caminho.

```animacao
seta-com-dois-sentidos-ts
```

## O mesmo código, dois arquivos

Em um arquivo `.ts`, isto funciona:

```ts lista.ts
const primeiro = <T>(lista: T[]): T | undefined => lista[0]

console.log(primeiro(['livros', 'vidro']))
```

O resultado:

```text saída
livros
```

Copiado para um `.tsx`:

```tsx lista.tsx
const primeiro = <T>(lista: T[]): T | undefined => lista[0]
```

O resultado:

```text saída
lista.tsx(1,19): error TS17008: JSX element 'T' has no corresponding closing tag.
lista.tsx(1,50): error TS1382: Unexpected token. Did you mean `{'>'}` or `&gt;`?
lista.tsx(2,1): error TS1005: '</' expected.
```

Ele entendeu `<T>` como uma **tag** chamada T, que nunca foi fechada. Os outros erros são consequência.

## Três consertos

```tsx consertos.tsx
// 1. Uma vírgula depois do T
const primeiro = <T,>(lista: T[]): T | undefined => lista[0]

// 2. Um limite, mesmo que seja "qualquer coisa"
const segundo = <T extends unknown>(lista: T[]): T | undefined => lista[1]

// 3. A palavra function
function terceiro<T>(lista: T[]): T | undefined {
  return lista[2]
}

console.log(primeiro([1, 2, 3]), segundo([1, 2, 3]), terceiro([1, 2, 3]))
```

O resultado:

```text saída
1 2 3
```

O terceiro é o mais legível. Quase todo componente genérico em React é escrito assim.

## O que muda em .tsx

| Escrita | `.ts` | `.tsx` |
| --- | --- | --- |
| `<T>(x: T) => x` | Funciona | Erro |
| `<T,>(x: T) => x` | Funciona | Funciona |
| `function f<T>(x: T)` | Funciona | Funciona |
| `<Caixa>valor` (afirmação antiga) | Funciona | Erro |
| `valor as Caixa` | Funciona | Funciona |
| `<div>oi</div>` | Erro | Funciona |

## Setas em componentes

Duas coisas costumam confundir quem começa com React e TypeScript:

```tsx
// Objeto devolvido por uma seta: parênteses em volta das chaves
const estilo = () => ({ color: 'red' })

// Ouvinte de evento: o contexto já dá o tipo
<button onClick={(evento) => console.log(evento.currentTarget)}>Enviar</button>
```

No primeiro caso, sem os parênteses, as chaves seriam lidas como o **corpo** da função. No segundo, não é preciso anotar `evento`, desde que a função esteja escrita ali dentro. Esse trecho depende do React e não foi executado aqui.

> [!nao] Seta ou function?
>
> Para componentes e funções genéricas, `function` evita a confusão com `<`. Para callbacks curtos, a seta é mais direta. Misturar os dois no mesmo projeto é normal.

> [!atencao] O formatador pode tirar a vírgula
>
> Alguns formatadores antigos removiam a vírgula de `<T,>` por achá-la inútil. Se o erro voltar sozinho depois de salvar, atualize a ferramenta ou use a forma com `function`.
