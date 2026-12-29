> [!definicao]
>
> Esta **prática** junta o módulo em um projeto que roda: controladores, validação, erros padronizados, paginação e banco. São seis passos, e cada classe tem um trabalho só.

> [!analogia] A ficha no bolso do livro
>
> Antes do computador, cada livro tinha um **bolso** na contracapa com uma ficha. Para levar o livro, você assinava, e a ficha ficava na gaveta. Livro na estante, ficha dentro. Livro emprestado, ficha na gaveta. Era **impossível** emprestar o mesmo livro a duas pessoas: só havia uma ficha. Nosso banco vai fazer o papel da ficha.

```animacao
ficha-no-bolso-java
```

## O que a Eva pediu

1. Ver os livros, com busca pelo título, em páginas
2. Emprestar um livro a alguém
3. Receber de volta
4. **Um livro nunca pode estar com duas pessoas**

A quarta é a regra. As outras são telas.

## 1. O banco

```sql src/main/resources/db/migration/V1__biblioteca.sql
create table livro (
    id     bigint generated always as identity primary key,
    titulo text not null,
    autor  text not null
);
create table emprestimo (
    id        bigint generated always as identity primary key,
    livro_id  bigint not null references livro,
    leitor    text not null,
    saiu      date not null default current_date,
    voltou    date
);
create unique index uma_ficha_por_livro on emprestimo (livro_id) where voltou is null;

insert into livro (titulo, autor) values
    ('Dom Casmurro', 'Machado de Assis'),
    ('Vidas Secas', 'Graciliano Ramos'),
    ('A Hora da Estrela', 'Clarice Lispector'),
    ('Quarto de Despejo', 'Carolina Maria de Jesus');
```

O índice único vale **só** para os empréstimos que ainda não voltaram. É a ficha: uma por livro.

```yaml src/main/resources/application.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost/cantina
    username: lia
    password: ${BANCO_SENHA}
  threads:
    virtual:
      enabled: true
```

## 2. O que entra e o que sai

```java src/main/java/cantina/Dados.java
package cantina;

import jakarta.validation.constraints.*;
import java.util.List;

record Livro(long id, String titulo, String autor, boolean disponivel) { }
record NovoEmprestimo(@NotBlank(message = "diga quem está levando") @Size(max = 80) String leitor) { }
record Pagina<T>(List<T> itens, boolean temMais) { }
```

## 3. O acesso ao banco

```java src/main/java/cantina/Estante.java
package cantina;

import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class Estante {
    private static final String LIVRO = """
        select l.id, l.titulo, l.autor,
               not exists (select 1 from emprestimo e where e.livro_id = l.id and e.voltou is null) as disponivel
        from livro l""";
    private final JdbcClient banco;
    Estante(JdbcClient banco) { this.banco = banco; }

    List<Livro> buscar(String titulo, int pular, int quantos) {
        return banco.sql(LIVRO + " where l.titulo ilike '%' || ? || '%' order by l.titulo, l.id offset ? limit ?")
            .params(titulo, pular, quantos).query(Livro.class).list();
    }

    Optional<Livro> achar(long id) {
        return banco.sql(LIVRO + " where l.id = ?").param(id).query(Livro.class).optional();
    }

    void retirarFicha(long livro, String leitor) {
        banco.sql("insert into emprestimo (livro_id, leitor) values (?, ?)").params(livro, leitor).update();
    }

    boolean devolverFicha(long livro) {
        return banco.sql("update emprestimo set voltou = current_date where livro_id = ? and voltou is null")
            .param(livro).update() == 1;
    }
}
```

O **JdbcClient** é o JDBC sem a parte chata: abre, lê, converte em record e fecha. Os valores vão sempre nos `?`.

## 4. As regras

```java src/main/java/cantina/Biblioteca.java
package cantina;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

class LivroNaoExiste extends RuntimeException {
    LivroNaoExiste(long id) { super("não há livro com o código " + id); }
}
class LivroForaDaEstante extends RuntimeException {
    LivroForaDaEstante() { super("este livro já está com alguém"); }
}
class LivroNaoEstavaFora extends RuntimeException {
    LivroNaoEstavaFora() { super("este livro não estava emprestado"); }
}

@Service
class Biblioteca {
    private final Estante estante;
    Biblioteca(Estante estante) { this.estante = estante; }

    @Transactional(readOnly = true)
    public Pagina<Livro> procurar(String titulo, int pagina, int tamanho) {
        var achados = estante.buscar(titulo, pagina * tamanho, tamanho + 1);     // um a mais
        boolean temMais = achados.size() > tamanho;
        return new Pagina<>(temMais ? achados.subList(0, tamanho) : achados, temMais);
    }

    @Transactional
    public void emprestar(long livro, String leitor) {
        estante.achar(livro).orElseThrow(() -> new LivroNaoExiste(livro));
        try {
            estante.retirarFicha(livro, leitor);
        } catch (DuplicateKeyException e) {
            throw new LivroForaDaEstante();
        }
    }

    @Transactional
    public void devolver(long livro) {
        if (!estante.devolverFicha(livro)) throw new LivroNaoEstavaFora();
    }
}
```

Repare no `emprestar`: ele **não pergunta** se o livro está livre. Tenta pegar a ficha, e o banco diz não. Perguntar antes deixaria uma brecha entre a pergunta e a gravação.

## 5. A porta

```java src/main/java/cantina/LivroController.java
package cantina;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/livros")
class LivroController {
    private final Biblioteca biblioteca;
    LivroController(Biblioteca biblioteca) { this.biblioteca = biblioteca; }

    @GetMapping
    Pagina<Livro> listar(@RequestParam(defaultValue = "") String titulo,
                         @RequestParam(defaultValue = "0") @Min(0) @Max(1000) int pagina,
                         @RequestParam(defaultValue = "20") @Min(1) @Max(50) int tamanho) {
        return biblioteca.procurar(titulo, pagina, tamanho);
    }

    @PostMapping("/{id}/emprestimo")
    @ResponseStatus(HttpStatus.CREATED)
    void emprestar(@PathVariable long id, @Valid @RequestBody NovoEmprestimo novo) {
        biblioteca.emprestar(id, novo.leitor());
    }

    @DeleteMapping("/{id}/emprestimo")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void devolver(@PathVariable long id) { biblioteca.devolver(id); }
}
```

## 6. Os erros

```java src/main/java/cantina/Erros.java
package cantina;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
class Erros extends ResponseEntityExceptionHandler {
    @ExceptionHandler
    ProblemDetail a(LivroNaoExiste e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage()); }

    @ExceptionHandler({LivroForaDaEstante.class, LivroNaoEstavaFora.class})
    ProblemDetail b(RuntimeException e) { return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage()); }
}
```

## Funciona?

```text saída
- buscar 'da':
{"itens":[{"id":3,"titulo":"A Hora da Estrela","autor":"Clarice Lispector","disponivel":true}],"temMais":true}
- cinquenta pessoas querem o livro 3 ao mesmo tempo:
  201: 1 vez(es)
  409: 49 vez(es)
- o 3 está disponível?
"disponivel":false
- devolver, e devolver de novo:
 [204]
{"detail":"este livro não estava emprestado","status":409,"title":"Conflict"} [409]
- um livro que não existe:
{"detail":"não há livro com o código 99","status":404,"title":"Not Found"}
- página de tamanho 500:
  400
```

Cinquenta pedidos ao mesmo tempo, **um** 201 e quarenta e nove 409. A regra da Eva não depende de sorte.

## Agora você

1. Impeça que uma pessoa fique com mais de três livros. Cuidado: esta regra conta **várias** linhas, e o índice único não resolve sozinho. Volte a [travas](/conceitos/travas-otimista-e-pessimista-no-jpa)
2. Acrescente a data prevista de devolução e uma lista dos atrasados
3. Documente a API com [OpenAPI](/conceitos/openapi-no-spring)
4. Escreva um teste que faça os cinquenta pedidos, usando [Testcontainers](/conceitos/testcontainers-em-java)

- [ ] A regra principal está garantida pelo banco
- [ ] O controlador não tem nenhum `if`
- [ ] Todos os erros saem no mesmo formato
- [ ] Testei com muitos pedidos ao mesmo tempo

> [!nao] Onde está o Spring Data?
>
> De propósito, usamos SQL direto. O próximo módulo refaz essa camada com menos código, e você poderá comparar os dois.

> [!atencao] Um campo emprestado no livro
>
> `livro.emprestado = true` parece mais simples. Mas perde **quem** levou, **quando**, e toda a história. E dois pedidos ao mesmo tempo gravam `true` sem reclamar.
