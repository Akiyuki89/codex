> [!definicao]
>
> Nesta prática, juntamos as peças do módulo em uma aplicação **completa** e acrescentamos uma regra nova, para ver quantos arquivos mudam.

> [!analogia] A banda no dia do show
>
> Cada um ensaiou a sua parte: a bateria, o baixo, a voz. Hoje tocam **juntos**. Ninguém toca o instrumento do outro. O baixista entra quando a bateria marca, e só precisa ouvir, e não saber tocar bateria. Quando o público pede uma música nova, combinam o tom em um minuto. Isso só é possível porque cada um sabe **exatamente** o que é seu.

```animacao
banda-no-dia-do-show-java
```

## O projeto

```arvore
cantina/
  dominio/
    Dinheiro.java
    Item.java
    Pedido.java
    RegraQuebrada.java
  aplicacao/
    AbrirPedido.java
    FecharPedido.java
    Pedidos.java
    Avisos.java
    PedidoNaoEncontrado.java
  adaptador/
    web/PedidoController.java
    web/Erros.java
    banco/PedidosNoPostgres.java
    memoria/PedidosEmMemoria.java
  config/
    Montagem.java
```

Os arquivos apareceram ao longo do módulo. Se você está montando o seu, a ordem que mais ajuda é **de dentro para fora**:

1. `Dinheiro`, `Item` e `Pedido`, com testes. Só Java
2. `Pedidos` e `Avisos`, as portas
3. `AbrirPedido` e `FecharPedido`, testados com `PedidosEmMemoria`
4. `PedidosNoPostgres`, com o contrato
5. `PedidoController` e `Erros`
6. `Montagem`

No passo 3, a cantina já **funciona**, e você ainda não escolheu o banco.

A montagem e os erros, que faltavam por inteiro:

```java src/main/java/cantina/config/Montagem.java
package cantina.config;

import cantina.aplicacao.*;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.*;

@Configuration
class Montagem {
    @Bean AbrirPedido abrirPedido(Pedidos pedidos) { return new AbrirPedido(pedidos); }
    @Bean FecharPedido fecharPedido(Pedidos pedidos, Avisos avisos) { return new FecharPedido(pedidos, avisos); }
    @Bean Avisos avisos() { return LoggerFactory.getLogger("cozinha")::info; }
}
```

```java src/main/java/cantina/adaptador/web/Erros.java
package cantina.adaptador.web;

import cantina.aplicacao.PedidoNaoEncontrado;
import cantina.dominio.RegraQuebrada;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
class Erros extends ResponseEntityExceptionHandler {
    @ExceptionHandler
    ProblemDetail naoAchou(PedidoNaoEncontrado e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage()); }

    @ExceptionHandler
    ProblemDetail regra(RegraQuebrada e) { return ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_CONTENT, e.getMessage()); }
}
```

```text saída
abrir:   {"numero":41}
fechar:  {"numero":41,"total":"R$ 28,50"}
de novo: {"detail":"o pedido 41 já foi fechado","status":422,"title":"Unprocessable Content"}
nenhum:  {"detail":"não existe o pedido 99","status":404,"title":"Not Found"}
INFO cozinha : preparar o pedido 41, de Bia
```

## A Lia pede uma regra

> “Pedido de **cem reais ou mais** ganha 10% de desconto. E quero ver o desconto no recibo.”

Antes de abrir o editor, diga em voz alta **onde** entra cada parte:

| Parte do pedido | Onde |
| --- | --- |
| Cem reais, 10% | `Pedido`: é regra |
| Fazer a conta | `Dinheiro`: é conta |
| Mostrar no recibo | `Recibo`, no caso de uso, e a resposta da web |
| O banco | **Nada**: dá para calcular |

## A mudança

```java
// Pedido
private static final Dinheiro MINIMO_COM_DESCONTO = new Dinheiro(100_00);

public Dinheiro desconto() {
    return total().centavos() >= MINIMO_COM_DESCONTO.centavos() ? total().porcento(10) : Dinheiro.ZERO;
}

// Dinheiro
public Dinheiro porcento(int p)       { return new Dinheiro(Math.multiplyExact(centavos, p) / 100); }
public Dinheiro menos(Dinheiro outro) { return new Dinheiro(centavos - outro.centavos); }

// FecharPedido
public record Recibo(int numero, Dinheiro total, Dinheiro desconto, Dinheiro aPagar) { }
```

```text saída
mudou: adaptador/web/PedidoController.java
mudou: aplicacao/FecharPedido.java
mudou: dominio/Dinheiro.java
mudou: dominio/Pedido.java
linhas novas: 12

{"numero":41,"total":"R$ 99,99","desconto":"R$ 0,00","aPagar":"R$ 99,99"}
{"numero":42,"total":"R$ 100,00","desconto":"R$ 10,00","aPagar":"R$ 90,00"}
```

Quatro arquivos, e um motivo para cada um. O banco, a montagem, os erros e o `AbrirPedido` nem foram abertos. O teste da regra é uma linha, e roda sem nada ligado:

```java
assertThat(pedidoDe(100_00).desconto()).isEqualTo(new Dinheiro(10_00));
assertThat(pedidoDe(99_99).desconto()).isEqualTo(Dinheiro.ZERO);
```

## Agora você

1. Crie `CancelarPedido`. Pedido fechado pode ser cancelado? Pergunte antes de escrever
2. Faça um relatório de vendas do dia, **sem** passar pelo domínio. Por que aqui está certo?
3. O desconto mudou para 12% só em dezembro. Onde entra a data, sem `LocalDate.now()` no domínio?
4. Se o desconto precisar ficar **gravado**, porque a regra muda no futuro, o que muda?
5. Ponha as quatro regras do [ArchUnit](/conceitos/proteger-camadas-com-archunit) e tente quebrá-las

A pergunta 4 é a mais importante. O recibo de um pedido antigo não pode mudar quando a regra muda. Dados que já aconteceram são **fatos**, e fatos se guardam.

- [ ] Comecei pelo domínio
- [ ] O caso de uso foi testado antes de existir banco
- [ ] A regra nova entrou em um lugar só
- [ ] Sei explicar por que cada arquivo existe

> [!nao] E em uma equipe?
>
> Uma pessoa pode fazer o banco, e outra, a web, ao mesmo tempo, assim que as portas estiverem combinadas. É um ganho que aparece cedo.

> [!atencao] Decorar o desenho
>
> Se você só lembrar de uma frase, que seja esta: **as regras não conhecem o resto**. Os nomes das pastas você inventa.
