> [!definicao]
>
> **`Result`** é uma união de duas formas: **deu certo**, com o valor, ou **deu errado**, com o motivo. A função **devolve** o erro em vez de lançá-lo. Assim ele aparece no tipo, e quem chama é obrigado a olhar.

> [!analogia] Carta registrada
>
> Com `throw`, o problema é um **grito** no corredor: quem estiver por perto ouve, e, se ninguém estiver, o galpão para. Com `Result`, volta sempre uma **carta**. No envelope vem escrito "entregue" ou "não entregue, motivo tal". Não há como pegar o recibo sem ler o que está no envelope.

```animacao
carta-ou-grito-ts
```

## O throw não aparece no tipo

```ts grito.ts
function lerPeso(texto: string): number {
  const peso = Number(texto)
  if (Number.isNaN(peso)) throw new Error('não é número')
  return peso
}

const peso = lerPeso('quatro')
console.log(peso)
```

O resultado:

```text saída
Error: não é número
```

O tipo promete um número e não fala de nenhum perigo. Para saber, é preciso ler o corpo da função.

## O Result

```ts result.ts
type Result<T, E> = { ok: true; valor: T } | { ok: false; erro: E }

type FalhaDePeso = 'vazio' | 'nao-e-numero' | 'negativo'

function lerPeso(texto: string): Result<number, FalhaDePeso> {
  if (texto.trim() === '') return { ok: false, erro: 'vazio' }

  const peso = Number(texto)
  if (Number.isNaN(peso)) return { ok: false, erro: 'nao-e-numero' }
  if (peso < 0) return { ok: false, erro: 'negativo' }

  return { ok: true, valor: peso }
}

for (const texto of ['4', '', 'quatro', '-2']) {
  const lido = lerPeso(texto)
  console.log(lido.ok ? `${lido.valor} kg` : `recusado: ${lido.erro}`)
}
```

O resultado:

```text saída
4 kg
recusado: vazio
recusado: nao-e-numero
recusado: negativo
```

Pular a pergunta não compila:

```ts pulou.ts
type Result<T, E> = { ok: true; valor: T } | { ok: false; erro: E }

declare function lerPeso(texto: string): Result<number, 'vazio'>

console.log(lerPeso('4').valor)
```

O resultado:

```text saída
pulou.ts:5:26 - error TS2339: Property 'valor' does not exist on type 'Result<number, "vazio">'.
  Property 'valor' does not exist on type '{ ok: false; erro: "vazio"; }'.

5 console.log(lerPeso('4').valor)
                           ~~~~~
```

## Os erros também têm tipo

Em um `catch`, o erro é `unknown`. Aqui, ele é uma lista fechada, e dá para cobrar que **todos** sejam tratados:

```ts mensagens.ts
type FalhaDePeso = 'vazio' | 'nao-e-numero' | 'negativo'

const mensagens: Record<FalhaDePeso, string> = {
  vazio: 'Preencha o peso',
  'nao-e-numero': 'Use só algarismos',
  negativo: 'O peso não pode ser negativo',
}

console.log(mensagens['negativo'])
```

O resultado:

```text saída
O peso não pode ser negativo
```

Criou uma falha nova? A tabela de mensagens reclama.

## Embrulhar quem lança

Para conversar com código que usa `throw`, uma função pequena faz a ponte:

```ts ponte.ts
type Result<T, E> = { ok: true; valor: T } | { ok: false; erro: E }

function tentar<T>(acao: () => T): Result<T, Error> {
  try {
    return { ok: true, valor: acao() }
  } catch (erro) {
    return { ok: false, erro: erro instanceof Error ? erro : new Error(String(erro)) }
  }
}

const lido = tentar(() => JSON.parse('{"peso": 4') as unknown)
console.log(lido.ok ? 'certo' : lido.erro.name)
```

O resultado:

```text saída
SyntaxError
```

## Result ou throw?

| | `Result` | `throw` |
| --- | --- | --- |
| Aparece no tipo | Sim | Não |
| Dá para esquecer | Não, ao usar o valor | Sim |
| Passa por várias funções | Cada uma repassa à mão | Sobe sozinho |
| Bom para | Falhas esperadas: campo inválido, saldo baixo | Defeitos e situações sem saída |

```ramos
O que aconteceu?
O usuário digitou errado -> Result
Não há estoque -> Result
O arquivo de configuração sumiu -> throw, ao iniciar
O programador chamou errado -> throw
```

> [!nao] Bibliotecas
>
> O pacote `neverthrow` oferece um `Result` com métodos para encadear passos. Comece com as duas linhas do tipo: para muitos projetos, é o bastante.

> [!atencao] Não ignore o retorno
>
> Se você chama `salvar(caixa)` e não guarda o resultado, a falha passa em silêncio, pior que com `throw`. Uma função que **só** pode falhar, sem devolver um valor útil, merece atenção em dobro.
