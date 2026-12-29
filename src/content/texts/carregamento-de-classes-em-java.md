> [!definicao]
>
> **Carregar uma classe** é achar o arquivo `.class`, conferir se ele está em ordem e deixá-lo pronto na memória. Quem faz isso é um objeto chamado **ClassLoader**, o carregador de classes.

> [!analogia] Pergunte primeiro para a avó
>
> A Bia quer a receita do bolo. Ela pergunta à mãe. A mãe, antes de abrir o próprio caderno, pergunta à **avó**. Se a avó tem, vale a dela. Se não tem, a mãe procura no seu. E só então a Bia olha no caderninho dela. Ninguém procura a receita **antes** de alguém querer bolo. E, uma vez achada, ela fica na bancada: não se procura de novo.

```animacao
pergunte-para-a-avo-java
```

## Só quando precisa

Um bloco `static { }` roda no momento em que a classe fica pronta. Serve de sininho para a gente ver a hora:

```java Preguica.java
class Forno {
    static { IO.println("  (a classe Forno ficou pronta)"); }
    static void ligar() { IO.println("  forno ligado"); }
}

void main() {
    IO.println("o programa começou");
    IO.println("vou usar o forno:");
    Forno.ligar();
    IO.println("de novo:");
    Forno.ligar();
}
```

Rodando com `java Preguica.java`:

```text saída
o programa começou
vou usar o forno:
  (a classe Forno ficou pronta)
  forno ligado
de novo:
  forno ligado
```

A classe não veio no começo. Veio no **primeiro uso**, e uma vez só. Por isso um programa enorme consegue abrir sem ler tudo o que tem.

## Os três passos

**Do arquivo até o uso**

```fluxo
carregar: ler o .class -> ligar: conferir e preparar -> iniciar: rodar o static -> pronta para uso
```

Na etapa de ligar, a JVM **confere** o arquivo. Um `.class` estragado, ou montado para fazer algo proibido, é recusado ali.

## Quem busca

Há três carregadores, um acima do outro:

```java Quem.java
void main() {
    IO.println("String:     " + String.class.getClassLoader());
    IO.println("Connection: " + java.sql.Connection.class.getClassLoader().getName());
    IO.println("a minha:    " + getClass().getClassLoader().getName());
}
```

Rodando com `java Quem.java`:

```text saída
String:     null
Connection: platform
a minha:    app
```

| Carregador | Traz |
| --- | --- |
| *bootstrap* (aparece como `null`) | O coração do Java: `String`, `List` |
| `platform` | O resto do JDK, como o de banco de dados |
| `app` | O seu código e as bibliotecas |

O pedido **sobe** antes de descer. Assim ninguém consegue pôr uma `String` falsa no seu projeto e enganar o programa: a verdadeira é achada primeiro.

## Onde ele procura

O carregador `app` olha nos lugares da lista chamada **classpath**. Você a passa com `-cp`, e o Maven a monta sozinho:

```bash
java -cp "programa.jar:libs/*" cantina.Main
```

No Windows, o separador é `;` no lugar de `:`.

## Os dois erros parecidos

Vamos compilar um programa e depois **apagar** uma das classes, como em uma entrega incompleta:

```java Falta.java
class Forno {
    static void ligar() { IO.println("ligado"); }
}

void main() {
    IO.println("abri normalmente");
    Forno.ligar();
}
```

Rodando com `java Falta.java`:

```text saída
abri normalmente
Exception in thread "main" java.lang.NoClassDefFoundError: Falta$Forno
	at Falta.main(Falta.java:7)
Caused by: java.lang.ClassNotFoundException: Falta$Forno
	... 1 more
```

| Erro | O que aconteceu |
| --- | --- |
| `NoClassDefFoundError` | Existia ao compilar e **sumiu** ao rodar |
| `ClassNotFoundException` | Alguém pediu a classe **pelo nome, em texto**, e ela não está lá |
| `NoSuchMethodError` | A classe está lá, mas é de **outra versão** |

Nos três, o seu código está certo. O problema está no que foi empacotado. Repare também que o programa **abriu**: a falta só apareceu na hora do uso.

- [ ] A biblioteca está no `.jar`, ou na lista do classpath
- [ ] Só há **uma** versão dela (`mvn dependency:tree`)
- [ ] A versão que roda é a mesma da compilação

> [!nao] Ver quem veio de onde
>
> `java -Xlog:class+load` lista cada classe carregada e o arquivo de origem. É o jeito mais rápido de descobrir que a biblioteca veio de um `.jar` que você nem sabia que estava lá.

> [!atencao] Static que pode falhar
>
> Se o bloco `static` lança um erro, o primeiro uso recebe `ExceptionInInitializerError`, e **todos os seguintes** recebem `NoClassDefFoundError`. Procure o primeiro erro do log. Os outros só confundem.
