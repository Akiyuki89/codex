> [!definicao]
>
> **@Transactional** faz o Spring abrir uma [transação](/conceitos/transacoes-em-java) antes do método e, no fim, **confirmar** se deu certo ou **desfazer** se saiu uma exceção.

> [!analogia] A mudança com um só caminhão
>
> Ou vai **tudo**, ou não vai nada. Ninguém quer dormir em uma casa com a cama e sem colchão. O motorista espera o último móvel, fecha a porta e só então dá a partida. Se o sofá não passar na escada, descarrega o resto, e nada mudou de lugar. A transação é a porta do caminhão. As armadilhas são os casos em que você acha que ela está fechada, e **não está**.

```animacao
caminhao-de-mudanca-java
```

## Os quatro casos

Vamos transferir pontos da Bia para o Rui, e quebrar no meio de quatro jeitos.

```java src/main/java/cantina/Pontos.java
package cantina;

import java.io.IOException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class Pontos {
    private final JdbcClient banco;
    Pontos(JdbcClient banco) { this.banco = banco; }

    private void tirarDaBia() { banco.sql("update pontos set total = total - 10 where nome = 'Bia'").update(); }

    @Transactional
    public void comExcecaoComum() {
        tirarDaBia();
        throw new IllegalStateException("caiu no meio");
    }

    @Transactional
    public void comExcecaoChecada() throws IOException {
        tirarDaBia();
        throw new IOException("caiu no meio");
    }

    public void chamadaDeDentro() { comExcecaoComum(); }

    @Transactional
    public void excecaoEngolida() {
        tirarDaBia();
        try { throw new IllegalStateException("caiu no meio"); }
        catch (IllegalStateException e) { /* deixa para lá */ }
    }

    public int daBia() { return banco.sql("select total from pontos where nome = 'Bia'").query(Integer.class).single(); }
    public void recomecar() { banco.sql("update pontos set total = 100").update(); }
}
```

A Bia começa cada prova com 100 pontos. Se a transação funcionar, ela **continua** com 100:

```text saída
> exceção comum: Bia tem 100, tudo desfeito
> exceção checada: Bia tem 90, PERDEU 10 PONTOS
> chamada de dentro: Bia tem 90, PERDEU 10 PONTOS
> exceção engolida: Bia tem 90, PERDEU 10 PONTOS
```

Só o primeiro caso funcionou, e nenhum dos outros deu aviso.

## 1. A exceção checada

Por padrão, o Spring desfaz com `RuntimeException` e `Error`. Exceções [checadas](/conceitos/checadas-e-nao-checadas-em-java), como `IOException`, **confirmam** a transação. Diga o contrário:

```java
@Transactional(rollbackFor = Exception.class)
```

Ou mude para o projeto inteiro, com `@EnableTransactionManagement(rollbackOn = RollbackOn.ALL_EXCEPTIONS)`. Se o seu código só lança exceções não checadas, o problema nem aparece.

## 2. A chamada de dentro

O `@Transactional` funciona pelo [embrulho](/conceitos/aspectos-no-spring) em volta do objeto. Um método que chama outro **da mesma classe** não passa por ele. Ponha a etiqueta no método que é chamado **de fora**, ou mude o outro de classe.

## 3. A exceção engolida

Para o Spring, o método terminou bem. Quem captura precisa relançar, ou não capturar ali. Trate o erro [em um lugar só](/conceitos/erros-padronizados-no-spring).

## 4. O que não é do banco

A transação não desfaz um e-mail enviado, um arquivo gravado ou uma cobrança em outra empresa. Pior: enquanto o seu método espera a rede, a **conexão com o banco fica presa**. Com dez conexões e uma API lenta, dez pessoas param o sistema.

```java
@Transactional
void fechar(Pedido p) {
    pedidos.save(p);
    pagamento.cobrar(p);     // 3 segundos segurando a conexão
}
```

Faça a parte de fora **antes** ou **depois**. O [outbox](/conceitos/outbox-no-spring) resolve o “depois” sem perder nada.

## Uma dentro da outra

Quando um método transacional chama outro, o que acontece?

| Propagação | Comportamento |
| --- | --- |
| `REQUIRED` (padrão) | Entra na que já existe, ou abre uma |
| `REQUIRES_NEW` | Abre outra, separada, e usa **mais uma conexão** |
| `MANDATORY` | Exige que já exista uma |
| `NEVER` | Reclama se existir |

Com `REQUIRED`, se o de dentro lança uma exceção, a transação inteira está condenada, **mesmo** que o de fora capture. No fim, aparece `UnexpectedRollbackException`.

## Só leitura

`@Transactional(readOnly = true)` nos métodos que só consultam poupa trabalho ao Hibernate, que deixa de vigiar os objetos.

- [ ] A etiqueta está no serviço, em método público chamado de fora
- [ ] Exceções checadas têm `rollbackFor`, ou não existem
- [ ] Nenhuma chamada de rede acontece dentro da transação
- [ ] Métodos de consulta são `readOnly`
- [ ] Há um teste que quebra no meio e confere o banco

> [!nao] No repositório já tem
>
> Os métodos do Spring Data já são transacionais, um por um. Isso não basta quando você precisa de **dois** deles juntos.

> [!atencao] @Transactional na classe inteira
>
> Parece prático. Mas inclui também os métodos que chamam outras empresas e os que só leem. Marque um por um, pensando.
