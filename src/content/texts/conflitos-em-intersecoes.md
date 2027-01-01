> [!definicao]
>
> Há **conflito** quando os dois lados de um `&` descrevem o **mesmo campo** com tipos diferentes. O TypeScript não escolhe um deles: exige os dois ao mesmo tempo. Se for impossível, o campo vira `never`, o tipo que nada preenche.

> [!analogia] Dois selos que se contradizem
>
> Um selo diz "manter **deitada**". O outro diz "manter **em pé**". O conferente não escolhe um. Ele lê os dois e conclui: não existe posição que obedeça. A caixa fica parada na doca. E ninguém percebeu o problema na hora de **imprimir** os selos, só na hora de carregar.

```animacao
selos-que-se-contradizem-ts
```

## O conflito silencioso

```ts conflito.ts
type DoSistema = { codigo: number; destino: string }
type DaLoja = { codigo: string; cliente: string }

type Pedido = DoSistema & DaLoja

type Codigo = Pedido['codigo']
//   ^?
```

O resultado:

```text saída
type Codigo = never
```

Nenhum erro, e mesmo assim `codigo` é `never`. Ao tentar criar um pedido:

```ts criar.ts
type Pedido = { codigo: number; destino: string } & { codigo: string; cliente: string }

const pedido: Pedido = { codigo: 12, destino: 'Recife', cliente: 'Lia' }
```

O resultado:

```text saída
criar.ts:3:26 - error TS2322: Type 'number' is not assignable to type 'never'.

3 const pedido: Pedido = { codigo: 12, destino: 'Recife', cliente: 'Lia' }
                           ~~~~~~

  criar.ts:1:17 - The expected type comes from property 'codigo' which is declared here on type 'Pedido'
    1 type Pedido = { codigo: number; destino: string } & { codigo: string; cliente: string }
                      ~~~~~~
```

"Número não cabe em `never`" é uma mensagem estranha. Traduza assim: **este campo ficou impossível**; procure um conflito.

## Quando não há conflito

Se um tipo cabe dentro do outro, a soma funciona e fica com o mais estreito:

```ts estreita.ts
type Geral = { zona: string; peso: number }
type DoNorte = { zona: 'norte' }

type Caixa = Geral & DoNorte

type Zona = Caixa['zona']
//   ^?
```

O resultado:

```text saída
type Zona = "norte"
```

`'norte'` é um texto, então obedece aos dois.

## Objetos viram um beco maior

Se o campo em conflito é uma **opção literal**, o tipo inteiro vira `never`, e não só o campo:

```ts inteiro.ts
type Aberto = { estado: 'aberto' }
type Fechado = { estado: 'fechado' }

type Nenhum = Aberto & Fechado
//   ^?
```

O resultado:

```text saída
type Nenhum = never
```

O TypeScript percebe que nenhum objeto poderia existir e já descarta tudo.

## O conserto: tirar antes de pôr

Quem escreve `A & { codigo: string }` quase sempre queria **trocar** o tipo do campo. O `&` não troca, acumula. Tire o campo primeiro:

```ts trocar.ts
type DoSistema = { codigo: number; destino: string }

type DaTela = Omit<DoSistema, 'codigo'> & { codigo: string }

const tela: DaTela = { codigo: '0012', destino: 'Recife' }
console.log(tela)
```

O resultado:

```text saída
{ codigo: '0012', destino: 'Recife' }
```

`Omit<Tipo, 'campo'>` é uma ferramenta pronta que copia o tipo **sem** aquele campo.

## A interface avisa antes

```ts interface.ts
interface DoSistema {
  codigo: number
}

interface DaLoja extends DoSistema {
  codigo: string
}
```

O resultado:

```text saída
interface.ts:5:11 - error TS2430: Interface 'DaLoja' incorrectly extends interface 'DoSistema'.
  Types of property 'codigo' are incompatible.
    Type 'string' is not assignable to type 'number'.

5 interface DaLoja extends DoSistema {
            ~~~~~~
```

O `extends` recusa na **declaração**, na hora de imprimir o selo. Para somar objetos, é uma boa razão para preferi-lo.

| Forma | Conflito aparece |
| --- | --- |
| `A & B` | Só quando alguém cria ou usa o valor |
| `interface B extends A` | Na própria declaração |

> [!atencao] Espalhar objetos não é somar tipos
>
> `{ ...a, ...b }` fica com o campo de `b`, que veio por último. Já o tipo `A & B` exige os dois. Se você espalha objetos com campos repetidos, não descreva o resultado com `&`.
