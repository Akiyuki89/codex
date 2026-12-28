> [!definicao]
>
> Um **time** (*team*) é o dono dos recursos e da fatura. Cada pessoa entra nele com a **própria conta** e recebe um **papel** (*role*), que diz o que ela pode fazer.

> [!analogia] Os crachás do evento
>
> Num festival, o crachá **dourado** abre tudo. O da **cozinha** abre a cozinha. O do **caixa** só chega ao dinheiro. O do **visitante** olha e não toca. Ninguém divide crachá: se um some, cancela-se só aquele.

```animacao
crachas-do-festival-digitalocean
```

## Os seis papéis prontos

| Papel | Recursos | Fatura | Configuração do time |
| --- | --- | --- | --- |
| ***Owner*** (dono) | Tudo | Tudo | Tudo |
| ***Member*** (membro) | Tudo | Nada | Só vê |
| ***Modifier*** (modificador) | Tudo, **menos apagar** | Nada | Só vê |
| ***Resource viewer*** | Só vê | Nada | Só vê |
| ***Biller*** (financeiro) | Nada | Tudo | Nada |
| ***Billing viewer*** | Nada | Vê uma parte | Nada |

O *Modifier* é uma boa escolha para quem está aprendendo: cria e altera, e não apaga o banco sem querer.

## Papel personalizado

Se nenhum serve, crie um ***custom role*** e marque só as permissões necessárias. Elas têm a forma `recurso:ação`, como `droplet:create` ou `database:read`.

Três detalhes evitam surpresa:

- a permissão vale para **todos** os recursos daquele tipo no time. Não dá para dizer “só este Droplet”;
- quando surge um produto novo, os papéis prontos já o recebem, e os **personalizados não**;
- time, convite e papel só se gerenciam pelo **painel**. A API e o `doctl` não fazem isso.

## Um time ou vários?

| Situação | Sugestão |
| --- | --- |
| Projeto pessoal | Um time |
| Empresa com teste e produção | Dois times: errar num não alcança o outro |
| Agência com clientes | Um time por cliente, com a fatura separada |

Para juntar as contas, existe a ***organization***: ela fica **acima** dos times, soma tudo numa fatura e não custa nada. Atenção: a entrada de um time na organização é **permanente**.

## Quando alguém sai da empresa

- [ ] Remova a pessoa do time. Isso corta o painel e os tokens dela
- [ ] Tire a **chave SSH** dela de cada Droplet. A DigitalOcean **não** mexe dentro do servidor
- [ ] Troque as senhas de banco que ela conhecia
- [ ] Refaça os tokens que estavam em robôs criados por ela

> [!sim] Dois donos, sempre
>
> Com um *owner* só, um celular perdido tranca a empresa do lado de fora. Tenha dois, e poucos além disso.

> [!nao] Uma conta dividida por todos
>
> Com o mesmo login, o [histórico](/conceitos/auditoria-e-incidentes-na-digitalocean) mostra sempre a mesma pessoa. E trocar a senha derruba o time inteiro.

> [!atencao] O papel limita o token
>
> Um [token](/conceitos/tokens-da-digitalocean) nunca pode mais que o papel de quem o criou. Se o papel da pessoa encolher, os tokens dela encolhem junto. É por isso que o robô do deploy para de funcionar “sozinho” depois de uma mudança de cargo.
