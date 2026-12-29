> [!definicao]
>
> As duas deixam lacunas para outros preencherem. A **interface** é só o contrato: o que se **sabe fazer**. A **classe abstrata** é uma mãe incompleta: o que se **é**, com dados e código já prontos.

> [!analogia] A carteira e a família
>
> Ter **carteira de motorista** diz o que você sabe fazer. Dá para ter também a de mergulho e a de biblioteca: quantas quiser. Já a **família** é uma só. Dela você herdou o sobrenome, o nariz e a receita do bolo, sem pedir. Interface é a carteira. Classe abstrata é a família.

```animacao
carteira-e-familia-java
```

## Lado a lado

| | Interface | Classe abstrata |
| --- | --- | --- |
| Diz | O que **sabe fazer** | O que **é** |
| Quantas por classe | Várias | Uma |
| Atributos de objeto | Não | Sim |
| Construtor | Não | Sim |
| Métodos prontos | `default` | Quaisquer |
| Palavra | `implements` | `extends` |

Desde que o `default` surgiu, a fronteira ficou mais fina. O que sobrou de decisivo está em duas linhas: **atributos** e **quantas**.

## A decisão

**Qual das duas?**

```fluxo
Precisa guardar dados comuns? Classe abstrata
Classes sem parentesco vão usar? Interface
Alguém já tem outra mãe? Interface
Na dúvida? Interface
```

Por que a dúvida pende para a interface? Porque ela ocupa menos. Assinar um contrato não impede nada. Já gastar a única vaga de mãe, sim.

## As duas juntas

É comum: a interface para quem **usa**, e uma classe abstrata para ajudar quem **faz**.

```java Juntas.java
interface Entrega {
    int frete();
    String resumo();
}

abstract class EntregaComDistancia implements Entrega {
    protected final int quilometros;

    EntregaComDistancia(int quilometros) { this.quilometros = quilometros; }

    @Override
    public String resumo() { return quilometros + " km por R$ " + frete(); }
}

class Moto extends EntregaComDistancia {
    Moto(int km) { super(km); }
    public int frete() { return 2 * quilometros; }
}

class Bicicleta extends EntregaComDistancia {
    Bicicleta(int km) { super(km); }
    public int frete() { return quilometros; }
}

class Retirada implements Entrega {
    public int frete() { return 0; }
    public String resumo() { return "retirar no balcão"; }
}

void main() {
    Entrega[] opcoes = { new Moto(4), new Bicicleta(4), new Retirada() };
    for (Entrega e : opcoes) IO.println(e.resumo());
}
```

Rodando com `java Juntas.java`:

```text saída
4 km por R$ 8
4 km por R$ 4
retirar no balcão
```

`Moto` e `Bicicleta` dividem os quilômetros. `Retirada` não tem distância nenhuma, e por isso assina só o contrato, sem herdar algo que não lhe serve. O laço trata os três por igual.

O próprio Java faz assim: `List` é a interface, e `AbstractList` ajuda quem quer escrever uma lista nova.

## Exemplos para treinar

1. `Animal`, com nome e idade, em que cada um faz um som. **Abstrata**: há dados comuns
2. “Coisas que podem ser impressas”: nota, foto, contrato. **Interface**: não são parentes
3. Funcionário e aluno que recebem mensagens. **Interface** `Contatavel`

- [ ] Perguntei: “é um” ou “sabe fazer”?
- [ ] Só usei classe abstrata porque havia dados
- [ ] Quem usa depende da interface

> [!nao] Decorar uma tabela para entrevista
>
> A pergunta costuma vir. Responda com o porquê, “dados em comum” e “uma mãe só”, e dê um exemplo seu.

> [!atencao] Trocar depois custa
>
> Transformar uma classe abstrata em interface mexe em todas as filhas. O caminho contrário também. Vale gastar um minuto antes.
