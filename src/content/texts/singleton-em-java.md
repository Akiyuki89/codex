> [!definicao]
>
> **Singleton** é uma classe que só permite **um objeto** e o oferece a **qualquer parte** do programa, em geral por `getInstance()`.

> [!analogia] O caderno pendurado no corredor
>
> Um caderno só, pendurado em um barbante, para a escola inteira. Qualquer um escreve, qualquer um lê. No começo é ótimo. Um dia, a conta não fecha: alguém mudou um número. **Quem?** Pode ter sido qualquer pessoa. E, se a turma da tarde quer começar com folhas limpas, precisa lembrar de apagar o que a manhã escreveu. Ter **um** caderno não era o problema. Era estar no **corredor**.

```animacao
caderno-no-corredor-java
```

## O corredor

```java Corredor.java
static class Contador {
    private static final Contador UNICO = new Contador();
    private int senha;
    private Contador() { }
    static Contador getInstance() { return UNICO; }
    int proxima() { return ++senha; }
}

String atender(String cliente) { return cliente + ": senha " + Contador.getInstance().proxima(); }

void main() {
    IO.println("teste 1 espera a senha 1 -> " + atender("Bia"));
    IO.println("teste 2 espera a senha 1 -> " + atender("Rui"));
}
```

Rodando com `java Corredor.java`:

```text saída
teste 1 espera a senha 1 -> Bia: senha 1
teste 2 espera a senha 1 -> Rui: senha 2
```

O segundo teste está certo, e falhou. Sozinho, passaria. Depois do primeiro, não. E, olhando a assinatura `atender(String)`, ninguém desconfia de que há um contador lá dentro.

São três custos:

- **Escondido:** a dependência não aparece no construtor
- **Compartilhado:** o que um teste faz, o outro sente
- **Fixo:** não dá para trocar por um dublê

E, com muitas threads, aquele `++senha` ainda tem [condição de corrida](/conceitos/condicao-de-corrida-em-java).

## Um só, sem corredor

```java Recebido.java
class Contador {
    private int senha;
    synchronized int proxima() { return ++senha; }
}

class Atendimento {
    private final Contador contador;
    Atendimento(Contador contador) { this.contador = contador; }
    String atender(String cliente) { return cliente + ": senha " + contador.proxima(); }
}

void main() {
    var unico = new Contador();                      // criado uma vez, na montagem
    var balcao = new Atendimento(unico);
    var janela = new Atendimento(unico);
    IO.println(balcao.atender("Bia") + " | " + janela.atender("Rui"));

    IO.println("em outro teste: " + new Atendimento(new Contador()).atender("Eva"));
}
```

Rodando com `java Recebido.java`:

```text saída
Bia: senha 1 | Rui: senha 2
em outro teste: Eva: senha 1
```

O balcão e a janela usam o **mesmo** contador. E o teste cria o seu. A classe não obriga ninguém a nada: quem monta decide que é um só.

É exatamente o que o Spring faz. Todo [bean](/conceitos/escopo-dos-beans-no-spring) é único **por padrão**, e chega pelo construtor.

## Se precisar mesmo

Sem Spring, em uma biblioteca pequena, para algo que **não muda**:

```java
enum Relogio {
    UNICO;
    Instant agora() { return Instant.now(); }
}
```

O `enum` já é único, é criado uma vez só mesmo com várias threads, e resiste a truques de reflexão e de serialização. As versões com `if (x == null) synchronized ...` que aparecem em entrevistas são uma coleção de armadilhas.

## Quando não faz mal

| Caso | Tudo bem? |
| --- | --- |
| Constante, valor que não muda | Sim |
| Funções sem memória, como `Math.max` | Sim |
| `Logger` estático | Sim, por costume |
| Conexão com banco | Não |
| Configuração que muda | Não |
| Usuário atual | **Nunca**: um cliente vê os dados do outro |

- [ ] Nenhum estado que muda mora em `static`
- [ ] As dependências aparecem no construtor
- [ ] Os testes passam em qualquer ordem
- [ ] “Um só” é decidido na montagem

> [!nao] Um por programa
>
> Com três cópias do sistema no ar, há **três** “únicos”. Se a senha precisa ser única de verdade, ela mora no banco.

> [!atencao] A gaveta global
>
> `Contexto.getInstance().get("banco")` parece organizado e é o mesmo corredor, com gavetas. Qualquer um ainda pega qualquer coisa, sem avisar.
