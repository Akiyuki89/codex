> [!definicao]
>
> Cada servidor do grupo tem uma **prioridade** (o quanto ele deve ser o primário) e um **voto** (0 ou 1). Um **árbitro** é um servidor que só vota: não tem nenhuma ficha.

> [!analogia] Quem dirige na viagem
>
> Quatro amigos no carro. O que dirige melhor vai **ao volante** sempre que está acordado. Um não tem carteira: **nunca** dirige, mas opina no caminho. E há quem só esteja ali para **desempatar** a escolha da música, sem saber dirigir nem ler mapa.

```animacao
quem-dirige-na-viagem-mongodb
```

## Mudar a prioridade

```js mongosh
const c = rs.conf();
c.members[1].priority = 5
rs.reconfig(c).ok
```

O resultado:

```text resposta
5
1
```

O `mongo2` agora vale 5; os outros, 1. Em alguns segundos, ele pede a vez:

```bash
sleep 14
docker compose exec mongo1 mongosh --quiet --eval 'rs.status().members.map((m) => m.name + " " + m.stateStr)'
```

```text saída
[
  'mongo1:27017 SECONDARY',
  'mongo2:27017 PRIMARY',
  'mongo3:27017 SECONDARY'
]
```

Quando o `mongo2` cair e voltar, vai **reassumir**. Isso é bom se ele é a melhor máquina. Se são iguais, deixe todas em 1: cada troca é um pequeno buraco nas gravações.

## O que usar

| Situação | Ajuste |
| --- | --- |
| Três máquinas iguais, no mesmo lugar | Tudo igual a 1 |
| Uma em outra cidade, só por segurança | `priority: 0` nela |
| Máquina de relatórios | `priority: 0` e [oculta](/conceitos/membros-ocultos-e-com-atraso) |
| Mais de sete servidores | Os extras com `votes: 0` e `priority: 0` |

## O árbitro

Ele serve para ter número ímpar de votos pagando por uma máquina mínima: dois com dados e um que só vota. O problema aparece quando **um dos dois com dados cai**:

- A eleição funciona, e o grupo tem primário.
- Mas uma gravação com `w: "majority"` precisa de **dois** com dados. Só sobrou um. Ela **espera para sempre**, se você não pôs prazo.
- O servidor que ficou acumula histórico na memória, e fica lento.

```ramos
Preciso de um árbitro?
Dá para pagar três máquinas com dados -> Não use árbitro
Só há dinheiro para duas -> Pode, sabendo do risco acima
Já tenho três com dados -> Nunca. Vira número par
```

> [!nao] `rs.reconfig` com `force: true`
>
> O `force` aceita a mudança sem a maioria. Ele existe para um desastre, quando os outros servidores **não vão voltar**. Fora disso, pode criar dois grupos que não se entendem e apagar gravações.

> [!atencao] Uma mudança por vez
>
> Acrescente ou tire **um** votante de cada vez. O banco recusa duas mudanças de voto no mesmo comando, para nunca haver dúvida sobre quem é a maioria.
