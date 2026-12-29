> [!definicao]
>
> **Cache** é guardar perto uma cópia do que custa buscar longe. O Hibernate tem dois: o de **primeiro nível**, que é o contexto de cada transação, e o de **segundo nível**, opcional, dividido por todo o programa.

> [!analogia] O copo, a jarra e o filtro
>
> Com sede, você bebe do **copo** que já está na mão. Acabou? Enche na **jarra** que está na mesa, de onde todos se servem. Só quando a jarra esvazia alguém vai até o **filtro**, na cozinha. O copo é seu, e some quando você levanta. A jarra é de todos. E tem um porém: se trocarem a água do filtro, a da jarra ainda é a **antiga**.

```animacao
copo-jarra-e-filtro-java
```

## O copo: vem ligado

Dentro de uma transação, a mesma entidade só é buscada uma vez. Você não liga nem desliga. Acabou a transação, ele some.

## A jarra: você decide

Serve para dados que **quase não mudam e são lidos o tempo todo**: estados do Brasil, tipos de produto, configurações.

```java Categoria.java
import jakarta.persistence.*;
import org.hibernate.annotations.Cache;
import org.hibernate.annotations.CacheConcurrencyStrategy;

@Entity
@Cacheable
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
class Categoria {
    @Id private Long id;
    private String nome;

    protected Categoria() { }
    String nome() { return nome; }
    void renomear(String novo) { nome = novo; }
}
```

E a configuração, com a biblioteca Caffeine guardando os dados na memória:

```java Jarra.java
void main() {
    var config = Map.of(
        "hibernate.cache.use_second_level_cache", "true",
        "hibernate.cache.region.factory_class", "jcache",
        "hibernate.javax.cache.provider", "com.github.benmanes.caffeine.jcache.spi.CaffeineCachingProvider",
        "hibernate.javax.cache.missing_cache_strategy", "create");

    try (var fabrica = Banco.abrir(config, Categoria.class)) {
        for (int vez = 1; vez <= 3; vez++) {
            String nome = fabrica.callInTransaction(em -> em.find(Categoria.class, 1L).nome());
            IO.println("transação " + vez + ": " + nome);
        }
        fabrica.runInTransaction(em -> em.find(Categoria.class, 1L).renomear("sobremesas"));
        IO.println("depois de mudar: " + fabrica.<String>callInTransaction(em -> em.find(Categoria.class, 1L).nome()));
    }
}
```

Rodando com `java Jarra.java`:

```text saída
Hibernate: select c1_0.id,c1_0.nome from Categoria c1_0 where c1_0.id=?
transação 1: doces
transação 2: doces
transação 3: doces
Hibernate: update Categoria set nome=? where id=?
depois de mudar: sobremesas
```

Três transações, **um** `select`. E, quando mudamos o nome **pelo Hibernate**, ele atualizou a jarra junto.

## Quando a jarra fica velha

Ela só sabe do que passa por ela. Não percebe:

- Um `update` feito direto no banco, por uma pessoa ou por outro sistema
- A **outra cópia** do seu servidor, que tem a jarra dela

Com duas cópias, uma muda o nome, e a outra continua servindo o antigo. Por isso, sempre dê um **prazo de validade**, mesmo que de alguns minutos. Se precisar que todas vejam junto, use um cache fora do programa, como o Redis.

## O cache de consultas

Existe um terceiro, para resultados de `select`. Ele guarda a lista de números e é **jogado fora** sempre que **qualquer** linha daquela tabela muda. Em uma tabela que recebe pedidos o dia todo, nunca chega a ser usado. Deixe desligado, a menos que uma medida mostre o contrário.

## Antes de ligar

```ramos
Preciso de cache?
A consulta está lenta por falta de índice? | sim: crie o índice
São centenas de consultas pequenas? | sim: é N+1, conserte
O dado muda toda hora? | sim: cache não ajuda
Muda pouco, lê-se muito, e atraso é aceitável? | sim: agora vale
```

| Dado | Cache? |
| --- | --- |
| Estados, categorias | Sim |
| Configurações do sistema | Sim, com prazo curto |
| Preço na vitrine | Talvez, com prazo |
| Estoque e saldo | **Não** |

- [ ] Há limite de tamanho
- [ ] Há prazo de validade
- [ ] Sei o que acontece se o dado estiver um minuto atrasado
- [ ] Meço quantas vezes ele acerta

> [!nao] Medir o acerto
>
> As estatísticas do Hibernate contam acertos e erros do cache. Abaixo de uns 80% de acerto, ele provavelmente está só gastando memória.

> [!atencao] Cache para esconder lentidão
>
> A primeira pessoa depois de cada reinício paga a conta inteira. E o problema volta, maior, quando o cache falhar em um dia cheio.
