> [!definicao]
>
> **`NoInfer<T>`** é um tipo pronto que diz ao conferente: "**não tire conclusões** deste lugar". O T é descoberto pelos **outros** argumentos, e este aqui só precisa obedecer.

> [!analogia] Quem define o cardápio
>
> A cozinha escreve o cardápio: arroz, feijão. O cliente pede "sushi". Se o garçom for bonzinho demais, **acrescenta sushi ao cardápio** para o pedido caber. Com a regra certa, só a **cozinha** escreve o cardápio, e o pedido do cliente é conferido contra ele.

```animacao
quem-escreve-o-cardapio-ts
```

## O garçom bonzinho

Uma função recebe as zonas e qual é a inicial:

```ts bonzinho.ts
function criarSeletor<Z extends string>(zonas: Z[], inicial: Z) {
  return { zonas, inicial }
}

const seletor = criarSeletor(['norte', 'sul'], 'nrte')
//    ^?
```

O resultado:

```text saída
const seletor: {
    zonas: ("norte" | "nrte" | "sul")[];
    inicial: "norte" | "nrte" | "sul";
}
```

Passou! O conferente juntou os palpites dos **dois** argumentos, e o erro de digitação virou uma zona nova.

## Tirando o voto de um deles

```ts regra.ts
function criarSeletor<Z extends string>(zonas: Z[], inicial: NoInfer<Z>) {
  return { zonas, inicial }
}

criarSeletor(['norte', 'sul'], 'norte')
criarSeletor(['norte', 'sul'], 'nrte')
```

O resultado:

```text saída
regra.ts:6:32 - error TS2345: Argument of type '"nrte"' is not assignable to parameter of type '"norte" | "sul"'.

6 criarSeletor(['norte', 'sul'], 'nrte')
                                 ~~~~~~
```

Agora as zonas mandam, e a inicial obedece.

| Parâmetro | Dá palpite? | É conferido? |
| --- | --- | --- |
| `zonas: Z[]` | Sim | Sim |
| `inicial: NoInfer<Z>` | Não | Sim |

## Outro caso: o valor reserva

```ts reserva.ts
type Caixa = { codigo: string }
type CaixaCara = { codigo: string; seguro: number }

function buscarOu<T>(itens: T[], reserva: NoInfer<T>): T {
  return itens[0] ?? reserva
}

const caras: CaixaCara[] = []
const comum: Caixa = { codigo: 'A1' }

buscarOu(caras, comum)
```

O resultado:

```text saída
reserva.ts:11:17 - error TS2741: Property 'seguro' is missing in type 'Caixa' but required in type 'CaixaCara'.

11 buscarOu(caras, comum)
                   ~~~~~

  reserva.ts:2:36 - 'seguro' is declared here.
    2 type CaixaCara = { codigo: string; seguro: number }
                                         ~~~~~~
```

Sem o `NoInfer`, o T viraria `Caixa`, o tipo mais largo dos dois, e o resultado perderia o campo `seguro` sem ninguém notar.

## O jeito antigo

Antes do TypeScript 5.4, de 2024, usava-se um segundo parâmetro de tipo:

```ts antigo.ts
function criarSeletor<Z extends string, I extends Z>(zonas: Z[], inicial: I) {
  return { zonas, inicial }
}

criarSeletor(['norte', 'sul'], 'nrte')
```

O resultado:

```text saída
antigo.ts:5:32 - error TS2345: Argument of type '"nrte"' is not assignable to parameter of type '"norte" | "sul"'.

5 criarSeletor(['norte', 'sul'], 'nrte')
                                 ~~~~~~
```

Funciona, mas suja a assinatura com um parâmetro que ninguém precisa ver. Você ainda vai encontrar essa forma em bibliotecas.

## Quando pensar nele

**O sintoma**

```fluxo
Um valor errado passa | E deveria ter sido recusado
Veja o tipo do T no editor | O valor errado está dentro dele
Ache o parâmetro que só deveria obedecer | Padrão, inicial, selecionado
Embrulhe com NoInfer | O erro aparece no lugar certo
```

> [!atencao] Ele não cria tipo nenhum
>
> `NoInfer<string>` é `string`. Só tem efeito na hora de **descobrir** um generic. Em uma anotação comum, não faz nada.
