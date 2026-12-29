> [!definicao]
>
> As **travas** evitam que duas pessoas, mexendo no mesmo dado, apaguem o trabalho uma da outra. A **otimista** deixa todos trabalharem e confere **no fim**. A **pessimista** faz o segundo **esperar** desde o começo.

> [!analogia] O cartaz da turma
>
> A Bia e o Rui tiram, cada um, uma **cópia** do cartaz para melhorar em casa. O original tem um número no canto: versão 3. A Bia volta primeiro. É a 3 que ela copiou? É. Troca, e agora é a **4**. O Rui chega depois com uma cópia da 3. “Mudou enquanto você estava fora. Olhe a nova e faça de novo.” O jeito pessimista é outro: só existe **uma caneta**. Quem pegou, edita. O resto espera.

```animacao
cartaz-da-turma-java
```

## O que acontece sem nada

1. Ana e Eva abrem o produto, que tem 10 unidades
2. Ana vende 2 e grava **8**
3. Eva vende 3 e grava **7**

Vendemos 5, e o estoque diz 7. A venda da Ana sumiu. Ninguém viu erro algum. Isso se chama **atualização perdida**.

## Otimista: uma linha

```java Produto.java
import jakarta.persistence.*;

@Entity
class Produto {
    @Id private Long id;
    private int estoque;

    @Version
    private int versao;

    protected Produto() { }
    void vender(int quantos) { estoque -= quantos; }
    int estoque() { return estoque; }
}
```

```java Duas.java
import jakarta.persistence.*;

void main() {
    try (var fabrica = Banco.abrir(Produto.class);
         var ana = fabrica.createEntityManager();
         var eva = fabrica.createEntityManager()) {

        ana.getTransaction().begin();
        eva.getTransaction().begin();
        ana.find(Produto.class, 1L).vender(2);
        eva.find(Produto.class, 1L).vender(3);

        ana.getTransaction().commit();
        IO.println("ana gravou");
        try {
            eva.getTransaction().commit();
        } catch (RollbackException e) {
            IO.println("eva: " + e.getCause().getClass().getSimpleName());
        }
    }
}
```

Rodando com `java Duas.java`:

```text saída
Hibernate: select p1_0.id,p1_0.estoque,p1_0.versao from Produto p1_0 where p1_0.id=?
Hibernate: select p1_0.id,p1_0.estoque,p1_0.versao from Produto p1_0 where p1_0.id=?
Hibernate: update Produto set estoque=?,versao=? where id=? and versao=?
ana gravou
Hibernate: update Produto set estoque=?,versao=? where id=? and versao=?
eva: OptimisticLockException
```

Olhe o final do `update`: `where id=? and versao=?`. Ele só muda a linha **se a versão ainda for a que eu li**. A da Eva não achou ninguém, zero linhas mudaram, e o Hibernate avisou.

## E a Eva?

Duas saídas, conforme o caso:

**Tentar de novo sozinho**, quando a operação ainda faz sentido. “Tirar 3 do estoque” faz: busque de novo e repita.

```java Repetir.java
import jakarta.persistence.*;

void vender(EntityManagerFactory fabrica, int quantos) {
    for (int tentativa = 1; tentativa <= 3; tentativa++) {
        try {
            fabrica.runInTransaction(em -> em.find(Produto.class, 1L).vender(quantos));
            return;
        } catch (RollbackException | OptimisticLockException e) {
            IO.println("mudou, vou tentar de novo");
        }
    }
    throw new IllegalStateException("muita gente mexendo, tente mais tarde");
}

void main() {
    try (var fabrica = Banco.abrir(Map.of("hibernate.show_sql", "false"), Produto.class)) {
        vender(fabrica, 3);
        IO.println("estoque: " + fabrica.<Integer>callInTransaction(em -> em.find(Produto.class, 1L).estoque()));
    }
}
```

Rodando com `java Repetir.java`:

```text saída
estoque: 5
```

**Mostrar para a pessoa**, quando ela escreveu algo. “A Ana mudou este texto enquanto você editava” e as duas versões na tela.

## Pessimista: segurar

```java
Produto p = em.find(Produto.class, 1L, LockModeType.PESSIMISTIC_WRITE);
```

O SQL ganha um `for update` (ou `for no key update`), e qualquer outra transação que peça a mesma linha com trava **espera** até o seu `commit`.

| | Otimista | Pessimista |
| --- | --- | --- |
| Conflito é | Raro | Frequente |
| Custo sem conflito | Quase nenhum | Uma trava no banco |
| Quando há conflito | Alguém refaz | Alguém espera |
| Risco | Refazer muitas vezes | Fila longa e impasse |
| Serve para a tela aberta por 10 minutos | **Sim** | Não |

Sempre ponha um prazo na espera, com `jakarta.persistence.lock.timeout`. E pegue as travas na mesma ordem.

## Sem trava nenhuma

Para uma conta simples, deixe o banco fazer em um passo:

```sql
update produto set estoque = estoque - 3 where id = 1 and estoque >= 3;
```

Mudou uma linha, vendeu. Mudou zero, não havia. É a solução mais simples e rápida quando a regra cabe em uma linha.

- [ ] Toda entidade que duas pessoas editam tem `@Version`
- [ ] A versão vai para a tela e **volta** com o formulário
- [ ] Quem perde recebe uma mensagem clara

> [!nao] Pela web
>
> Entre abrir a tela e salvar, a transação já acabou. Mande o número da versão escondido no formulário e compare na volta. Sem isso, o `@Version` só protege dentro do servidor.

> [!atencao] Um synchronized no método
>
> Só vale dentro de **um** programa. Com duas cópias do servidor, cada uma tem a sua trava, e as duas gravam. Quem é comum às duas é o banco.
