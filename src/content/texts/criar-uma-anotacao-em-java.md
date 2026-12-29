> [!definicao]
>
> Para criar uma anotação, usa-se **`@interface`**. Duas etiquetas acompanham: **`@Target`**, onde ela pode ser colada, e **`@Retention`**, até quando ela existe.

> [!analogia] A caneta que desbota
>
> A escola inventa um carimbo de presença na mão das crianças. Precisa decidir duas coisas: **onde** carimba, na mão e não na camiseta, e **quanto dura** a tinta. Se for tinta que some em um minuto, no portão de saída já não há nada para o porteiro ler. E um carimbo que **ninguém confere** é só uma mancha.

```animacao
carimbo-de-presenca-java
```

## Um conferidor de tamanho

Vamos criar `@Maximo`, que diz o tamanho máximo de um texto, e quem a confere.

```java Conferidor.java
import java.lang.annotation.*;

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.FIELD)
@interface Maximo {
    int value();
}

class Aluno {
    @Maximo(10) String nome;
    @Maximo(4) String turma;

    Aluno(String nome, String turma) {
        this.nome = nome;
        this.turma = turma;
    }
}

void conferir(Object objeto) throws IllegalAccessException {
    for (var campo : objeto.getClass().getDeclaredFields()) {
        Maximo maximo = campo.getAnnotation(Maximo.class);
        if (maximo == null) continue;

        String valor = (String) campo.get(objeto);
        if (valor.length() > maximo.value()) {
            IO.println(campo.getName() + " passa de " + maximo.value() + " letras: " + valor);
        }
    }
}

void main() throws IllegalAccessException {
    conferir(new Aluno("Bia", "5B"));
    conferir(new Aluno("Rui", "quinto ano B"));
}
```

Rodando com `java Conferidor.java`:

```text saída
turma passa de 4 letras: quinto ano B
```

Em três partes:

1. **A etiqueta**: `@interface Maximo`, com um valor. Chamar esse valor de `value` permite escrever `@Maximo(10)`, sem repetir o nome
2. **O uso**: colada nos atributos
3. **O leitor**: percorre os atributos do objeto, vê quem tem a etiqueta e confere

O leitor usa **reflexão**, que é o próximo artigo. Por ora, leia como “olhar o objeto por dentro”.

A Bia passou em silêncio, e a turma do Rui não. (Não estranhe o `throws`: é um aviso de erro possível, assunto do módulo de exceções.)

## Até quando a tinta dura

| `@Retention` | A etiqueta existe | Quem lê |
| --- | --- | --- |
| `SOURCE` | Só no texto do código | Compilador, IDE |
| `CLASS` | No arquivo compilado | Ferramentas que examinam o arquivo |
| `RUNTIME` | Com o programa rodando | O próprio programa |

O padrão, se você não disser nada, é `CLASS`. Aí o conferidor não encontra nada, não reclama e **aprova tudo**. Troque `RUNTIME` por `SOURCE` no exemplo e veja o silêncio.

## O lugar errado

```java Lugar.java
import java.lang.annotation.*;

@Target(ElementType.FIELD)
@interface Maximo { int value(); }

@Maximo(3)
class Aluno { }

void main() { }
```

Rodando com `java Lugar.java`:

```text saída
Lugar.java:6: error: annotation interface not applicable to this kind of declaration
@Maximo(3)
^
1 error
error: compilation failed
```

`@Target` transforma um engano em erro de compilação.

## Vale a pena?

Raramente, no dia a dia. Para validar, já existe pronto o `@Size`, da *Jakarta Validation*, que você usará com o Spring. Criar a sua faz sentido quando a **mesma** regra técnica se repete em dezenas de classes. Mas ter feito uma vez tira o mistério de todas as outras.

- [ ] Escolhi `@Retention` de propósito
- [ ] Limitei com `@Target`
- [ ] Existe um leitor, e testei que ele lê

> [!nao] Regra de negócio na etiqueta
>
> `@DescontoDeProfessor(10)` esconde a conta onde ninguém procura. Regra vai em código comum, com nome e teste.

> [!atencao] Valores permitidos
>
> Dentro da etiqueta só cabem números, textos, `boolean`, enums, classes, outras anotações e arrays deles. E tudo precisa ser conhecido ao compilar: nada de variável.
