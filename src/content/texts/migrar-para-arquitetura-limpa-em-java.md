> [!definicao]
>
> **Migrar** é levar um sistema que já funciona, e está em uso, para outra organização, **em passos pequenos**. Cada passo vai para o ar sozinho, e em nenhum momento o sistema para.

> [!analogia] A estrada em obras
>
> Ninguém fecha a estrada por um ano para refazer o asfalto. Fecham **uma faixa**, por dois quilômetros. Os carros passam pela outra, devagar. Terminou? Abre, e a obra anda mais dois. Por meses, há asfalto novo e velho, lado a lado, e **todo mundo chega**. E, se acabar a verba no quilômetro dez, há dez quilômetros bons, e não um buraco de cem.

```animacao
estrada-em-obras-java
```

## O ponto de partida

```java
@Service
class PedidoService {                       // 900 linhas
    @Autowired PedidoRepository repo;
    @Autowired RabbitTemplate rabbit;

    @Transactional
    public PedidoEntity fechar(Integer id) {
        PedidoEntity p = repo.findById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
        if (p.getStatus().equals("F")) throw new ResponseStatusException(UNPROCESSABLE_CONTENT, "já fechado");
        if (p.getItens().isEmpty()) throw new ResponseStatusException(UNPROCESSABLE_CONTENT, "vazio");
        int total = 0;
        for (var i : p.getItens()) total += i.getQt() * i.getVl();
        p.setTotal(total);
        p.setStatus("F");
        repo.save(p);
        rabbit.convertAndSend("cozinha", "pedido " + id);
        return p;
    }
    // ... mais 40 métodos
}
```

## Passo 1: um teste por fora

Antes de tocar em qualquer coisa, um teste que usa a **API**, com o banco de verdade: fecha um pedido, confere a resposta e a linha na tabela. Ele não conhece nenhuma classe de dentro. Por isso, vai continuar valendo até o fim.

## Passo 2: a regra vai para a entidade

Ainda com `@Entity`, no mesmo lugar:

```java
public void fechar() {
    if (situacao == FECHADO) throw new RegraQuebrada("já foi fechado");
    if (itens.isEmpty()) throw new RegraQuebrada("pedido vazio");
    total = itens.stream().mapToInt(ItemEntity::total).sum();
    situacao = FECHADO;
}
```

O service passa a chamar `p.fechar()`. Apague o `setStatus`. O compilador mostra **quem mais** mudava a situação por conta própria. Costuma ser uma surpresa.

## Passo 3: um caso de uso

Copie só esse método para uma classe `FecharPedido`. O service antigo vira um repassador:

```java
public PedidoEntity fechar(Integer id) { return fecharPedido.executar(id); }
```

Quem chamava o service não percebe nada. Vá para o ar.

## Passo 4: as portas

`FecharPedido` ainda conhece `RabbitTemplate`. Crie `Avisos`, com um método, e um adaptador que o cumpre. Depois, `Pedidos`, com **só** os métodos que este caso usa. Agora dá para testá-lo com `new`.

## Passo 5: tirar a web de dentro

`ResponseStatusException` some do caso de uso, e a tradução vai para o `@RestControllerAdvice`. O controlador passa a chamar `FecharPedido` direto, e o repassador do passo 3 sai.

## Passo 6: separar do banco, se precisar

Só se a tabela estiver atrapalhando as regras. Muitas vezes, **não** está, e a migração acaba no 5.

**A ordem, em uma linha**

```fluxo
teste por fora
regra na entidade
caso de uso
portas
sem web dentro
separar do banco (talvez)
```

## O que se ganha em cada parada

| Parou no passo | Já tem |
| --- | --- |
| 1 | Coragem para mexer |
| 2 | A regra em um só lugar |
| 3 | O service diminuindo |
| 4 | Testes rápidos |
| 5 | O mesmo caso, chamado de qualquer porta |
| 6 | Banco e regras livres um do outro |

## Por qual função começar

Cruze duas perguntas: **muda muito?** e **tem regras?**

- Muda muito e tem regras: **comece aqui**
- Muda muito e não tem regras: deixe simples
- Não muda e tem regras: quando precisar mexer
- Nem uma, nem outra: nunca

## Não deixe voltar

Terminou `pedidos`? Ponha uma [regra do ArchUnit](/conceitos/proteger-camadas-com-archunit) só para esse pacote. O resto do sistema continua como está, sem reclamar.

E anote o combinado em meia página: “código novo de pedidos entra como caso de uso; o antigo muda quando for tocado”. Sem isso, em seis meses há **três** jeitos, e não dois.

- [ ] Existe um teste que não conhece as classes de dentro
- [ ] Cada passo foi para o ar sozinho
- [ ] Nenhum *branch* vive mais que alguns dias
- [ ] A equipe sabe onde vai o código novo

> [!nao] Migração não aparece
>
> Para quem usa, nada mudou. Combine com o pessoal do negócio, e encaixe os passos nas tarefas que já mexem ali. “Um trimestre só de arquitetura” quase sempre é cortado na metade.

> [!atencao] O branch de três meses
>
> Refazer tudo ao lado e juntar no fim parece organizado. Enquanto isso, o velho muda todo dia. No fim, juntar é outra migração.
