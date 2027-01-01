> [!definicao]
>
> Três ordens que mexem na **chave inteira**, seja qual for o tipo dela. `RENAME` troca a etiqueta, `COPY` duplica e `UNLINK` apaga com a faxina deixada para depois.

> [!analogia] O cardápio de amanhã
>
> O Beto escreve o cardápio novo **em um quadro separado**, com calma. À meia-noite, ele só **troca as placas**: o quadro "rascunho" passa a se chamar "hoje". Ninguém vê o cardápio pela metade. O quadro velho, pesado, sai pelos fundos com o ajudante (`UNLINK`), sem parar o balcão.

```animacao
troca-de-placas-redis
```

## Trocar o nome

```text conversa
> SET cardapio:hoje "versao velha"
OK
> SET cardapio:rascunho "versao nova"
OK
> RENAME cardapio:rascunho cardapio:hoje
OK
> GET cardapio:hoje
"versao nova"
> EXISTS cardapio:rascunho
(integer) 0
```

O destino foi **substituído** em um passo só. É o truque clássico para refazer um cache grande: monte em outra chave e troque no fim.

Se não quer passar por cima:

```text conversa
> SET a 1
OK
> SET b 2
OK
> RENAMENX a b
(integer) 0
> RENAME nao-existe x
(error) ERR no such key
```

`0`: o nome `b` estava ocupado. E renomear algo que não existe é erro.

## Copiar

```text conversa
> SET cardapio:hoje "calabresa 42" EX 600
OK
> COPY cardapio:hoje cardapio:backup
(integer) 1
> COPY cardapio:hoje cardapio:backup
(integer) 0
> COPY cardapio:hoje cardapio:backup REPLACE
(integer) 1
> TTL cardapio:backup
(integer) 600
```

A segunda cópia respondeu `0`, porque o destino já existia. `REPLACE` autoriza passar por cima. O **prazo foi junto**.

As duas chaves são independentes. Mudar uma não muda a outra.

## Apagar sem travar

`DEL` e `UNLINK` dão o mesmo resultado para quem olha. A diferença é **quem faz a limpeza**:

| | `DEL` | `UNLINK` |
| --- | --- | --- |
| A chave some na hora | Sim | Sim |
| Devolver a memória | Na hora, na fila principal | Ao fundo, em outra thread |
| Chave pequena | Igual | Igual |
| Lista com milhões de itens | Segura todos | Não segura ninguém |

```text conversa
> COPY grande grande2
(integer) 1
> DEL grande
(integer) 1
> UNLINK grande2
(integer) 1
```

```bash
redis-cli INFO commandstats | grep -E 'copy|del|unlink' | cut -d, -f1,2
```

```text saída
cmdstat_unlink:calls=1,usec=24
cmdstat_del:calls=1,usec=11108
cmdstat_copy:calls=1,usec=46612
```

`usec` está em microssegundos. O `COPY` também aparece: duplicar 300 mil itens segura a fila, e para ele não há versão ao fundo.

## Apagar muitas de uma vez

Não existe "apague tudo que começa com". Junte o `SCAN`, que percorre aos poucos, com o `UNLINK`:

```bash
for i in 1 2 3; do redis-cli SET antigo:$i x > /dev/null; done
redis-cli --scan --pattern 'antigo:*' | xargs redis-cli UNLINK
```

```text saída
3
```

> [!atencao] RENAME também apaga
>
> Se o destino era uma lista com milhões de itens, o `RENAME` precisa limpá-la, e por padrão faz isso na fila principal. Antes, rode `UNLINK` no destino. E, no cluster, origem e destino precisam estar no mesmo nó.
