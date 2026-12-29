> [!definicao]
>
> O princípio da **inversão de dependência** diz que a parte importante do sistema, as **regras**, não deve depender dos **detalhes**, como o banco ou o e-mail. As regras definem uma interface, e os detalhes se encaixam nela.

> [!analogia] A noiva e os fornecedores
>
> A noiva escreve: “preciso de um bolo para 80 pessoas, às 19 h”. Várias confeitarias podem atender. Se uma fechar, vem outra, e o casamento é o **mesmo**. Agora imagine o contrário: a festa inteira marcada em torno do horário, do salão e do cardápio **da confeitaria**. Ela fecha, e não há mais casamento. Quem escreve o pedido manda.

```animacao
noiva-e-fornecedores-java
```

## Presa à confeitaria

```java
class FecharPedido {
    private final EmailDoFornecedorX email = new EmailDoFornecedorX("smtp.exemplo", 587);

    void fechar(int numero) {
        email.enviarMensagemHtml("cozinha", "<b>" + numero + "</b>");
    }
}
```

A regra “ao fechar, avise a cozinha” sabe o nome da empresa, a porta e que se escreve em HTML. Não dá para testar sem mandar e-mail de verdade.

## A regra escreve o pedido

```java Invertido.java
// ---- as regras ----
interface Avisos { void avisar(String quem, String texto); }

class FecharPedido {
    private final Avisos avisos;
    FecharPedido(Avisos avisos) { this.avisos = avisos; }

    void fechar(int numero) { avisos.avisar("cozinha", "pedido " + numero + " fechado"); }
}

// ---- os detalhes ----
class PorEmail implements Avisos {
    public void avisar(String quem, String texto) { IO.println("[e-mail para " + quem + "] <b>" + texto + "</b>"); }
}

class PorSino implements Avisos {
    public void avisar(String quem, String texto) { IO.println("[sino] " + texto.toUpperCase()); }
}

// ---- a montagem ----
void main() {
    new FecharPedido(new PorEmail()).fechar(41);
    new FecharPedido(new PorSino()).fechar(42);

    var anotados = new ArrayList<String>();
    new FecharPedido((quem, texto) -> anotados.add(texto)).fechar(43);
    IO.println("no teste: " + anotados);
}
```

Rodando com `java Invertido.java`:

```text saída
[e-mail para cozinha] <b>pedido 41 fechado</b>
[sino] PEDIDO 42 FECHADO
no teste: [pedido 43 fechado]
```

O `FecharPedido` foi escrito **uma** vez e funcionou com três fornecedores.

## O que foi invertido?

A **seta**. Antes, a regra apontava para o e-mail. Agora, o e-mail aponta para a regra, porque cumpre uma promessa que **mora com ela**.

**Quem depende de quem**

```fluxo
FecharPedido (regra)
Avisos (promessa, junto da regra)
PorEmail (detalhe, aponta para a promessa)
```

O detalhe importante é o **lugar** da interface: no pacote das regras, com palavras das regras. `Avisos.avisar`, e não `ClienteSmtp.enviarMensagemHtml`. Se a promessa usa palavras do fornecedor, só trocou de nome.

## Três nomes parecidos

| Nome | O que é |
| --- | --- |
| **Inversão** de dependência | Uma ideia de projeto: as regras não dependem dos detalhes |
| **Injeção** de dependência | Uma técnica: receber pronto, pelo construtor |
| [Inversão de **controle**](/conceitos/inversao-de-controle-no-spring) | Outra pessoa monta os objetos: o Spring |

Dá para ter injeção sem inversão: receber no construtor um `EmailDoFornecedorX` já pronto ainda deixa a regra presa a ele.

## Quando inverter

| Inverta | Deixe como está |
| --- | --- |
| Banco, fila, e-mail, pagamento | `String`, `List`, `BigDecimal` |
| O relógio e o sorteio, para testar | Um `record` do próprio domínio |
| Um serviço de outra empresa | Uma classe sua que só faz contas |

Um projeto pequeno, com uma tela e uma tabela, talvez não precise de nenhuma. A inversão custa um arquivo e um pulo a mais para ler. Pague quando houver o que ganhar.

- [ ] As regras não importam nada de banco nem de web
- [ ] A interface mora no pacote de quem usa
- [ ] Os nomes dela são do negócio
- [ ] Consigo testar a regra sem Spring

> [!nao] A semente
>
> Leve esta ideia para o sistema inteiro, e você terá a **arquitetura limpa**, que é o assunto do próximo módulo.

> [!atencao] Detalhe vazando pela fresta
>
> Se `Avisos` declara `throws SQLException`, ou devolve um `ResultSet`, o detalhe entrou pela porta dos fundos.
