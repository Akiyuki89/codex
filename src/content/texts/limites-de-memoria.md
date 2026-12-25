Por padrão, um container pode usar **toda** a memória da máquina.

```animacao
limite-de-memoria
```

```bash
docker run -d --memory 512m --memory-swap 512m --pids-limit 200 minha-api
```

```yaml compose.yaml
services:
  api:
    image: minha-api
    mem_limit: 512m
    memswap_limit: 512m
    pids_limit: 200
```

- **`--memory`:** o teto. Passou, o kernel mata.
- **`--memory-swap`:** memória **mais** swap. Igual ao primeiro, desliga o swap. Sem ele, o container ganha outro tanto de swap.
- **`--memory-reservation`:** um limite macio, que vale quando a máquina aperta.
- **`--pids-limit`:** o máximo de processos e threads.

## Foi memória?

```bash
docker inspect -f '{{.State.OOMKilled}}' api
docker stats --no-stream api
```

## No Node

O V8 controla só a **heap**. Buffers, código compilado e bibliotecas nativas ficam fora dela. Em um container de 512 MB, o Node 24 reserva por conta própria uns 260 MB para a heap.

```ramos
Container com 512 MB
Heap do V8: objetos e strings
Buffers: arquivos e rede
Nativo: sharp, bcrypt, TLS
```

```dockerfile
CMD ["node", "--max-old-space-size=384", "dist/main.js"]
```

> [!sim] Deixe a heap estourar antes do container
>
> Com a heap em uns 75% do limite, o vazamento vira um erro do Node, `heap out of memory`, com pilha de chamadas. Sem isso, você só tem um 137 mudo.

> [!nao] Aumentar o limite até parar de cair
>
> Se a memória só sobe, é vazamento, e o limite maior apenas adia. Olhe o gráfico: **escada** é vazamento, **serra** é o coletor de lixo trabalhando.
