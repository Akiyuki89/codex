> [!definicao]
>
> `synchronized` marca um trecho que só **uma thread por vez** pode executar. Para entrar, ela pega a **trava** de um objeto. Ao sair, devolve.

> [!analogia] O banheiro do posto
>
> O posto tem um banheiro e **uma chave** pendurada no balcão. Quem quer usar pega a chave. Quem chega depois espera ela voltar. Ninguém precisa combinar nada, a chave organiza. Só há duas regras: **todo mundo** usa a chave, e ninguém demora lá dentro lendo jornal.

```animacao
chave-do-posto-java
```

## Consertar o placar

```java Placar.java
class Placar {
    private final Object chave = new Object();
    private int pontos;

    void somar() {
        synchronized (chave) {
            pontos++;
        }
    }

    int pontos() {
        synchronized (chave) {
            return pontos;
        }
    }
}

void main() throws InterruptedException {
    var placar = new Placar();
    Runnable jogar = () -> { for (int i = 0; i < 100_000; i++) placar.somar(); };

    var bia = Thread.ofPlatform().start(jogar);
    var rui = Thread.ofPlatform().start(jogar);
    bia.join();
    rui.join();

    IO.println(placar.pontos());
}
```

Rodando com `java Placar.java`:

```text saída
200000
```

Sempre 200000, em qualquer máquina.

O que acontece no `synchronized (chave)`:

1. A thread tenta pegar a trava do objeto `chave`
2. Se está livre, entra. Se não, **espera**
3. Ao sair das chaves `{ }`, devolve a trava, **mesmo se houve exceção**

## Escrever no método

```java
synchronized void somar() { pontos++; }
```

É um atalho. A trava é o próprio objeto, `this`. Prefira a chave própria e privada: assim ninguém de fora pega a mesma trava por engano e segura a fila.

## Proteger o conjunto

A trava serve para manter **várias coisas combinando**. Uma venda mexe no estoque e no caixa:

```java
void vender(int centavos) {
    synchronized (chave) {
        if (estoque == 0) throw new IllegalStateException("acabou");
        estoque--;
        caixa += centavos;
    }
}
```

O “se tem” e o “pega” estão juntos, então ninguém entra no meio. E quem olhar o caixa e o estoque, **com a mesma chave**, nunca vê um atualizado e o outro não.

## As regras

| Regra | Por quê |
| --- | --- |
| Toda leitura e toda escrita do dado usam a **mesma** chave | Quem entra pela janela não vê a fila |
| A chave é `final` | Trocar a chave no meio é ter duas |
| Trecho curto | Os outros estão esperando |
| Nada de rede, banco ou `sleep` lá dentro | A fila inteira espera junto |
| Não use texto nem `Integer` como chave | O Java pode reaproveitar o mesmo objeto em outro lugar |

## Quanto custa

Pegar uma trava **livre** é muito rápido. O que custa é a **fila**. Se muitas threads disputam a mesma, o programa anda no passo de uma só. Nesse caso, veja se dá para dividir menos dados antes de procurar uma trava mais esperta.

- [ ] A chave é `private final`
- [ ] Nenhum acesso ao dado fica de fora
- [ ] O trecho protegido cabe em poucas linhas

> [!nao] Também garante que o outro veja
>
> Além da fila, a trava garante que a próxima thread enxergue o que a anterior escreveu. É por isso que até a **leitura** precisa dela.

> [!atencao] Proteger só quem escreve
>
> “Ler não estraga nada.” Estraga, sim: quem lê sem a chave pode ver um valor antigo, ou metade de uma mudança.
