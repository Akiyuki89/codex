> [!definicao]
>
> O **Online Archive** é um recurso do Atlas que tira da coleção as fichas antigas, as guarda em um armazenamento barato e permite consultar **as duas partes juntas**.

> [!analogia] Guarda-volumes
>
> As roupas de inverno saem do armário e vão para o galpão, com etiqueta de **ano e tipo**. O armário respira. Precisou do casaco? Está lá. Só que leva um pouco mais, e quem não pôs etiqueta procura em **todas** as caixas.

```animacao
roupas-de-inverno-mongodb
```

## Uma regra

```bash trecho
atlas clusters onlineArchives create --clusterName principal \
  --db loja --collection pedidos \
  --dateField em --archiveAfter 730 --partition em,cliente
```

Pedidos com mais de 730 dias, pelo campo `em`, vão para o arquivo. O trabalho roda aos poucos, de cinco em cinco minutos.

## Escolher as divisões

O `--partition` é a etiqueta das caixas. Cada consulta ao arquivo **paga pela quantidade lida**. Se a pergunta é "pedidos do cliente 7 em 2022", com `em` e `cliente` ele abre poucas caixas. Sem isso, abre todas.

## Consultar

O Atlas dá **três** endereços:

| Endereço | Enxerga |
| --- | --- |
| Do cluster | Só as fichas novas. Rápido |
| Do arquivo | Só as antigas |
| Dos dois | Tudo, na velocidade do mais lento |

Na tela "Meus pedidos", use o do cluster. No "ver pedidos antigos", o dos dois.

```ramos
Ele resolve o meu caso?
Histórico que quase ninguém abre -> Sim
Dado que pode ser apagado -> Não precisa: índice TTL
Precisa mudar fichas antigas -> Não. O arquivo é só leitura
Não uso o Atlas -> Padrão arquivo morto: outra coleção, ou arquivos em um balde
```

## Limites

- Não dá para **alterar** nem **apagar uma ficha** do arquivo.
- Busca de texto e busca vetorial não funcionam nele.
- No Atlas Infinite, em prévia, ainda não existe.

> [!nao] Dados pessoais no arquivo
>
> Um cliente pede para ser esquecido, e a ficha dele de 2021 está onde não se apaga **uma por uma**. Pense nisso **antes** de arquivar: guarde sem nome e sem CPF, ou use uma [chave por pessoa](/conceitos/criptografia-de-campo-no-cliente).

> [!atencao] O disco não encolhe
>
> Depois de arquivar, o espaço fica livre **dentro** do MongoDB. Para diminuir a fatura do disco, é preciso compactar e reduzir o tamanho contratado. O ganho imediato é outro: índices menores e memória para o que importa.
