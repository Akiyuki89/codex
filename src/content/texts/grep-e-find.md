`grep` procura **dentro** dos arquivos. `find` procura **os próprios** arquivos.

## Procurar texto com grep

```bash
grep "error" app.log          # linhas com a palavra
grep -i "error" app.log       # sem diferenciar maiúsculas
grep -v "health" access.log   # linhas que NÃO têm a palavra
grep -c "500" access.log      # quantas linhas
grep -C 3 "panic" app.log     # com 3 linhas antes e depois
grep -rn "TODO" src/          # na pasta toda, com número da linha
grep -E "error|warn" app.log  # expressão regular estendida
```

> [!sim] Mais rápido em projetos
>
> O **ripgrep** (`rg "TODO"`) faz o mesmo que o `grep -rn`, é bem mais rápido e ignora o que está no `.gitignore`. Precisa ser instalado.

## Procurar arquivos com find

```bash
find . -name "*.log"                 # pelo nome
find /var -type f -size +100M        # arquivos maiores que 100 MB
find . -mtime -1                     # alterados nas últimas 24 horas
find . -type d -name node_modules    # só pastas
find /etc -name "*.conf" 2>/dev/null # sem os erros de permissão
```

As aspas em `"*.log"` são necessárias. Sem elas, o shell troca o curinga antes de o `find` começar.

## Agir sobre o que encontrou

```bash
# para cada arquivo encontrado, aplica o comando
find . -name "*.sh" -exec chmod +x {} +

# passa a lista por um pipe, sem quebrar em nomes com espaço
find . -name "*.txt" -print0 | xargs -0 wc -l
```

O `xargs` transforma linhas em argumentos. O par `-print0` e `-0` separa os nomes por um byte nulo, e assim `meu arquivo.txt` não vira dois.

> [!atencao] Antes do -delete, veja a lista
>
> Rode primeiro sem o `-delete`. A posição também importa: `find . -delete -name "*.log"` apaga **tudo**, porque o filtro vem depois da ação.

## Ordenar e contar

```bash
sort nomes.txt          # ordem alfabética
sort -n numeros.txt     # ordem numérica
sort -h tamanhos.txt    # entende 10K, 2M e 1G
sort nomes.txt | uniq   # tira repetidos
wc -l nomes.txt         # conta linhas
```

O `uniq` só compara linhas **vizinhas**. Por isso ele quase sempre vem depois de um `sort`.

A receita mais útil do terminal junta tudo e mostra os valores que mais se repetem. Aqui, os IPs com mais requisições:

```bash
cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head
```

```fluxo
cut: separa a primeira coluna, o IP
sort: junta os iguais
uniq -c: conta cada grupo
sort -rn: põe o maior primeiro
head: mostra os 10 primeiros
```
