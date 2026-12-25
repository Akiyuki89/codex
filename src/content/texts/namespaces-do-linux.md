> [!definicao]
>
> Um **namespace** muda o que um processo **enxerga**. Ele vê uma cópia própria de um recurso, como a lista de processos ou a rede, sem saber que existe mais.

```animacao
namespace-de-processos
```

## Os tipos

- **`pid`:** lista de processos própria, começando no PID 1.
- **`net`:** interfaces, rotas e portas próprias.
- **`mnt`:** montagens próprias.
- **`uts`:** nome de máquina próprio.
- **`ipc`:** comunicação entre processos separada.
- **`user`:** UIDs próprios. Root dentro, usuário comum fora.
- **`cgroup`:** visão própria dos limites.
- **`time`:** relógio de uptime próprio.

## Experimente

O `unshare` cria um namespace e roda um comando dentro dele.

```bash
sudo unshare --pid --fork --mount-proc ps -ef
```

```text Resultado
UID   PID  PPID  CMD
root    1     0  ps -ef
```

A máquina tem centenas de processos, mas o `ps` só vê a si mesmo, e acredita ser o PID 1.

```bash
# muda o nome só lá dentro
sudo unshare --uts sh -c 'hostname outro; hostname'   # outro
hostname                                              # o nome de sempre
```

## Uma rede só dele

```bash
sudo ip netns add lab
sudo ip netns exec lab ip -br a    # só o lo, e desligado
sudo ip netns exec lab ping -c1 1.1.1.1
# ping: connect: Network is unreachable
sudo ip netns del lab
```

Uma rede nova começa vazia. O Docker cria um par de interfaces virtuais (*veth*), como um cabo com uma ponta dentro e outra no host.

> [!sim] Investigar um contêiner sem ferramentas
>
> A imagem não tem `curl` nem `ss`? Entre só na **rede** dele, usando os programas do host: `sudo nsenter -t PID -n ss -tlnp`. O PID sai de `docker inspect -f '{{.State.Pid}}' nome`.

> [!atencao] Namespace não limita consumo
>
> Ele muda o que o processo vê, e não quanto ele gasta. Um processo isolado ainda pode usar toda a memória. Quem limita são os **cgroups**.
