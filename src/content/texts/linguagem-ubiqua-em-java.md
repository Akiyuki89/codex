> [!definicao]
>
> **Linguagem ubíqua** é o conjunto de palavras combinado entre quem entende do negócio e quem escreve o código, usado **igual** nos dois lugares. “Ubíqua” quer dizer *em toda parte*. É o coração do **DDD** (*Domain-Driven Design*, projeto guiado pelo domínio).

> [!analogia] Os sinais dos mergulhadores
>
> Debaixo d’água, ninguém fala. Polegar para cima **não** é “tudo bem”: é “vamos **subir**”. Quem não combinou antes responde o sinal errado, e a dupla se separa a vinte metros de fundo. Por isso, antes de entrar no barco, repassam os sinais, todo mergulho, mesmo entre amigos antigos. Um projeto também é um lugar em que um “sim” mal entendido custa caro.

```animacao
sinais-dos-mergulhadores-java
```

## O telefone estragado

A Lia diz: “quem está no **fiado** não leva mais nada até **acertar**”. Veja onde isso foi parar:

```java
if (c.getStatus() == 3 && !c.isFlgLib()) throw new BusinessException("ERR_042");
```

O que é 3? Quem é `FlgLib`? Toda conversa agora exige um tradutor, e, em cada tradução, algo se perde. Se a Lia disser “o fiado do Rui não conta”, ninguém sabe em que linha mexer.

## As palavras dela

```java Fiado.java
static class Cliente {
    private final String nome;
    private final int limite;
    private int fiado;

    Cliente(String nome, int limite) { this.nome = nome; this.limite = limite; }

    void levarFiado(int centavos) {
        if (estaNoLimite()) throw new IllegalStateException(nome + " precisa acertar antes de levar mais");
        fiado += centavos;
    }

    void acertar() { fiado = 0; }

    boolean estaNoLimite() { return fiado >= limite; }
}

void main() {
    var rui = new Cliente("Rui", 2_000);
    rui.levarFiado(2_500);
    try { rui.levarFiado(300); } catch (IllegalStateException e) { IO.println(e.getMessage()); }
    rui.acertar();
    rui.levarFiado(300);
    IO.println("depois de acertar, levou");
}
```

Rodando com `java Fiado.java`:

```text saída
Rui precisa acertar antes de levar mais
depois de acertar, levou
```

Leia os métodos em voz alta para a Lia. Ela **entende**, e pode discordar: “espera, ele não levou 25 com limite de 20?”. Era uma regra que ninguém tinha perguntado: pode **passar** do limite uma vez? Você achou a dúvida lendo nomes.

## Como achar as palavras

- **Ouça e anote.** Que verbos aparecem? *Acertar, pendurar, fechar o caixa*
- **Desconfie dos sinônimos.** “Cliente”, “freguês” e “conta” são a mesma coisa? Às vezes, não são
- **Desconfie da palavra larga.** “Status”, “tipo”, “processar” escondem uma pergunta não feita
- **Conte uma história.** “A Bia chega, pede dois sucos...” Pare a cada palavra nova

Escreva um glossário curto:

| Palavra | Quer dizer | Não é |
| --- | --- | --- |
| Fiado | O que já levou e não pagou | Limite |
| Acertar | Pagar **tudo** o que deve | Pagar uma parte |
| Fechar o caixa | Conferir o dinheiro do dia | Fechar um pedido |

A terceira coluna é a mais útil.

## Em português ou em inglês?

Se a cantina fala português, `levarFiado` é mais fiel que `purchaseOnCredit`. A tradução é mais uma chance de errar, e “fiado” nem tem uma palavra exata. Muitas equipes usam inglês no técnico (`Repository`, `get`) e português no negócio. Escolha, escreva e siga.

## Quando a palavra muda

Seis meses depois, todos dizem “caderninho” no lugar de “fiado”. Mude o **código**. A IDE faz isso em um minuto. Se não mudar, em um ano há duas línguas de novo.

- [ ] A Lia entende os nomes das classes principais
- [ ] Há um glossário, com o que cada palavra **não** é
- [ ] Nenhum número solto representa uma situação
- [ ] Uma palavra nova na conversa vira uma mudança no código

> [!nao] DDD não é pasta
>
> Muita gente acha que DDD é ter `Entity`, `ValueObject` e `Aggregate`. Isso são ferramentas. A ideia é **conversar** até o código dizer o que o negócio diz.

> [!atencao] Uma língua para a empresa toda
>
> Tentar que todos os setores usem as mesmas palavras não dá certo. “Pedido” para o balcão e “pedido” para a compra são coisas diferentes. É o [próximo assunto](/conceitos/contextos-delimitados-em-java).
