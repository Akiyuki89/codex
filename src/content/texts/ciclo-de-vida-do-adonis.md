> [!definicao]
>
> O **ciclo de vida** é a sequência de etapas pela qual o sistema passa: preparar, montar, atender e encerrar. Conhecer a ordem responde à pergunta “onde eu ponho este código?”.

> [!analogia] O dia da feira livre
>
> De madrugada, chega a **lona**. Depois, os caixotes e a balança. Só então o feirante **atende**. No fim, ele não larga o freguês no meio da compra: termina, para de chamar gente nova e desmonta **na ordem contrária**. A lona, que subiu primeiro, desce por último.

```animacao
dia-da-feira-livre-adonisjs
```

## As fases

| Fase | O que acontece |
| --- | --- |
| *Boot* | Lê o `.env` e a pasta `config`. Os [providers](/conceitos/providers-do-adonis) se registram |
| *Warmup* | Roda o `start` dos providers e lê os arquivos de `start/`: rotas, eventos, middleware |
| *Start* | Abre a porta e chama o `ready` |
| *Término* | Para de aceitar gente, conclui o que está aberto e chama o `shutdown` |

## Ver a ordem

Dois providers que só dizem quando foram chamados, e um arquivo de `start/`:

```ts providers/lona_provider.ts
export default class LonaProvider {
  register() {
    console.log('lona: register')
  }

  async boot() {
    console.log('lona: boot')
  }

  async start() {
    console.log('lona: start')
  }

  async ready() {
    console.log('lona: ready')
  }

  async shutdown() {
    console.log('lona: shutdown')
  }
}
```

```ts providers/balanca_provider.ts
export default class BalancaProvider {
  register() {
    console.log('balança: register')
  }

  async boot() {
    console.log('balança: boot')
  }

  async shutdown() {
    console.log('balança: shutdown')
  }
}
```

```ts start/cartazes.ts
console.log('start/cartazes.ts')
```

Com os três no `adonisrc.ts`, ligar e desligar o servidor mostra:

```text No terminal do servidor
lona: register
balança: register
lona: boot
balança: boot
lona: start
start/cartazes.ts
started HTTP server on localhost:3333
lona: ready
balança: shutdown
lona: shutdown
```

Repare em duas coisas. Todos fazem o `register` antes de qualquer `boot`. E, na saída, a balança desce **antes** da lona.

## Onde ponho o meu código?

| Quero | Lugar |
| --- | --- |
| Registrar rotas, eventos, regras de validação | Um arquivo em `start/`, com `node ace make:preload nome` |
| Montar um serviço que precisa de configuração | `register` de um provider |
| Avisar que o sistema ligou | `ready` |
| Fechar uma conexão que eu abri | `shutdown` |

> [!nao] Código pesado em `start/`
>
> Esses arquivos também são lidos por comandos que só **olham** o sistema, como o `node ace codegen`. Uma consulta ao banco ali quebra a compilação em um servidor sem banco. O que só vale para o sistema em uso vai no `ready`.

## Desligar com educação

A hospedagem avisa com um sinal, o **SIGTERM**. O Adonis já o escuta. Ele para de aceitar conexões, espera os pedidos abertos e fecha o banco.

```ts start/routes.ts
router.get('/lento', async () => {
  await new Promise((pronto) => setTimeout(pronto, 1500))
  return { terminou: true }
})
```

Um pedido lento estava no meio quando chegou o sinal:

```text O que cada um viu
pedido que já estava lá: {"terminou":true}200
pedido novo, 0,4 segundo depois: conexão recusada
```

O que estava dentro terminou. O novo foi recusado, e a hospedagem o manda para outro servidor.

> [!nao] Você fecha o que você abriu
>
> O Lucid e o Redis se fecham sozinhos. Um `setInterval` seu, não. Ele segura o processo aberto, até a hospedagem perder a paciência e matá-lo no meio de algo.

> [!sim] Um prazo dos dois lados
>
> A hospedagem costuma esperar de 10 a 30 segundos antes do corte forçado. Se um pedido seu demora mais do que isso, ele não é um pedido: é um trabalho para uma [fila](/conceitos/filas-no-adonis).

> [!atencao] Quatro ambientes
>
> O mesmo projeto liga como `web`, `console`, `test` ou `repl`. Em `adonisrc.ts`, um arquivo ou provider pode valer só para alguns. Se um evento funciona no site e não no comando, é o primeiro lugar a olhar.
