> [!definicao]
>
> Um **cgroup** (*control group*) define **quanto** um grupo de processos pode usar de CPU, memória, disco e número de processos.

O systemd já coloca cada serviço em um cgroup. O Docker e o Kubernetes fazem o mesmo com cada contêiner.

```bash
systemd-cgls          # a árvore de grupos
systemd-cgtop         # consumo por grupo, ao vivo
cat /proc/self/cgroup # em qual grupo eu estou
```

Na versão atual (v2), tudo aparece como arquivos em `/sys/fs/cgroup`.

## Experimente com o systemd-run

Este comando dá só 50 MB a um programa que não para de pedir memória:

```bash
sudo systemd-run --wait -p MemoryMax=50M -p MemorySwapMax=0 \
  node -e 'const a=[]; for(;;) a.push(Buffer.alloc(1e6, 1))'
```

```text journalctl
The kernel OOM killer killed some processes in this unit.
Failed with result 'oom-kill'.
```

O programa morreu com a máquina cheia de memória livre. É o mesmo que acontece com um contêiner `OOMKilled`.

## CPU: não mata, freia

O limite de CPU funciona por tempo. Com `CPUQuota=20%`, o grupo usa 20 ms a cada 100 ms e **espera** o resto. Isso é o ***throttling***.

```bash
sudo systemd-run --unit=gasta -p CPUQuota=20% \
  bash -c 'while :; do :; done'
grep throttled /sys/fs/cgroup/system.slice/gasta.service/cpu.stat
# nr_throttled 30        → 30 períodos com freio
# throttled_usec 2331420 → 2,3 s parado
sudo systemctl stop gasta
```

> [!atencao] API lenta com CPU sobrando
>
> O host parece ocioso, mas o contêiner bate no limite dele e fica parado em pedaços. A média de CPU não mostra isso. Olhe o `nr_throttled`.

## Limitar um serviço

```ini sudo systemctl edit minha-api
[Service]
MemoryMax=512M
CPUQuota=150%
TasksMax=200
```

- **`MemoryMax`:** passou, o OOM killer age **dentro** do grupo.
- **`CPUQuota`:** `150%` é um núcleo e meio.
- **`TasksMax`:** segura um processo que se multiplica sem parar.

> [!sim] Proteja os vizinhos
>
> Um limite de memória por serviço faz o vazamento de um derrubar só ele, e não o banco que roda ao lado.
