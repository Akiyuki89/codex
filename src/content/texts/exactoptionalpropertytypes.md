> [!definicao]
>
> Em `complemento?: string`, o `?` quer dizer "pode faltar". Só que, pelo padrão, o TypeScript também aceita `complemento: undefined`, que é um campo **presente** com um vazio dentro. A opção **`exactOptionalPropertyTypes`** separa as duas coisas.

> [!analogia] Campo em branco ou campo riscado
>
> No formulário, uma coisa é o campo "complemento" **não existir** naquela folha. Outra é ele existir e alguém ter escrito "**nada**". Para quem lê com pressa, dá no mesmo. Para quem copia formulários, não: copiar "nada" por cima de "apto 302" **apaga o endereço**.

```animacao
nada-por-cima-do-endereco-ts
```

## Por que a diferença importa

Juntar dois objetos é onde dói. O segundo ganha do primeiro, campo por campo:

```ts juntar.ts
type Mudanca = { rua?: string; complemento?: string }

const atual = { rua: 'Rua da Aurora', complemento: 'apto 302' }

const semCampo: Mudanca = { rua: 'Rua do Sol' }
const comVazio: Mudanca = { rua: 'Rua do Sol', complemento: undefined }

console.log({ ...atual, ...semCampo })
console.log({ ...atual, ...comVazio })
```

O resultado:

```text saída
{ rua: 'Rua do Sol', complemento: 'apto 302' }
{ rua: 'Rua do Sol', complemento: undefined }
```

O segundo resultado **perdeu o complemento**. Para o TypeScript, pelo padrão, as duas mudanças tinham o mesmo tipo.

## Ligando a opção

```bash
npx tsc --noEmit --exactOptionalPropertyTypes juntar.ts
```

```text saída
juntar.ts:6:7 - error TS2375: Type '{ rua: string; complemento: undefined; }' is not assignable to type 'Mudanca' with 'exactOptionalPropertyTypes: true'. Consider adding 'undefined' to the types of the target's properties.
  Types of property 'complemento' are incompatible.
    Type 'undefined' is not assignable to type 'string'.

6 const comVazio: Mudanca = { rua: 'Rua do Sol', complemento: undefined }
        ~~~~~~~~
```

A mensagem é longa. O fim da primeira frase sugere o caminho: se você quer mesmo aceitar o vazio, acrescente `undefined` ao tipo do campo.

## As duas formas, lado a lado

| Escrita (com a opção ligada) | Pode faltar? | Aceita `undefined`? |
| --- | --- | --- |
| `complemento: string` | Não | Não |
| `complemento?: string` | Sim | Não |
| `complemento: string \| undefined` | Não | Sim |
| `complemento?: string \| undefined` | Sim | Sim |

Agora cada linha diz uma coisa diferente.

## Montar o objeto sem o campo

O caso mais comum é ter uma variável que talvez esteja vazia. Em vez de mandar o vazio, **deixe o campo de fora**:

```ts montar.ts
type Mudanca = { rua?: string; complemento?: string }

function montar(rua: string, complemento?: string): Mudanca {
  return {
    rua,
    ...(complemento !== undefined && { complemento }),
  }
}

console.log(montar('Rua do Sol'))
console.log(montar('Rua do Sol', 'casa 2'))
```

O resultado:

```text saída
{ rua: 'Rua do Sol' }
{ rua: 'Rua do Sol', complemento: 'casa 2' }
```

Os três pontinhos despejam o campo só quando ele existe. Em funções grandes, um `if` que preenche depois é mais legível.

## Vale ligar?

```ramos
O projeto é novo?
Sim -> Ligue: o tsc --init já faz isso
Não, com muitos objetos opcionais -> Deixe para depois do strict
Usa biblioteca que passa undefined em tudo -> Teste antes, pode haver atrito
```

> [!nao] Ela não entra no strict
>
> Quem liga só `strict` não tem esta conferência. É por isso que dois projetos "estritos" podem discordar sobre o mesmo código.

> [!atencao] JSON não conhece undefined
>
> `JSON.stringify({ complemento: undefined })` gera `{}`: o campo some na viagem. Se o outro lado precisa saber que o valor foi apagado, envie `null`.
