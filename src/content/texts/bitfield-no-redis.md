> [!definicao]
>
> **BITFIELD** é um comando que divide uma string em **casinhas de números**, cada uma com a quantidade de **bits** que você escolher. Um número de 0 a 15 cabe em 4 bits. Guardá-lo como chave comum gastaria centenas.

> [!analogia] A caixa de ovos
>
> Guardar cada ovo em uma caixa de sapatos ocupa a cozinha inteira. O Beto usa uma **caixa de ovos**: casinhas do tamanho certo, uma ao lado da outra. Para achar o terceiro, conta as casinhas. Só há um cuidado: **um abacate não entra** na casinha do ovo.

```animacao
caixa-de-ovos-redis
```

## Dizer o tamanho e a posição

| Escrita | Quer dizer | Vai de |
| --- | --- | --- |
| `u4` | 4 bits, sem negativo | 0 a 15 |
| `u8` | 8 bits, sem negativo | 0 a 255 |
| `i8` | 8 bits, com negativo | -128 a 127 |
| `u16` | 16 bits, sem negativo | 0 a 65.535 |

`u` vem de *unsigned*, sem sinal; `i`, de *integer*, com sinal. A posição com `#` conta **casinhas**: `#0` é a primeira, `#1` a segunda.

## Estoque de três mesas em uma chave

```text conversa
> BITFIELD lugares SET u8 #0 10 SET u8 #1 4 SET u8 #2 15
1) (integer) 0
2) (integer) 0
3) (integer) 0
> BITFIELD lugares GET u8 #0 GET u8 #1 GET u8 #2
1) (integer) 10
2) (integer) 4
3) (integer) 15
> BITFIELD lugares INCRBY u8 #1 2
1) (integer) 6
> STRLEN lugares
(integer) 3
```

O `SET` devolve o valor **anterior** de cada casa, por isso os zeros. Três números ocuparam **3 bytes**.

## E se passar do limite?

`u8` vai até 255. Somar além disso tem três respostas possíveis, escolhidas com `OVERFLOW`:

```text conversa
> BITFIELD n INCRBY u8 #0 10
1) (integer) 4
> BITFIELD n OVERFLOW SAT INCRBY u8 #0 10
1) (integer) 255
> BITFIELD n OVERFLOW FAIL INCRBY u8 #0 10
1) (nil)
```

| Modo | O que faz | Na caixa de ovos |
| --- | --- | --- |
| `WRAP` (padrão) | Dá a volta e recomeça do zero | O contador zera, como o de um carro |
| `SAT` | Para no máximo | A casa fica cheia |
| `FAIL` | Não muda e devolve `(nil)` | "Não cabe" |

O padrão surpreende: 250 mais 10 virou **4**. Para contadores, prefira `SAT` ou `FAIL`.

## Quanto se economiza

Mil mesas, com até 255 lugares cada, de dois jeitos:

```text conversa
> EVAL "for i=0,999 do redis.call('SET','mesa:'..i,i%200) redis.call('BITFIELD','todas','SET','u8','#'..i,i%200) end return 1" 0
(integer) 1
> EVAL "local t=0 for i=0,999 do t=t+redis.call('MEMORY','USAGE','mesa:'..i) end return t" 0
(integer) 26890
> MEMORY USAGE todas
(integer) 1048
```

De dezenas de milhares de bytes para pouco mais de mil.

## Quando usar

```ramos
Os seus números são…
Pequenos, muitos e com posição em sequência -> BITFIELD
Poucos, com nomes diferentes -> Hash
Só sim ou não -> Bitmap
Grandes ou com casas decimais -> String com INCRBY
```

Há uma versão só de leitura, `BITFIELD_RO`, que pode rodar em réplicas.

> [!atencao] Não há etiqueta nas casas
>
> A chave não guarda o que cada casinha significa. Se um programa lê `u8` e outro lê `u16`, os dois veem números errados, sem aviso. Escreva o formato em um lugar só do código e não mude sem migrar os dados.
