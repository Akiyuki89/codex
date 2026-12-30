> [!definicao]
>
> A **unidade** (*unit*) diz ao Grafana o que o número é: segundos, bytes, porcentagem. Ele então escreve de forma legível. O **limite** (*threshold*) é o valor a partir do qual a **cor** muda.

> [!analogia] O semáforo
>
> Vermelho, amarelo e verde funcionam porque **todo mundo combinou** o significado, e porque as luzes ficam sempre na **mesma posição**, o que ajuda quem não distingue as cores. Se a prefeitura pintasse os três de tons bonitos de azul, a avenida parava.

```animacao
semaforo-de-cores
```

## O mesmo número

A métrica diz `6528387159`. O painel mostra, conforme a unidade escolhida:

```text saída
nenhuma (none)        6528387159
short                 6.53 Bil
bytes (IEC)           6.08 GiB
bytes (SI)            6.53 GB
seconds (s)           207 years
Percent (0.0-1.0)     652838715900%
```

Só uma faz sentido para espaço em disco. As outras não dão erro: mostram bobagem com capricho.

## As trocas mais comuns

```text saída
0.0917 em Percent (0.0-1.0)   9.17%
0.0917 em Percent (0-100)     0.0917%
0.185 em seconds (s)          185 ms
5400 em seconds (s)           1.50 hours
0.185 em milliseconds (ms)    0.185 ms
6.18 em requests/sec          6.18 req/s
```

- **Porcentagem.** O Prometheus devolve partes de 0 a 1, então é quase sempre **Percent (0.0-1.0)**. Escolhendo a outra, 9% de erros aparecem como 0,09%, e ninguém se assusta.
- **Tempo.** As métricas vêm em segundos. Escolha **seconds**, e o próprio Grafana passa para milissegundos ou horas.
- **Bytes.** *IEC* conta de 1024 em 1024 e escreve GiB. *SI* conta de 1000 em 1000 e escreve GB. Use o mesmo na casa toda.

**Não divida na consulta** para “converter”. `métrica / 1e9` com unidade `short` perde a conversão automática e engana quem copiar.

## Decimais

O campo **Decimals** vazio deixa o Grafana decidir. Para porcentagens de disponibilidade, fixe em 2 ou 3: entre 99,9% e 99,95% há uma diferença enorme, que some no arredondamento.

## Limites

Em **Thresholds**, a primeira cor vale desde o começo, e cada linha seguinte diz “a partir daqui”:

```text
base   verde
0,80   laranja
0,95   vermelho
```

Para coisas em que **menos é pior**, como disco livre, inverta: a base é vermelha, laranja a partir de 10%, verde a partir de 25%.

No Time series, os limites só aparecem se você ligar **Show thresholds**. *As lines* desenha um risco horizontal, e essa linha vale muito: mostra **quanto falta** para o problema.

**O limite da cor e o do alerta devem ser o mesmo.** Painel vermelho sem aviso, ou aviso com painel verde, faz as pessoas desconfiarem dos dois.

## Trocar números por palavras

**Value mappings** transforma o valor em texto:

| Valor | Mostra | Cor |
| --- | --- | --- |
| `1` | no ar | verde |
| `0` | fora | vermelho |
| *null* | sem dados | cinza |

A última linha é esquecida por quase todos. **Sem dados não é zero**, e merece uma cor própria.

## Cor com significado

- **Verde, laranja e vermelho** só para bom, atenção e ruim.
- **Uma série, sempre a mesma cor.** Se “erros” é vermelho em um quadro, é em todos.
- **O resto, neutro.** A cor chama a atenção porque o vizinho não tem.

Cerca de 1 em cada 12 homens e 1 em cada 200 mulheres têm dificuldade com algumas cores, em geral vermelho e verde. Acrescente sempre outra pista: um texto, uma posição, um ícone. E teste com a página em **tons de cinza**: ainda dá para entender?

> [!nao] Tudo verde o tempo todo
>
> Um painel que nunca mudou de cor em um ano pode ter o limite errado. Procure no histórico o último incidente e veja se ele teria ficado vermelho.

> [!atencao] Defina o vazio
>
> Em **No value**, escreva o que aparece quando a consulta não devolve nada. Para contagem de erros, `0` pode ser certo. Para “servidores no ar”, escreva `sem dados`.
