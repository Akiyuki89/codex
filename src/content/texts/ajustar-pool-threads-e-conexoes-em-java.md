> [!definicao]
>
> **Dimensionar** é escolher quantos trabalhadores e quantas conexões existem ao mesmo tempo. **Vazão** é quanto o sistema entrega por segundo. **Latência** é quanto cada um espera.

> [!analogia] As cadeiras da barbearia
>
> Dois barbeiros. O dono compra **dez** cadeiras, para atender dez pessoas ao mesmo tempo. Os dois correm de uma para outra, largam cada cabelo pela metade, perdem a tesoura no caminho. No fim do dia, cortaram **menos** que antes, e todo mundo saiu tarde. Duas cadeiras e um sofá com revistas funcionariam melhor. O que faltava era barbeiro.

```animacao
cadeiras-da-barbearia-java
```

## Ver com os próprios olhos

Trezentos pedidos chegam de uma vez. Cada um precisa de uma conta pesada no banco. Mudamos só o tamanho do pool:

```java src/Pool.java
import com.zaxxer.hikari.*;
import java.util.*;
import java.util.concurrent.*;

class Pool {
    static void rodar(int tamanho) throws Exception {
        var c = new HikariConfig();
        c.setJdbcUrl("jdbc:postgresql://localhost:5432/cantina");
        c.setUsername("lia");
        c.setPassword(System.getenv("BANCO_SENHA"));
        c.setMaximumPoolSize(tamanho);
        c.setMinimumIdle(tamanho);
        var noBanco = new ConcurrentLinkedQueue<Long>();

        try (var pool = new HikariDataSource(c)) {
            var aquecer = new ArrayList<java.sql.Connection>();
            for (int i = 0; i < tamanho; i++) aquecer.add(pool.getConnection());
            for (var x : aquecer) x.close();

            long inicio = System.nanoTime();
            try (var gente = Executors.newVirtualThreadPerTaskExecutor()) {
                for (int i = 0; i < 300; i++) gente.submit(() -> {
                    try (var conexao = pool.getConnection(); var s = conexao.createStatement()) {
                        long t = System.nanoTime();
                        s.executeQuery("select sum(sqrt(g)) from generate_series(1, 100000) g").next();
                        return noBanco.add(System.nanoTime() - t);
                    }
                });
            }
            long total = (System.nanoTime() - inicio) / 1_000_000;
            var tempos = noBanco.stream().sorted().toList();
            System.out.printf("pool %3d: tudo em %5d ms, cada consulta %4d ms%n", tamanho, total, tempos.get(tempos.size() / 2) / 1_000_000);
        }
    }

    public static void main(String[] args) throws Exception {
        rodar(4);                                                     // aquecimento, não vale
        System.out.println("---");
        for (int t : new int[] {1, 4, 8, 16, 90}) rodar(t);
    }
}
```

Rodando com `java src/Pool.java`:

```text saída
pool   1: tudo em  3323 ms, cada consulta   10 ms
pool   4: tudo em   887 ms, cada consulta   11 ms
pool   8: tudo em   576 ms, cada consulta   15 ms
pool  16: tudo em   409 ms, cada consulta   19 ms
pool  90: tudo em  6401 ms, cada consulta 1354 ms
```

De 1 para 4, um ganho enorme. Perto do número de núcleos do processador, ele para. Com 90, cada consulta demora muito mais, e o total **não** melhora: são noventa disputando os mesmos barbeiros.

## A conta

A **lei de Little** diz quantos estão lá dentro ao mesmo tempo:

> **ocupados = chegadas por segundo × tempo de cada um**

A cantina recebe 200 pedidos por segundo. Cada um segura a conexão por 20 ms (0,02 s):

```text
200 x 0,02 = 4 conexões ocupadas, em média
```

Com folga para os picos, 8 a 10. Não são 200.

E repare no outro número da conta. Se a consulta cair de 20 para 5 ms, bastam 1 ou 2. **Soltar mais rápido** vale mais que ter mais conexões.

## Quem segura sem usar

O ladrão mais comum é este:

```java
@Transactional
public void fechar(int id) {
    var pedido = repositorio.findById(id).orElseThrow();
    pagamento.cobrar(pedido);          // 2 segundos na internet, com a conexão na mão
    pedido.fechar();
}
```

Ela fica presa dois segundos por um trabalho de 5 ms no banco. Dez pedidos assim e o pool de dez acaba. Cobre **fora** da transação.

## Threads

| Tipo de trabalho | Quantas |
| --- | --- |
| Conta pesada, só processador | Uma por núcleo |
| Espera rede ou banco | [Threads virtuais](/conceitos/threads-virtuais), à vontade |
| Acesso ao recurso apertado | Um `Semaphore` ou o próprio pool limita |

Threads virtuais tiram o limite de **quem espera**. Não criam processador, nem conexão. O gargalo só muda de lugar, para o pool ou para o serviço vizinho.

## A fila fora, e não dentro

A soma importa. Dez cópias do serviço, com pool de 20 cada, são **200** conexões no banco. O PostgreSQL aceita 100 por padrão. Divida o que o banco aguenta pelo número de cópias, contando as duas versões no ar durante a publicação.

E os tempos limite devem **encolher** para dentro:

**Cada um desiste antes de quem o chamou**

```fluxo
a pessoa espera 10 s
o gateway espera 8 s
esperar uma conexão: 2 s
a consulta: 3 s
```

Se o de dentro for maior, o serviço continua trabalhando para alguém que já foi embora.

- [ ] Fiz a conta com os meus números
- [ ] A soma de todas as cópias cabe no banco
- [ ] Nenhuma chamada de rede acontece com a conexão na mão
- [ ] Meço o tempo de **espera** por conexão

> [!nao] O que olhar no painel
>
> `hikaricp_connections_pending` acima de zero por muito tempo quer dizer fila. Antes de aumentar o pool, veja quanto tempo cada conexão fica emprestada (`hikaricp_connections_usage`).

> [!atencao] Aumentar no susto
>
> O banco está lento, o pool encheu, alguém dobra o pool. Agora o banco lento recebe o dobro. Ache primeiro o que o deixou lento.
