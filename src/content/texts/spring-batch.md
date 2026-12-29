> [!definicao]
>
> **Spring Batch** é a parte do Spring para trabalhos grandes e sem ninguém olhando: importar arquivos, fechar o mês, gerar relatórios. Ele lê, trata e grava em **pedaços**, e anota o progresso no banco.

> [!analogia] Pintar a cerca
>
> A cerca tem duzentas tábuas. Você pinta dez, tampa a lata, e **risca** no papel: “até a dez”. Mais dez, outro risco. Começou a chover na oitenta e três. Amanhã, você olha o papel: “até a oitenta”. Perdeu três tábuas de trabalho, e não oitenta e três. Quem não risca nada chega no dia seguinte, não lembra onde parou, e pinta tudo de novo.

```animacao
pintar-a-cerca-java
```

## Três papéis

**Um passo, repetido até acabar**

```fluxo
ler alguns -> tratar cada um -> gravar todos juntos -> anotar onde parou
```

O fornecedor mandou uma planilha com nove produtos, e há um erro no meio:

```csv precos.csv
café,500
bolo,800
suco,700
pão,300
torta,1200
leite,450
queijo,DOIS REAIS
mel,1500
chá,400
```

```java src/main/java/cantina/Importacao.java
package cantina;

import javax.sql.DataSource;
import org.springframework.batch.core.job.*;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.infrastructure.item.database.JdbcBatchItemWriter;
import org.springframework.batch.infrastructure.item.database.builder.JdbcBatchItemWriterBuilder;
import org.springframework.batch.infrastructure.item.file.FlatFileItemReader;
import org.springframework.batch.infrastructure.item.file.builder.FlatFileItemReaderBuilder;
import org.springframework.context.annotation.*;
import org.springframework.core.io.FileSystemResource;

record Linha(String nome, String preco) { }
record Produto(String nome, int centavos) { }

@Configuration
class Importacao {

    @Bean
    FlatFileItemReader<Linha> ler() {
        return new FlatFileItemReaderBuilder<Linha>().name("planilha")
            .resource(new FileSystemResource("precos.csv"))
            .delimited().names("nome", "preco").targetType(Linha.class).build();
    }

    static Produto tratar(Linha l) {
        System.out.println(">   tratando " + l.nome());
        return new Produto(l.nome(), Integer.parseInt(l.preco()));
    }

    @Bean
    JdbcBatchItemWriter<Produto> gravar(DataSource banco) {
        return new JdbcBatchItemWriterBuilder<Produto>().dataSource(banco)
            .sql("insert into produto (nome, centavos) values (:nome, :centavos)").beanMapped().build();
    }

    @Bean
    Step importar(JobRepository anotacoes, FlatFileItemReader<Linha> ler, JdbcBatchItemWriter<Produto> gravar) {
        return new StepBuilder("importar", anotacoes)
            .<Linha, Produto>chunk(3)
            .reader(ler).processor(Importacao::tratar).writer(gravar)
            .build();
    }

    @Bean
    Job importarPrecos(JobRepository anotacoes, Step importar) {
        return new JobBuilder("importarPrecos", anotacoes).start(importar).build();
    }
}
```

O `chunk(3)` é o tamanho do pedaço. O **Job** é o trabalho inteiro, e o **Step**, cada etapa dele. O Boot roda o Job ao abrir o programa.

## Choveu

```text saída
>   tratando café
>   tratando bolo
>   tratando suco
>   tratando pão
>   tratando torta
>   tratando leite
>   tratando queijo
> FAILED, com 6 produtos no banco
```

Os dois primeiros pedaços, seis produtos, ficaram **gravados**. O terceiro foi desfeito inteiro. Corrigimos a linha do queijo na planilha e rodamos **o mesmo comando** outra vez:

```text saída
>   tratando queijo
>   tratando mel
>   tratando chá
> COMPLETED, com 9 produtos no banco
```

Ele começou no **queijo**. Ninguém disse para pular os seis primeiros: o Batch olhou as anotações, em tabelas que ele mesmo cria, chamadas `batch_...`.

## O mesmo trabalho?

O que identifica um trabalho são os seus **parâmetros**. Rodar com `mes=2027-01` duas vezes é repetir o mesmo, e, se ele já terminou bem, o Batch **recusa**. É uma proteção contra fechar o mês em dobro.

## Uma linha ruim não para tudo

Se uma linha errada em cem mil não deve parar a importação:

```java
.faultTolerant()
.skip(NumberFormatException.class)
.skipLimit(50)
```

Até cinquenta são puladas. Anote **quais**, com um `SkipListener`, e mande a lista para alguém. Pular em silêncio é perder dados com educação.

## Preciso disso?

| Situação | Ferramenta |
| --- | --- |
| Mil linhas, uma vez por dia | Um `@Scheduled` e um `for` |
| Um comando SQL resolve | O comando SQL |
| Milhões de linhas, várias etapas, tem que continuar de onde parou | **Spring Batch** |
| Chega o tempo todo, um por um | Uma [fila](/conceitos/rabbitmq-com-spring) |

- [ ] O tamanho do pedaço foi medido, e não chutado
- [ ] Rodar de novo não duplica nada
- [ ] Linhas puladas ficam registradas
- [ ] Alguém é avisado quando o trabalho falha

> [!nao] O Batch mudou de casa
>
> Na versão 6, as classes de ler e gravar passaram para `org.springframework.batch.infrastructure.item`, e o `chunk` não pede mais o gerente de transações. Exemplos antigos não compilam direto.

> [!atencao] Ler tudo antes
>
> `findAll()` como leitor traz a tabela inteira para a memória, e o pedaço de 3 não ajuda em nada. Use um leitor que caminha pelo banco, como o `JdbcCursorItemReader`.
