> [!definicao]
>
> Entrevistas de TypeScript repetem um grupo de perguntas. Abaixo, cada uma com uma **resposta curta**, para dizer em voz alta, e o link de quem quiser se aprofundar.

> [!analogia] Mostrar a oficina
>
> Quem contrata não quer ouvir a lista das ferramentas. Quer ver você **pegar a certa** e dizer por que não pegou a outra. "Uso o martelo aqui. Com vidro, não usaria."

```animacao
definicao-exemplo-limite-ts
```

## Como responder

**Três passos**

```fluxo
O que é | Uma frase, com palavras suas
Um exemplo | De um problema que você já viu
Quando não usar | É aqui que aparece a experiência
```

## Fundamentos

**O TypeScript deixa o programa mais seguro ao rodar?** Não diretamente. Ele confere **antes**, e os tipos somem. O que chega de fora precisa ser validado. Mais em [o que o TypeScript não protege](/conceitos/o-que-o-typescript-nao-protege).

**Qual a diferença entre `any` e `unknown`?** Os dois aceitam tudo. O `any` deixa **usar** sem perguntar e desliga a conferência. O `unknown` obriga a perguntar antes. Mais em [unknown](/conceitos/unknown-no-typescript).

**`type` ou `interface`?** Para objetos, quase tanto faz. A `interface` se soma a outra de mesmo nome e é boa em contratos. O `type` faz uniões e contas com tipos. Mais em [type ou interface](/conceitos/type-ou-interface).

**O que é tipagem estrutural?** O que conta é o **formato**, e não o nome. Um objeto com os campos certos serve, mesmo sem declarar nada. Mais em [tipagem estrutural](/conceitos/tipagem-estrutural).

**Para que serve o `never`?** É o tipo do que não acontece. O uso prático é a [checagem de exaustividade](/conceitos/exaustividade-com-never).

## Do dia a dia

**O que é narrowing?** O conferente lê os seus `if` e descarta possibilidades. Dentro do bloco, o tipo é menor. Mais em [narrowing](/conceitos/narrowing).

**Como você modela uma tela que carrega dados?** Com uma união discriminada: um campo `estado`, e cada estado com os dados que tem. Assim "carregando com erro" não existe. Mais em [estados de tela](/conceitos/estados-de-tela-com-tipos).

**`as const`, `satisfies` e anotação: quando cada um?** A anotação confere e **alarga** para o tipo escrito. O `satisfies` confere e **guarda** o tipo exato. O `as const` guarda os valores e não confere nada. Veja:

```ts tres.ts
type Rotas = Record<string, string>

const a: Rotas = { inicio: '/' }
const b = { inicio: '/' } satisfies Rotas
const c = { inicio: '/' } as const

type A = keyof typeof a
//   ^?
type B = keyof typeof b
//   ^?
type C = typeof c
//   ^?
```

O resultado:

```text saída
type A = string
type B = "inicio"
type C = {
    readonly inicio: '/';
}
```

**Enum ou união de textos?** União, na maioria dos casos: some no JavaScript, lê-se no registro e funciona no Node sem conversão. Mais em [enum ou união](/conceitos/enum-ou-uniao-de-literais).

## Generics e tipos derivados

**Explique generics sem jargão.** É um espaço em branco no tipo, preenchido no uso, que **liga** a entrada à saída. Se não liga nada, não precisa. Mais em [o problema que os generics resolvem](/conceitos/o-problema-que-os-generics-resolvem).

**Escreva uma função que lê um campo com segurança.** É o pedido mais comum no quadro:

```ts quadro.ts
function ler<T, K extends keyof T>(objeto: T, campo: K): T[K] {
  return objeto[campo]
}

console.log(ler({ codigo: 'A1', peso: 4 }, 'peso') + 1)
```

O resultado:

```text saída
5
```

**Implemente o `Pick` e o `ReturnType`.**

```ts implemente.ts
type MeuPick<T, K extends keyof T> = { [C in K]: T[C] }
type MeuRetorno<F extends (...args: any[]) => unknown> =
  F extends (...args: any[]) => infer R ? R : never

type A = MeuPick<{ codigo: string; peso: number }, 'peso'>
//   ^?
type B = MeuRetorno<(peso: number) => boolean>
//   ^?
```

O resultado:

```text saída
type A = {
    peso: number;
}
type B = boolean
```

Explique enquanto escreve: "percorro as chaves pedidas" e "abro um furo no lugar do retorno".

**Por que `Exclude<Zona, 'sul'>` funciona em cada membro?** Porque um tipo condicional se **distribui** sobre uniões. Mais em [distribuição](/conceitos/distribuicao-sobre-unioes).

## Projeto e ferramentas

**Como você migraria um projeto grande?** Aos poucos, com `allowJs`, das folhas para o topo, e o `strict` por etapas. Mais em [migrar aos poucos](/conceitos/migrar-para-typescript-aos-poucos).

**O que o `strict` liga?** Um pacote. Os dois que mais pesam são `noImplicitAny` e `strictNullChecks`.

**O que mudou no TypeScript 7?** O compilador foi reescrito em Go e ficou várias vezes mais rápido. As opções que o 6 já dava como antigas saíram de vez. O `strict` ligado e o `types` vazio, de fábrica, chegaram um pouco antes, no 6. Ferramentas que dependiam da parte interna ainda usam a versão 6.

**O Node roda TypeScript?** Roda, **apagando** os tipos. Não confere nada e recusa `enum` e outras escritas que geram código. Mais em [TypeScript no Node](/conceitos/typescript-no-node).

## Perguntas para você fazer

- "O `strict` está ligado? Há quanto tempo?"
- "Como vocês conferem o que vem de fora?"
- "O que acontece quando alguém usa `any` em uma revisão?"

As respostas dizem muito sobre o dia a dia do lugar.

| Resposta fraca | Resposta forte |
| --- | --- |
| "Sempre uso `interface`" | "Uso para objetos. Para união, `type`" |
| "`any` é errado" | "Aceito em migração, com prazo para sair" |
| "Sei todos os utility types" | "Uso uns seis. O resto eu consulto" |

> [!atencao] Não decore frases daqui
>
> Quem entrevista percebe. Escolha três perguntas e conte um caso **seu** para cada uma. Se ainda não tem caso, faça um projeto pequeno: ele vira a resposta.
