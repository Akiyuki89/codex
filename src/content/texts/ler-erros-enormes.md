> [!definicao]
>
> Um erro do TypeScript pode ocupar **vinte linhas**. Ele não é mais grave por isso: é **um** problema, contado de fora para dentro. Com um método, acha-se a frase que interessa em segundos.

> [!analogia] Boneca de explicações
>
> O fiscal explica: "O caminhão foi recusado. **Porque** a carga está errada. **Porque** a caixa 3 está errada. **Porque** o peso está em texto." Só a **última** frase diz o que consertar. As outras contam o **caminho** até lá.

```animacao
porque-do-porque-ts
```

## Um erro com andares

```ts andares.ts
interface Galpao {
  nome: string
  docas: {
    numero: number
    caixas: { codigo: string; peso: number }[]
  }[]
}

const lido = {
  nome: 'Norte',
  docas: [{ numero: 1, caixas: [{ codigo: 'A1', peso: '4' }] }],
}

const galpao: Galpao = lido
```

O resultado:

```text saída
andares.ts:14:7 - error TS2322: Type '{ nome: string; docas: { numero: number; caixas: { codigo: string; peso: string; }[]; }[]; }' is not assignable to type 'Galpao'.
  Types of property 'docas' are incompatible.
    Type '{ numero: number; caixas: { codigo: string; peso: string; }[]; }[]' is not assignable to type '{ numero: number; caixas: { codigo: string; peso: number; }[]; }[]'.
      Type '{ numero: number; caixas: { codigo: string; peso: string; }[]; }' is not assignable to type '{ numero: number; caixas: { codigo: string; peso: number; }[]; }'.
        Types of property 'caixas' are incompatible.
          Type '{ codigo: string; peso: string; }[]' is not assignable to type '{ codigo: string; peso: number; }[]'.
            Type '{ codigo: string; peso: string; }' is not assignable to type '{ codigo: string; peso: number; }'.
              Types of property 'peso' are incompatible.
                Type 'string' is not assignable to type 'number'.

14 const galpao: Galpao = lido
         ~~~~~~
```

Leia em **duas** paradas:

**O método**

```fluxo
A primeira linha | Onde: a variável galpao
Pule para a última linha recuada | Por quê: string não cabe em number
Suba uma linha | Em que campo: peso
Só então, se precisar, leia o meio | O caminho: docas, caixas, peso
```

## "No overload matches this call"

A função tem várias assinaturas, e **nenhuma** serviu. Você chama com um texto:

```ts sobrecarga.ts
declare function agendar(quando: Date, tarefa: () => void): void
declare function agendar(segundos: number, tarefa: () => void, repetir?: boolean): void

agendar('10', () => {})
```

O resultado:

```text saída
sobrecarga.ts:4:9 - error TS2769: No overload matches this call.
  The last overload gave the following error.
    Argument of type 'string' is not assignable to parameter of type 'number'.

4 agendar('10', () => {})
          ~~~~

  sobrecarga.ts:2:18 - The last overload is declared here.
    2 declare function agendar(segundos: number, tarefa: () => void, repetir?: boolean): void
                       ~~~~~~~
```

O TypeScript 7 conta só a tentativa da **última** assinatura, e ela pode não ser a que você queria. Já a versão 6 e as anteriores costumam listar **todas**: "Overload 1 of 2…", "Overload 2 of 2…".

Nos dois casos, pergunte: "**qual** eu queria usar?". Queria a de segundos. Nela, um texto foi passado no lugar de um número.

## Encurtar o problema

Quando a mensagem não ajuda, **quebre a linha**. Troque uma expressão comprida por passos com tipo escrito:

```ts quebrar.ts
type Caixa = { codigo: string; peso: number; zona: 'norte' | 'sul' }

declare function enviar(lote: { caixas: Caixa[]; urgente: boolean }): void

const caixa = { codigo: 'A1', peso: 4, zona: 'norte' }
const lote = { caixas: [caixa], urgente: true }
enviar(lote)
```

O resultado:

```text saída
quebrar.ts:7:8 - error TS2345: Argument of type '{ caixas: { codigo: string; peso: number; zona: string; }[]; urgente: boolean; }' is not assignable to parameter of type '{ caixas: Caixa[]; urgente: boolean; }'.
  Types of property 'caixas' are incompatible.
    Type '{ codigo: string; peso: number; zona: string; }[]' is not assignable to type 'Caixa[]'.
      Type '{ codigo: string; peso: number; zona: string; }' is not assignable to type 'Caixa'.
        Types of property 'zona' are incompatible.
          Type 'string' is not assignable to type '"norte" | "sul"'.

7 enviar(lote)
         ~~~~
```

O erro apareceu em `enviar`, mas a causa está **duas linhas acima**. Anote a peça suspeita:

```ts anotada.ts
type Caixa = { codigo: string; peso: number; zona: 'norte' | 'sul' }

declare function enviar(lote: { caixas: Caixa[]; urgente: boolean }): void

const caixa: Caixa = { codigo: 'A1', peso: 4, zona: 'nrte' }
enviar({ caixas: [caixa], urgente: true })
```

O resultado:

```text saída
anotada.ts:5:47 - error TS2820: Type '"nrte"' is not assignable to type '"norte" | "sul"'. Did you mean '"norte"'?

5 const caixa: Caixa = { codigo: 'A1', peso: 4, zona: 'nrte' }
                                                ~~~~

  anotada.ts:1:46 - The expected type comes from property 'zona' which is declared here on type 'Caixa'
    1 type Caixa = { codigo: string; peso: number; zona: 'norte' | 'sul' }
                                                   ~~~~
```

O erro **desceu** para a linha certa e ficou com uma frase.

## Frases que assustam

| A mensagem diz | Em português |
| --- | --- |
| `is not assignable to type` | Não cabe em |
| `Types of property 'x' are incompatible` | O problema está no campo x |
| `is missing the following properties` | Faltam estes campos |
| `and 12 more` | Há mais 12, cortados |
| `could be instantiated with a different subtype` | Você prometeu devolver o tipo de quem chamou |
| `excessively deep and possibly infinite` | Um tipo recursivo não parou |
| `never` no lugar de um parâmetro | Duas exigências impossíveis juntas |

## Ver o que foi cortado

Tipos longos aparecem com `...`. A opção **`noErrorTruncation`** mostra tudo:

```bash
npx tsc --noEmit --noErrorTruncation arquivo.ts
```

Use por um momento. Ligada sempre, as mensagens ficam piores de ler.

E a opção `--locale pt-br` traduz as mensagens do `tsc`. Para **pesquisar**, porém, use o número, como `TS2322`: ele é igual em todas as línguas.

## Uma lista de socorro

```ramos
Continuo sem entender
Comecei agora a mexer nesta linha -> Desfaça metade e veja se some
O mesmo nome aparece dos dois lados -> Duas versões do pacote
O erro está em node_modules -> Não é seu: veja as versões
Nada funciona -> Copie só o tipo e um valor para o Playground
```

> [!atencao] Não conserte o primeiro erro com as
>
> Com vinte erros na tela, muitos têm **a mesma causa**. Conserte o de cima, rode de novo e veja quantos sobraram.
