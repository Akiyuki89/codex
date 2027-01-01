> [!definicao]
>
> **Taxa de acerto** (*hit rate*) é a fração das perguntas que o cache **soube responder**. Se de 100 leituras 90 foram achadas, a taxa é 90%. As outras 10 são **faltas** (*misses*), que custaram uma ida ao banco.

> [!analogia] Os risquinhos da Ana
>
> O Beto quer saber se o quadro vale o espaço. A Ana faz **risquinhos**: um na coluna "**estava no quadro**", outro na "**tive de ir ao livro**". No fim da noite, 90 e 10. O quadro poupou noventa caminhadas. Se fosse 10 e 90, ele só estaria atrapalhando.

```animacao
risquinhos-da-ana-redis
```

## Os números do Redis

```text conversa
> GET preco:jaca
(nil)
```

```bash
redis-cli INFO stats | grep keyspace_
```

```text saída
keyspace_hits:4
keyspace_misses:1
```

Foram 4 acertos e 1 falta:

```text conta
taxa = acertos ÷ (acertos + faltas) = 4 ÷ 5 = 80%
```

Em um comando só:

```bash
redis-cli INFO stats | tr -d '\r' | awk -F: '
  /^keyspace_hits/   { a = $2 }
  /^keyspace_misses/ { f = $2 }
  END { printf "Taxa de acerto: %.1f%%\n", a * 100 / (a + f) }'
```

```text saída
Taxa de acerto: 80.0%
```

Os contadores somam **desde que o servidor ligou**. Para a taxa de agora, leia duas vezes, com um minuto de intervalo, e use a **diferença**. Ferramentas de monitoramento fazem isso sozinhas.

## O que é uma boa taxa?

Depende de quanto custa a falta. Esta conta ajuda mais do que um número mágico:

| Taxa | Redis responde em 1 ms, banco em 100 ms | Tempo médio |
| --- | --- | --- |
| 50% | metade vai ao banco | cerca de 51 ms |
| 90% | 1 em 10 | cerca de 11 ms |
| 99% | 1 em 100 | cerca de 2 ms |

Repare: passar de 90% para 99% deixa o sistema **cinco vezes** mais rápido, porque as faltas caíram de 10 para 1.

## Taxa baixa: o que olhar

```ramos
Por que tanta falta?
O prazo é curto demais -> Aumente, se o dado puder ficar um pouco velho
A memória encheu, e evicted_keys cresce -> Aumente a memória ou guarde menos coisa
O nome da chave tem algo que muda sempre -> Tire horário, token ou ordem dos filtros do nome
Cada pessoa pede algo diferente -> Talvez este dado não mereça cache
Perguntam pelo que não existe -> Use cache negativo
```

O terceiro caso é o mais traiçoeiro: `busca:atum&pagina=1` e `busca:pagina=1&atum` são **a mesma pergunta** com dois nomes. Ordene os pedaços antes de montar a chave.

## Conte também no programa

O Redis mistura tudo: o acerto do cardápio, a sessão, o contador. Para saber de **cada** cache, some no seu código, com uma etiqueta:

```text conversa
> HINCRBY acertos cardapio 1
(integer) 1
> HINCRBY acertos cardapio 1
(integer) 2
> HINCRBY faltas cardapio 1
(integer) 1
> HGETALL acertos
1) "cardapio"
2) "2"
```

Em um sistema com métricas, use os contadores dele no lugar.

> [!atencao] Taxa alta também engana
>
> Guardar milhões de coisas inúteis, lidas por um robô, dá uma taxa linda. Compare sempre com o que interessa: o **tempo de resposta** para o usuário e a **carga no banco**, com e sem o cache.
