> [!definicao]
>
> O **Redis** é um banco que guarda tudo na **memória**, na forma de chave e valor. É muito rápido, e serve bem para dados que podem **expirar**. Em Java, usa-se um cliente, como o **Jedis** ou o **Lettuce**.

> [!analogia] Anotar na mão
>
> Você liga para a loja, pergunta o horário e **escreve na mão**, com caneta. Nas próximas três vezes, é só olhar. Ninguém liga de novo. No banho, some, e tudo bem: é só ligar outra vez. Você não escreveria na mão o número do **documento da casa**. Mão é para o que dá para perguntar de novo.

```animacao
anotar-na-mao-java
```

## Guardar com prazo

```java Mao.java
import static redis.clients.jedis.params.SetParams.setParams;
import redis.clients.jedis.RedisClient;

void main() {
    try (var redis = RedisClient.create("localhost", 6379)) {
        redis.set("horario:padaria", "7h às 19h", setParams().ex(60));

        IO.println("anotado: " + redis.get("horario:padaria"));
        IO.println("some em " + redis.ttl("horario:padaria") + " segundos");
        IO.println("outra loja: " + redis.get("horario:mercado"));
    }
}
```

Rodando com `java Mao.java`:

```text saída
anotado: 7h às 19h
some em 60 segundos
outra loja: null
```

O `ex(60)` dá um prazo de 60 segundos. Em exemplos antigos, você verá o `setex`, que faz o mesmo e saiu de moda. Chave que não existe devolve `null`. O nome com dois-pontos é só um costume, para organizar.

## Procurar primeiro na mão

O uso número um. Em inglês, *cache-aside*:

```java Preco.java
import static redis.clients.jedis.params.SetParams.setParams;
import redis.clients.jedis.RedisClient;

int perguntarAoFornecedor(String produto) throws InterruptedException {
    Thread.sleep(300);
    return produto.length() * 100;
}

int preco(RedisClient redis, String produto) throws InterruptedException {
    String chave = "preco:" + produto;
    String anotado = redis.get(chave);
    if (anotado != null) return Integer.parseInt(anotado);

    int preco = perguntarAoFornecedor(produto);
    redis.set(chave, String.valueOf(preco), setParams().ex(300));
    return preco;
}

void main() throws InterruptedException {
    try (var redis = RedisClient.create("localhost", 6379)) {
        for (int vez = 1; vez <= 3; vez++) {
            long inicio = System.nanoTime();
            int p = preco(redis, "farinha");
            long ms = (System.nanoTime() - inicio) / 1_000_000;
            IO.println("vez " + vez + ": " + p + (ms >= 300 ? " (perguntei)" : " (estava na mão)"));
        }
    }
}
```

Rodando com `java Preco.java`:

```text saída
vez 1: 700 (perguntei)
vez 2: 700 (estava na mão)
vez 3: 700 (estava na mão)
```

**Cache-aside**

```fluxo
pedido -> está no Redis? -> não: busca no banco -> guarda com prazo -> responde
```

Quando o preço mudar, **apague** a chave, em vez de gravar o novo valor. A próxima leitura busca o certo. Apagar é mais simples e tem menos chances de deixar um valor velho para trás.

## Contar sem corrida

O `incr` soma um em **um passo só**. Dez servidores podem chamar juntos. Serve para limitar tentativas:

```java Limite.java
import redis.clients.jedis.RedisClient;

boolean podeTentar(RedisClient redis, String quem) {
    String chave = "tentativas:" + quem;
    long quantas = redis.incr(chave);
    if (quantas == 1) redis.expire(chave, 60);
    return quantas <= 3;
}

void main() {
    try (var redis = RedisClient.create("localhost", 6379)) {
        for (int i = 1; i <= 5; i++) IO.println("tentativa " + i + ": " + (podeTentar(redis, "bia") ? "pode" : "espere um minuto"));
    }
}
```

Rodando com `java Limite.java`:

```text saída
tentativa 1: pode
tentativa 2: pode
tentativa 3: pode
tentativa 4: espere um minuto
tentativa 5: espere um minuto
```

## Jedis ou Lettuce

| | Jedis | Lettuce |
| --- | --- | --- |
| Estilo | Simples, uma chamada por vez | Também assíncrono e reativo |
| Conexões | Um pool | Uma, dividida por todos |
| Onde aparece | Projetos diretos, threads virtuais | É o padrão do Spring Data Redis |

Os dois são bons. Com Spring, use o que já vem.

## E se ele cair?

Trate o Redis como algo que **pode faltar**:

```java
String anotado = null;
try { anotado = redis.get(chave); }
catch (JedisException e) { log.warn("sem cache, indo ao banco", e); }
```

Só confira antes se o banco **aguenta** receber todas as perguntas de uma vez. Às vezes, o cache deixou de ser um conforto e virou um pilar, e ninguém percebeu.

- [ ] Toda chave tem prazo
- [ ] O prazo tem um pouco de sorteio, para não vencer tudo junto
- [ ] Sem o Redis, o programa continua, mais devagar
- [ ] O Redis tem senha e não está aberto na internet

> [!nao] Para objetos
>
> Guarde JSON, com o Jackson. Fica legível, e outras linguagens conseguem ler. Ponha uma versão no nome da chave, como `produto:v2:41`, para o dia em que o formato mudar.

> [!atencao] Trava caseira
>
> `setnx` para “só um servidor por vez” parece fácil. E se o dono cair sem soltar? E se demorar mais que o prazo? Se precisar mesmo, use uma biblioteca como a Redisson, ou uma trava do próprio banco.
