> [!definicao]
>
> Em um projeto Spring comum há **três camadas**: *controller* recebe, *service* decide, *repository* guarda. A **arquitetura limpa** usa quase as mesmas peças e muda **uma seta**: o banco passa a depender das regras.

> [!analogia] A casa de um cômodo só
>
> No começo, um cômodo: cama, fogão e mesa juntos. Dá para morar. Chega um filho, e você levanta uma **parede** entre a cozinha e o quarto. Melhorou. Anos depois, quer trocar o encanamento e descobre que o cano passa **por dentro da parede do quarto**. A casa tinha cômodos separados, e continuava amarrada. Arquitetura é decidir por onde passam os canos.

```animacao
casa-de-um-comodo-java
```

## Três fases da mesma casa

**1. Um cômodo.** O controlador faz tudo: lê a requisição, faz a conta, grava. Ótimo para um protótipo.

**2. Paredes.** O jeito que quase todo tutorial ensina:

**Três camadas**

```fluxo
Controller
Service
Repository
Banco
```

**3. Canos por fora.** As mesmas peças, e a última seta ao contrário:

**Arquitetura limpa**

```fluxo
Controller
Caso de uso e domínio (com a interface Pedidos)
PedidosNoPostgres (aponta para a interface)
```

## Onde aperta

Nas três camadas, o `Service` conhece o repositório, que conhece a tabela. A dependência desce até o **banco**, e ele vira o centro do sistema. Sinais de que isso começou a doer:

| Sinal | Por quê |
| --- | --- |
| A entidade tem `@Entity`, `@JsonIgnore` e `@NotBlank` | Uma classe serve a três chefes |
| Mudou uma coluna, mudou a resposta da API | Os canos passam pelo quarto |
| O `PedidoService` tem mil linhas | Cabe tudo nele, então vai tudo para ele |
| Todo teste sobe o Spring | A regra não vive sozinha |
| A entidade só tem `get` e `set` | As regras fugiram para o service |

O último tem nome: **modelo anêmico**. O objeto guarda dados e não sabe nada sobre eles.

```java Anemico.java
static class PedidoAnemico { String situacao = "ABERTO"; int total; }

static class Pedido {
    private String situacao = "ABERTO";
    private final int total;
    Pedido(int total) { this.total = total; }
    void fechar() {
        if (total == 0) throw new IllegalStateException("vazio não fecha");
        situacao = "FECHADO";
    }
    String situacao() { return situacao; }
}

void main() {
    var a = new PedidoAnemico();
    a.situacao = "FECHADO";                         // ninguém impediu
    IO.println("anêmico: " + a.situacao + ", total " + a.total);

    var p = new Pedido(0);
    try { p.fechar(); } catch (IllegalStateException e) { IO.println("com regra: " + e.getMessage()); }
    IO.println("com regra: " + p.situacao());
}
```

Rodando com `java Anemico.java`:

```text saída
anêmico: FECHADO, total 0
com regra: vazio não fecha
com regra: ABERTO
```

No primeiro, a regra “vazio não fecha” precisa ser **lembrada** em cada service. No segundo, ela não tem como ser esquecida.

## O que muda de nome

| Três camadas | Limpa | Mudou o quê? |
| --- | --- | --- |
| `PedidoController` | Adaptador de entrada | Quase nada |
| `PedidoService` | Vários casos de uso | Um por ação |
| `@Entity Pedido` | `Pedido` e uma entidade só do banco | Dividiu em duas |
| `PedidoRepository` | A porta `Pedidos` e o adaptador | A interface mudou de lado |

## Preciso chegar à fase 3?

Não. Três camadas bem cuidadas servem a **muita** coisa. Dê os passos que resolvem a sua dor, nesta ordem:

1. Tire as regras do service e ponha **na entidade**
2. Não devolva a entidade na API: use [DTOs](/conceitos/dtos-e-mapstruct)
3. Quebre o service grande em casos de uso
4. Só então, se ainda doer, separe a entidade do banco

- [ ] O controlador não tem regra nem SQL
- [ ] A entidade protege as próprias regras
- [ ] A resposta da API não é a tabela
- [ ] Sei qual dor cada passo resolve

> [!nao] MVC não é a mesma coisa
>
> O MVC separa a **tela** (*view*), o controle e o modelo. Ele fala só da parte da frente. Você pode ter MVC na borda e arquitetura limpa atrás.

> [!atencao] Trocar só os nomes
>
> Chamar `PedidoService` de `PedidoUseCase`, com as mesmas mil linhas e o mesmo `JpaRepository`, é pintar a parede com o cano dentro.
