> [!definicao]
>
> **Auditar** registros é guardar, junto com o dado, **quem** o criou ou mudou e **quando**. O Spring Data preenche esses campos sozinho. O **Hibernate Envers** vai além e guarda uma cópia de cada versão.

> [!analogia] O livro de visitas do museu
>
> Na saída, há um livro. Cada visitante escreve o nome e a data. Se dependesse da boa vontade, metade não assinaria. Por isso há um **segurança** ao lado, que anota por você. Meses depois, sumiu um quadro, e o livro responde quem esteve ali na terça. Mas ele diz *quem veio*, e não *como a sala estava*. Para isso, seria preciso uma **foto** por dia.

```animacao
livro-de-visitas-java
```

## Os quatro campos

```java src/main/java/cantina/Auditado.java
package cantina;

import jakarta.persistence.*;
import java.time.Instant;
import org.springframework.data.annotation.*;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
abstract class Auditado {
    @CreatedDate        @Column(updatable = false) Instant criadoEm;
    @CreatedBy          @Column(updatable = false) String criadoPor;
    @LastModifiedDate   Instant mudadoEm;
    @LastModifiedBy     String mudadoPor;
}
```

`@MappedSuperclass` diz: “isto não é uma tabela, e sim um pedaço que outras tabelas aproveitam”. O `updatable = false` garante que a criação nunca seja reescrita.

```java src/main/java/cantina/Produto.java
package cantina;

import jakarta.persistence.*;

@Entity
class Produto extends Auditado {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
    String nome;
    int centavos;

    protected Produto() { }
    Produto(String nome, int centavos) { this.nome = nome; this.centavos = centavos; }
}
```

## Quem é você?

O Spring sabe a hora, mas não sabe quem está usando. Você ensina:

```java src/main/java/cantina/Auditoria.java
package cantina;

import java.util.Optional;
import org.springframework.context.annotation.*;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@Configuration
@EnableJpaAuditing
class Auditoria {
    static final ThreadLocal<String> QUEM = new ThreadLocal<>();

    @Bean
    AuditorAware<String> quemEsta() {
        return () -> Optional.ofNullable(QUEM.get()).or(() -> Optional.of("sistema"));
    }
}
```

Em um projeto real, a resposta vem do Spring Security: `SecurityContextHolder.getContext().getAuthentication().getName()`. Aqui usamos uma variável, para o exemplo caber. O `"sistema"` cobre as tarefas da madrugada, quando não há ninguém.

```text saída
> a Bia cadastrou: 500, criado por bia, mudado por bia, no mesmo instante
> o Rui reajustou: 550, criado por bia, mudado por rui, mais tarde
> alguém mexeu direto no banco: 1, criado por bia, mudado por rui, mais tarde
```

As duas primeiras estão certas. A terceira é o **limite**: um comando direto no banco, ou uma consulta com `@Modifying`, não passa pelo Hibernate, e a auditoria nem ficou sabendo. O registro diz que o Rui pôs o preço em 1 centavo.

## Como era antes

Os quatro campos guardam só a **última** mudança. Se você precisa responder “qual era o preço em março?”, ponha o Envers:

```java
@Entity
@Audited
class Produto { ... }
```

Cada gravação passa a deixar uma linha em uma segunda tabela, `produto_aud`, com o número da revisão e o tipo da mudança. Com o `RevisionRepository` do Spring Data, você pergunta por elas.

| | Quatro campos | Envers | Log |
| --- | --- | --- | --- |
| Quem mudou por último | Sim | Sim | Talvez |
| Todas as versões | Não | **Sim** | Não |
| Custo por gravação | Quase nada | Uma linha a mais | Quase nada |
| Serve de prova | Pouco | Mais | Pouco |

## Se for por obrigação

Quando a lei ou um contrato pede a trilha, só isto não basta: quem tem acesso ao banco pode apagá-la. Mande uma cópia para um lugar em que **ninguém do sistema** consegue alterar. O artigo sobre [registro de auditoria](/conceitos/auditd) mostra a mesma ideia no Linux.

- [ ] Toda tabela importante tem os quatro campos
- [ ] A hora é gravada como `Instant`, em UTC
- [ ] Tarefas automáticas aparecem com um nome próprio
- [ ] Sei quais comandos passam por fora
- [ ] Dados pessoais no histórico têm prazo para sair

> [!nao] O relógio nos testes
>
> `@EnableJpaAuditing(dateTimeProviderRef = "relogio")` permite trocar a hora por uma fixa e testar o que foi gravado.

> [!atencao] Preencher à mão
>
> `produto.setMudadoPor(usuario)` em cada serviço funciona até alguém esquecer. E alguém sempre esquece.
