> [!definicao]
>
> Uma **função tipada** declara o que recebe e o que devolve. Juntos, os tipos dos parâmetros e do retorno formam a **assinatura**: a parte que interessa a quem chama.

> [!analogia] O balcão da etiquetadora
>
> A etiquetadora do depósito tem duas bocas. Na de **entrada** está escrito: "1 código, 1 peso". Na de **saída**: "1 etiqueta". Você não precisa saber o que há dentro. Precisa pôr a coisa certa na entrada e pode contar com o que sai.

```animacao
etiquetadora-entrada-saida-ts
```

## As partes

```ts etiqueta.ts
function etiquetar(codigo: string, peso: number): string {
  return `${codigo} | ${peso} kg`
}

console.log(etiquetar('A1', 4))
```

O resultado:

```text saída
A1 | 4 kg
```

| Pedaço | O que diz |
| --- | --- |
| `etiquetar` | O nome |
| `codigo: string` | Primeiro parâmetro: um texto |
| `peso: number` | Segundo parâmetro: um número |
| `: string` depois dos parênteses | O que ela devolve |

**Parâmetro** é o nome dentro da função. **Argumento** é o valor que você manda ao chamar. `peso` é parâmetro; `4` é argumento.

## Quem chama é conferido

```ts chamadas.ts
function etiquetar(codigo: string, peso: number): string {
  return `${codigo} | ${peso} kg`
}

etiquetar('A1')
etiquetar('A1', 4, 'urgente')
etiquetar(4, 'A1')
```

O resultado:

```text saída
chamadas.ts(5,1): error TS2554: Expected 2 arguments, but got 1.
chamadas.ts(6,20): error TS2554: Expected 2 arguments, but got 3.
chamadas.ts(7,11): error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'.
```

Faltou, sobrou e veio trocado. Em JavaScript puro, os três passariam: o que falta vira `undefined`, e o que sobra é ignorado.

## Quem escreve também

A promessa do retorno vale para **todos os caminhos**:

```ts caminhos.ts
function prazo(zona: string): number {
  if (zona === 'norte') return 7
  if (zona === 'sul') return 'três'
}
```

O resultado:

```text saída
caminhos.ts:1:31 - error TS2366: Function lacks ending return statement and return type does not include 'undefined'.

1 function prazo(zona: string): number {
                                ~~~~~~

caminhos.ts:3:23 - error TS2322: Type 'string' is not assignable to type 'number'.

3   if (zona === 'sul') return 'três'
                        ~~~~~~
```

Dois problemas: um retorno de tipo errado e um caminho esquecido. Se a zona for `'leste'`, a função termina sem devolver nada.

## As três formas de escrever

```ts formas.ts
function dobrar(peso: number): number {
  return peso * 2
}

const triplicar = (peso: number): number => peso * 3

const caixa = {
  peso: 4,
  pesoCom(embalagem: number): number {
    return this.peso + embalagem
  },
}

console.log(dobrar(4), triplicar(4), caixa.pesoCom(1))
```

O resultado:

```text saída
8 12 5
```

Na seta, o tipo do retorno fica entre os parênteses e a `=>`. O resto é igual.

## Ver a assinatura sem abrir o arquivo

Ao digitar `etiquetar(`, o editor mostra a assinatura e destaca o parâmetro da vez:

```text saída
etiquetar(codigo: string, peso: number): string
```

É a primeira recompensa de ter etiquetado: ninguém precisa abrir o arquivo para lembrar a ordem.

> [!atencao] Muitos parâmetros do mesmo tipo
>
> `enviar(a: string, b: string, c: string)` deixa trocar a ordem sem nenhum aviso: os três são texto. A partir de três, receba **um objeto** com nomes.
