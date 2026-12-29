> [!definicao]
>
> O **sistema de módulos** (JPMS), no Java desde a versão 9, é um nível acima dos pacotes. Um **módulo** é um grupo de pacotes com um arquivo, o `module-info.java`, que diz o que ele **mostra** e do que **precisa**.

> [!analogia] A vitrine e o depósito
>
> Na loja, o cliente vê a **vitrine**. O **depósito**, com caixas abertas e contas da semana, fica atrás de uma porta. O dono pode reorganizar o depósito quando quiser, e nenhum cliente percebe. Sem módulos, a porta do depósito fica aberta: tudo o que é `public` qualquer um pega. O `module-info` fecha a porta e diz o que fica na vitrine.

```animacao
vitrine-e-deposito-java
```

## O que public não resolve

Imagine uma biblioteca com dois pacotes. `cantina.regras` é para todos. `cantina.regras.interno` é só de uso próprio. Para o primeiro usar o segundo, as classes internas precisam ser `public`. E, se são `public`, **qualquer um** usa. Um dia você muda uma delas e quebra quem não devia estar ali.

## Fechando a porta

```java src/cantina.regras/module-info.java
module cantina.regras {
    exports cantina.regras;
}
```

```java src/cantina.regras/cantina/regras/Desconto.java
package cantina.regras;

import cantina.regras.interno.Tabela;

public class Desconto {
    public static int aplicar(int centavos) {
        return centavos * (100 - Tabela.PERCENTUAL) / 100;
    }
}
```

```java src/cantina.regras/cantina/regras/interno/Tabela.java
package cantina.regras.interno;

public class Tabela {
    public static final int PERCENTUAL = 10;
}
```

O pacote `interno` não está em `exports`. Agora, o programa que usa as regras:

```java src/cantina.caixa/module-info.java
module cantina.caixa {
    requires cantina.regras;
}
```

```java src/cantina.caixa/cantina/caixa/Caixa.java
package cantina.caixa;

import cantina.regras.Desconto;

public class Caixa {
    void main() {
        IO.println("Pagar: " + Desconto.aplicar(6000));
    }
}
```

```bash
javac -d mods --module-source-path src $(find src -name "*.java")
java --module-path mods --module cantina.caixa/cantina.caixa.Caixa
```

```text saída
Pagar: 5400
```

E se o caixa tentar pegar a tabela interna?

```java src/cantina.caixa/cantina/caixa/Curioso.java
package cantina.caixa;

import cantina.regras.interno.Tabela;

class Curioso { }
```

Rodando com `java src/cantina.caixa/cantina/caixa/Curioso.java`:

```text saída
src/cantina.caixa/cantina/caixa/Curioso.java:3: error: package cantina.regras.interno is not visible
import cantina.regras.interno.Tabela;
                     ^
  (package cantina.regras.interno is declared in module cantina.regras, which does not export it)
1 error
```

A classe é `public` e mesmo assim está trancada. É essa a diferença.

## As palavras do module-info

| Palavra | Diz |
| --- | --- |
| `exports pacote` | Este pacote fica na vitrine |
| `requires modulo` | Preciso daquele módulo |
| `requires transitive modulo` | Preciso, e quem me usar também recebe |
| `opens pacote` | Pode olhar por [reflexão](/conceitos/reflexao-em-java). Frameworks pedem isso |

## O Java por dentro

O próprio Java é dividido assim. Os seus programas usam o `java.base` sem declarar. Outros, como o de banco de dados, são separados:

```text saída
java.base
java.desktop
java.logging
java.net.http
java.sql
java.xml
```

Isso permite montar um Java **só com o que o programa usa**, com a ferramenta `jlink`:

```bash
jlink --module-path mods --add-modules cantina.caixa --output meu-java
du -sh meu-java
```

```text saída
Java completo: 253M
Só o necessário: 56M
Pagar: 5400
```

O cliente nem precisa ter Java instalado. O programa leva o seu.

## Você precisa disso?

| Caso | Vale? |
| --- | --- |
| Sistema web comum com Spring | Quase nunca |
| Biblioteca que outros usam | Sim, protege o interior |
| Programa de computador ou linha de comando, com `jlink` | Sim |
| Está aprendendo | Saiba o que é e siga em frente |

Sem `module-info.java`, o seu código funciona como sempre funcionou. Aprender a **ler** um já ajuda, porque erros como `module java.base does not "opens" java.lang` aparecem em sistemas antigos que sobem de versão.

- [ ] Sei dizer o que é vitrine e o que é depósito no meu projeto
- [ ] Só exporto o que prometo manter

> [!nao] Módulo do Java e módulo do Maven
>
> São ideias diferentes com o mesmo nome. O do Maven divide a **montagem**. O do Java divide o que se **enxerga**, e continua valendo com o programa rodando. Dá para usar os dois, um ou nenhum.

> [!atencao] Abrir tudo para passar
>
> Na pressa, muita gente espalha `--add-opens` até o erro sumir. Cada um é uma porta de depósito aberta. Antes, veja se existe versão nova da biblioteca que reclama.
