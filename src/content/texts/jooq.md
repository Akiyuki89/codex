> [!definicao]
>
> O **jOOQ** é uma biblioteca para escrever **SQL dentro do Java**, com conferência do compilador. Ele lê o seu banco e gera uma classe para cada tabela. Se a coluna não existe, o programa **nem compila**.

> [!analogia] Os blocos de encaixar
>
> No brinquedo de encaixe, a estrela só entra no buraco da estrela. O bebê pode forçar o quadrado o dia todo: **não entra**. Escrever SQL em texto é uma caixa sem furos: tudo entra, e só depois se vê o que estava errado. O jOOQ olha a sua caixa, vê os furos que ela tem, e **fabrica as peças na medida**. Mudou um furo? Fabrique de novo, e as peças antigas param de entrar.

```animacao
blocos-de-encaixar-java
```

## Gerar as peças

Um plugin do Maven (`jooq-codegen-maven`) lê o banco e cria as classes a cada build. Para as tabelas `produto` e `venda`, ele cria `PRODUTO` e `VENDA`, com todas as colunas.

## Escrever

```java Relatorio.java
import static cantina.banco.Tables.*;
import static org.jooq.impl.DSL.*;
import org.jooq.*;
import java.sql.DriverManager;

record Linha(String produto, long vendidos, long centavos) { }

void main() throws Exception {
    try (var conexao = DriverManager.getConnection(
            "jdbc:postgresql://localhost:5432/cantina", "lia", System.getenv("BANCO_SENHA"))) {
        DSLContext banco = using(conexao);

        var linhas = banco
            .select(PRODUTO.NOME,
                    sum(VENDA.QUANTIDADE).cast(Long.class),
                    sum(VENDA.QUANTIDADE.mul(PRODUTO.CENTAVOS)).cast(Long.class))
            .from(VENDA)
            .join(PRODUTO).on(PRODUTO.ID.eq(VENDA.PRODUTO_ID))
            .groupBy(PRODUTO.NOME)
            .orderBy(sum(VENDA.QUANTIDADE).desc())
            .fetch(Records.mapping(Linha::new));

        linhas.forEach(IO::println);
    }
}
```

Rodando com `java Relatorio.java`:

```text saída
Linha[produto=café, vendidos=10, centavos=4000]
Linha[produto=bolo, vendidos=5, centavos=3250]
Linha[produto=suco, vendidos=1, centavos=800]
```

Leia em voz alta: selecione, de, junte, agrupe, ordene. É SQL com pontos no meio. O `Records.mapping` encaixa cada linha no `record`, e **os tipos precisam bater**.

## O erro aparece cedo

Se alguém escrever o nome de uma coluna que não existe:

```java Errado.java
import static cantina.banco.Tables.*;
import static org.jooq.impl.DSL.*;

class Errado {
    Object pergunta = select(PRODUTO.PRECO).from(PRODUTO).where(PRODUTO.NOME.eq(5));
}
```

O resultado:

```text saída
Errado.java:5: error: cannot find symbol
  symbol:   variable PRECO
Errado.java:5: error: no suitable method found for eq(int)
```

Dois erros, antes de rodar: a coluna `PRECO` não existe, e comparar um **nome** com o número 5 não faz sentido. Com SQL em texto, os dois só apareceriam na frente do cliente.

## Filtros que variam

```java
Condition filtro = noCondition();
if (tipo != null)   filtro = filtro.and(PRODUTO.TIPO.eq(tipo));
if (limite != null) filtro = filtro.and(PRODUTO.CENTAVOS.lt(limite));

banco.selectFrom(PRODUTO).where(filtro).fetch();
```

Os valores viram [lacunas](/conceitos/preparedstatement) sozinhos. Não há texto colado.

## jOOQ ou Hibernate?

| | jOOQ | Hibernate |
| --- | --- | --- |
| Você pensa em | Consultas | Objetos |
| O SQL | É o que você escreveu | Ele escreve |
| Surpresas | Quase nenhuma | N+1, gravação sozinha |
| Gravar um objeto com filhos | À mão | Uma linha |
| Relatórios | Excelente | Fraco |

Muitos projetos usam os dois: Hibernate para gravar, jOOQ para as telas de leitura.

- [ ] A geração faz parte do build
- [ ] As classes geradas não são editadas à mão
- [ ] O banco usado para gerar vem das **migrações**

> [!nao] A licença
>
> A edição gratuita atende bancos abertos, como PostgreSQL e MySQL, nas versões recentes. Para Oracle e SQL Server, há uma edição paga. Confira antes de adotar.

> [!atencao] SQL solto dentro dele
>
> `banco.fetch("select ... " + nome)` funciona, e joga fora toda a proteção. Se precisar de um pedaço em texto, use `field("... {0}", valor)`, que cria a lacuna.
