> [!definicao]
>
> **Repetir** (*repeat*) manda o Grafana desenhar o mesmo painel **uma vez para cada valor** de uma variável. Marcou três lojas, aparecem três quadros iguais, cada um com os dados da sua.

> [!analogia] O carimbo
>
> A professora faz **um** carimbo de estrela e carimba trinta cadernos. Se quiser uma estrela maior, muda o carimbo, e não os trinta cadernos.

```animacao
carimbo-de-estrela
```

## Antes de tudo, uma variável

A repetição precisa de uma variável com **Multi-value** ligado. Aqui, a `loja` do artigo sobre [variáveis](/conceitos/variaveis-em-dashboards).

## Repetir um painel

1. No editor do painel, em **Repeat options**, escolha a variável `loja` em *Repeat by variable*.
2. *Repeat direction*: **Horizontal**, lado a lado, ou **Vertical**, um embaixo do outro.
3. No horizontal, *Max per row* diz quantos cabem antes de quebrar a linha.
4. No título, escreva `Acessos em $loja`. Sem isso, as cópias têm todas o mesmo nome.

O painel é **um**, com esta consulta:

```promql
sum(rate(http_requests_total{instance=~"$loja"}[5m]))
```

E o que aparece na tela, com *All* escolhido:

```text saída
Acessos em loja-1    3.75 req/s
Acessos em loja-2    2.43 req/s
```

Dentro de cada cópia, `$loja` vale **um** nome só. Deixando marcada apenas a loja 2:

```text saída
Acessos em loja-2    2.43 req/s
```

## Repetir uma linha inteira

Se cada loja precisa de quatro quadros, repita a **linha** (*row*). Ponha os quatro dentro dela, abra as opções da linha e escolha a variável. Cada loja ganha um grupo com título próprio, que abre e fecha.

```text
▾ loja-1     [acessos] [erros] [demora] [forno]
▸ loja-2
▸ loja-3
```

Linhas fechadas não fazem consultas. Com muitas lojas, deixe-as fechadas ao salvar.

Nos dashboards novos, uma **aba** (*tab*) também pode se repetir.

## Editar

Só o **original**, o primeiro, é editável. As cópias são desenhadas na hora e nem existem no arquivo do dashboard. Mudou o original, mudam todas.

## O mesmo eixo em todos

Cada cópia escolhe sozinha a escala do eixo. A loja 1, com 400 acessos, e a loja 3, com 4, desenham curvas **da mesma altura**. Quem passa o olho conclui que são iguais.

Em *Standard options*, fixe **Min** e **Max**. Aí o tamanho do desenho volta a significar alguma coisa.

Se a diferença entre elas for enorme, o eixo fixo achata as pequenas. Nesse caso, compare **porcentagens**, que cabem todas entre 0 e 100.

## Quando não repetir

| Situação | Melhor |
| --- | --- |
| Comparar 3 lojas em uma medida | um gráfico com 3 linhas |
| Ver a forma da curva de cada uma | painéis repetidos |
| 40 servidores | tabela, ordenada pelo pior |
| Um servidor por vez, com detalhe | variável sem repetição |

Cada cópia faz as **suas** consultas. Um painel com 2 consultas, repetido 40 vezes, são 80 perguntas ao Prometheus a cada atualização. E ninguém lê 40 quadros.

> [!nao] Esquecer a variável na consulta
>
> Se a consulta não usa `$loja`, as cópias saem todas **iguais**, com o total em cada uma. O título diz “loja-1”, e o número é de todas.

> [!atencao] Ordem das cópias
>
> Elas seguem a ordem da lista da variável. Em **Sort**, use *Natural (asc)*, e `loja-10` vem depois de `loja-9`.
