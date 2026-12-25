> [!definicao]
>
> Um **descritor de arquivo** (FD) é o número que o kernel devolve quando um processo abre algo. Vale para arquivos, sockets, pipes e dispositivos.

É o que está por trás da frase "no Linux, tudo é um arquivo". Os três primeiros já vêm abertos: `0` entrada, `1` saída e `2` erro.

```bash
ls -l /proc/920/fd         # o que o processo 920 tem aberto
sudo ls /proc/920/fd | wc -l    # quantos
sudo lsof -p 920           # com mais detalhes
```

```text Resultado
0 -> /dev/null
1 -> 'socket:[150138]'
3 -> /opt/minha-api/dados.json
21 -> 'socket:[150200]'
```

## Too many open files

Cada processo tem um limite. Quando acaba, qualquer abertura falha com `EMFILE`: arquivos, conexões ao banco e novas requisições.

```bash
ulimit -n                               # limite deste shell
grep "open files" /proc/920/limits      # limite do processo 920
```

> [!atencao] ulimit não vale para serviços
>
> Mudar o `ulimit` no seu terminal não afeta um serviço do systemd. Lá, o limite é definido no arquivo da unit.

```ini sudo systemctl edit minha-api
[Service]
LimitNOFILE=65536
```

O padrão do systemd é 1.024 para o limite que vale de início. Alguns programas, como o Node.js, já o aumentam sozinhos até o máximo permitido.

## É limite baixo ou vazamento?

Antes de aumentar, veja se a quantidade para de crescer:

```bash
watch -n 5 'ls /proc/920/fd | wc -l'
```

### Estabiliza em um número alto

É uso normal, com muitas conexões. Aumente o limite.

### Cresce sem parar

É vazamento: alguém abre e não fecha. Aumentar o limite só adia a queda. O `lsof` mostra o que se repete.

---

## Arquivo apagado que ainda ocupa espaço

Apagar um arquivo tira o **nome**. Enquanto um processo o mantiver aberto, os dados continuam no disco.

```bash
sudo lsof +L1    # abertos e já apagados
```

É a explicação para "apaguei o log de 50 GB e o disco continua cheio". Reinicie ou recarregue o serviço para liberar o espaço.
