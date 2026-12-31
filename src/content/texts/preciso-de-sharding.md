> [!definicao]
>
> O sharding resolve três limites: **disco** que não cabe em uma máquina, **memória** que não segura os dados quentes e **gravações** demais para um primário. Fora desses casos, ele só acrescenta trabalho.

> [!analogia] Mudar de casa por causa da bagunça
>
> A casa está cheia. Antes de comprar outra, dá para **jogar fora** o que ninguém usa, **organizar os armários** e pôr uma **estante mais alta**. Duas casas significam duas contas de luz, duas faxinas e a chave que está sempre **na outra**.

```animacao
mudar-ou-arrumar-mongodb
```

## As cinco saídas antes

| Tente | Costuma resolver |
| --- | --- |
| 1. Os [índices certos](/conceitos/regra-esr) | Buscas lentas, processador no alto |
| 2. Rever a modelagem | Fichas gigantes, junções demais |
| 3. [Arquivar](/conceitos/padrao-arquivo-morto) o que é velho | Disco e memória |
| 4. Cache para o que se repete | Leituras demais |
| 5. Uma máquina maior | Quase tudo, por alguns anos |

A quinta parece pouco elegante. Mas trocar de máquina é uma [manutenção em rodízio](/conceitos/manutencao-sem-parar-no-mongodb), de uma tarde. O sharding muda como você modela, consulta, copia e monitora **para sempre**.

## Os sinais de verdade

```ramos
O que está no limite?
O disco passa de alguns terabytes, e a cópia de segurança leva o dia todo -> Sharding
Os dados quentes não cabem na maior máquina que dá para pagar -> Sharding
O primário está no máximo só com gravações, já otimizadas -> Sharding
A lei exige dados em países diferentes -> Sharding com zonas
Só as leituras estão no limite -> Índices, cache, secundários. Não sharding
```

## Contas

Um exemplo de um replica set comum, com máquinas de 64 GB de memória:

- Mil gravações por segundo, de 1 KB cada, dão **86 GB por dia** antes da compressão.
- Em um ano, 31 TB. Aí não cabe: ou arquiva, ou fragmenta.
- Com arquivo após 90 dias, 7,7 TB, e comprimido pode cair para um terço disso.

A mesma aplicação "precisa" ou "não precisa" de sharding conforme a resposta a uma pergunta: **por quanto tempo guardar?**

## Prepare sem fragmentar

Dá para deixar a porta aberta desde hoje, sem custo:

1. Ponha o `clienteId` em toda ficha e em todo filtro.
2. Evite depender de índices únicos em outros campos: em uma coleção dividida, o único precisa **começar pela chave**.
3. Não use contadores globais.

Com isso, no dia em que precisar, a mudança é só do banco, e não do código inteiro.

## Se decidir que sim

Comece com **dois** shards, e não com dez. Fragmente **uma** coleção. Ensaie com uma cópia dos dados. E, no Atlas, compare o preço: um cluster fragmentado pequeno custa pelo menos o dobro de um replica set igual.

> [!nao] "Vamos começar com sharding para já estar pronto"
>
> Você ainda não sabe quais serão as consultas, e a [shard key](/conceitos/shard-key) depende delas. Uma chave escolhida no escuro é pior do que nenhuma.

> [!atencao] Não espere o disco encher
>
> Fragmentar **copia dados**, e isso pede espaço e folga. Com o disco a 95%, não dá mais. Decida perto dos 60%.
