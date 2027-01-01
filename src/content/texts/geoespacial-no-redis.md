> [!definicao]
>
> **Geoespacial** é o nome dado a dados com **lugar no mapa**. O Redis guarda pontos com **longitude** e **latitude**, os dois números que dizem onde algo está no planeta, e responde "**o que há por perto?**".

> [!analogia] O mapa de entregas com alfinetes
>
> Na parede há um **mapa da cidade**. Cada loja da rede é um alfinete com nome. Ligou um cliente da Rua das Flores? A Duda põe a ponta do **compasso** no endereço, abre três quilômetros e vê **quais alfinetes ficam dentro** do círculo.

```animacao
compasso-no-mapa-redis
```

## Colocar os alfinetes

**Longitude primeiro**, latitude depois. É o contrário do que os aplicativos de mapa costumam mostrar:

```text conversa
> GEOADD lojas -46.6333 -23.5505 "Centro"
(integer) 1
> GEOADD lojas -46.7050 -23.5210 "Lapa" -46.3336 -23.9608 "Santos"
(integer) 2
> GEODIST lojas "Centro" "Lapa" km
"8.0141"
> GEODIST lojas "Centro" "Santos" km
"54.8953"
> GEOPOS lojas "Centro"
1) 1) "-46.63330167531967"
   2) "-23.55050111416427"
```

A distância é em **linha reta**, como um pássaro voaria. Rua, rio e contramão não entram. Repare que a posição volta com uma diferença minúscula: o Redis arredonda para caber em um número só, e o erro é de menos de um metro.

## O que está perto?

```text conversa
> GEOSEARCH lojas FROMLONLAT -46.66 -23.55 BYRADIUS 10 km ASC WITHDIST
1) 1) "Centro"
   2) "2.7228"
2) 1) "Lapa"
   2) "5.6093"
> GEOSEARCH lojas FROMMEMBER "Centro" BYRADIUS 60 km ASC COUNT 2
1) "Centro"
2) "Lapa"
> GEOSEARCH lojas FROMLONLAT -46.66 -23.55 BYBOX 20 20 km ASC
1) "Centro"
2) "Lapa"
```

| Parte | Quer dizer |
| --- | --- |
| `FROMLONLAT` | A partir deste ponto do mapa |
| `FROMMEMBER` | A partir de um alfinete que já existe |
| `BYRADIUS 10 km` | Um círculo de 10 km de raio |
| `BYBOX 20 20 km` | Um retângulo de 20 por 20 km |
| `ASC` | Do mais perto para o mais longe |
| `COUNT 2` | Só os dois primeiros |
| `WITHDIST` | Traga também a distância |

## Guardar o resultado

```text conversa
> GEOSEARCHSTORE perto lojas FROMLONLAT -46.66 -23.55 BYRADIUS 10 km STOREDIST
(integer) 2
> ZRANGE perto 0 -1 WITHSCORES
1) "Centro"
2) "2.722792113502081"
3) "Lapa"
4) "5.609294128000905"
```

Com `STOREDIST`, os pontos do resultado são a **distância**. Pronto para paginar.

## Por dentro, um sorted set

```text conversa
> TYPE lojas
zset
> ZREM lojas "Lapa"
(integer) 1
> ZRANGE lojas 0 -1
1) "Centro"
> GEOHASH lojas "Centro"
1) "6gyf4bf8mk0"
```

O Redis mistura latitude e longitude em **um número só**, chamado *geohash*, e usa como pontuação. Lugares próximos ganham números próximos. Por isso não existe `GEODEL`: apaga-se com `ZREM`.

## Limites

- Latitudes muito perto dos polos, acima de 85 graus, não são aceitas.
- Só há pontos. Para áreas desenhadas, como "o bairro da Lapa", a busca do Redis tem o tipo `GEOSHAPE`.
- Um ponto só tem nome e lugar. O resto, como telefone e horário, fica em um hash com o mesmo nome.

> [!atencao] Dois números trocados levam ao mar
>
> Se a loja de São Paulo aparecer perto da Antártida, você trocou a ordem. São Paulo é longitude **-46** e latitude **-23**. O Redis não avisa: os dois são números válidos.
