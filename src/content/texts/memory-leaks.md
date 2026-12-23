> [!definicao]
>
> **Memory leak** é memória que o programa não usa mais, mas que **alguém ainda segura**. O garbage collector só recolhe o que ninguém alcança. Se há uma referência, ele deixa.

> [!analogia] O armário da academia
>
> Você foi embora e levou a chave. O armário está vazio de uso, mas continua ocupado.
>
> Um esquecido não faz falta. Cem por dia, e um mês depois não há armário para ninguém.

## Como reconhecer

```animacao
memoria-que-nao-volta
```

O consumo sobe durante o uso e **não volta** depois que a carga passa. Em produção, vira um gráfico em dente de serra: cresce por horas, o processo morre, reinicia e cresce de novo.

| Número de `process.memoryUsage()` | O que é |
| --- | --- |
| `heapUsed` | Os seus objetos JavaScript. Aqui aparece a maioria dos leaks |
| `external` e `arrayBuffers` | Buffers: arquivos, imagens, criptografia |
| `rss` | Tudo o que o processo ocupa. É o que o container enxerga |

Se o `rss` cresce e o `heapUsed` não, procure buffers ou bibliotecas nativas.

## Os suspeitos de sempre

| Suspeito | Por que segura |
| --- | --- |
| **Cache sem limite** | Um `Map` em um singleton só cresce |
| **Listener esquecido** | Cada requisição faz um `.on()` e ninguém faz o `.off()` |
| **Subscription do RxJS** | O `subscribe()` sem fim mantém tudo o que a função usa |
| **Closure** | Uma função guardada segura as variáveis que estavam em volta |
| **Promise pendente** | A chamada sem timeout que nunca responde |
| **Buffer acumulado** | Um arquivo inteiro na memória, vezes cem usuários |

No Nest, o singleton agrava: um provider vive **enquanto o processo viver**, e tudo o que ele guarda também.

> [!nao] Só cresce
>
> ```ts
> private readonly seen = new Map<string, User>();
>
> remember(user: User) {
>   this.seen.set(user.id, user);
> }
> ```

> [!sim] Tem teto e validade
>
> ```ts
> private readonly seen = new LRUCache<string, User>({
>   max: 5_000,
>   ttl: 60_000,
> });
> ```

O `LRUCache` vem do pacote `lru-cache`. Ao chegar no limite, ele descarta o que foi usado há mais tempo.

## Encontrando o culpado

Um **heap snapshot** é uma foto de todos os objetos na memória. Uma foto não diz nada. O leak aparece na **comparação**:

```fluxo
Aqueça a aplicação
Foto 1
Gere carga: a mesma rota, mil vezes
Espere e tire a foto 2
Compare: o que sobrou?
```

```bash
# Permite tirar a foto por um sinal, sem parar o processo
node --heapsnapshot-signal=SIGUSR2 dist/main.js

# Em outro terminal, antes e depois da carga
kill -USR2 <pid>
```

No Chrome, abra DevTools → Memory, carregue as duas e escolha **Comparison**:

- **# Delta** mostra quantos objetos de cada tipo sobraram. Se você fez mil chamadas e sobraram mil `User`, achou.
- **Retainers** mostra **quem segura** o objeto. Suba até encontrar um nome do seu código: `seen in UsersService`.

> [!atencao] Cuidado em produção
>
> A foto **para o processo** enquanto é feita e pode pedir tanta memória quanto a que já está em uso. Tire a réplica do balanceador antes. E o arquivo contém senhas e dados de usuários: trate-o como um backup do banco.

## Dentro do container

O Node define o próprio limite de heap a partir da memória do container. Em um de 512 MB, medi cerca de 260 MB. Ele estoura **antes** do container, com `JavaScript heap out of memory`. Para mudar:

```bash
node --max-old-space-size=384 dist/main.js
```

Deixe uma folga de 20% a 25% para os buffers e o próprio Node.

## Erros comuns

### 1. Aumentar a memória e seguir a vida

O leak continua. Você só trocou “cai todo dia” por “cai toda semana”.

### 2. Chamar de leak o que é cache

Subir e **estabilizar** é normal. O problema é subir sempre.

### 3. `useFactory` que registra listener por requisição

Um provider com escopo de requisição que faz `emitter.on()` registra um a cada chamada. O Node avisa: `MaxListenersExceededWarning`. Não aumente o limite para calar o aviso.
