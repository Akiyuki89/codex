Memória não dá para dividir no tempo, então quem passa morre. CPU dá: quem passa **espera**.

```animacao
cpu-freada
```

```bash
docker run -d --cpus 1.5 minha-api
```

- **`--cpus 1.5`:** um núcleo e meio de tempo, no máximo.
- **`--cpu-shares 512`:** prioridade. O padrão é 1024. Só faz diferença quando os containers **disputam** CPU.
- **`--cpuset-cpus 0,1`:** só pode usar esses núcleos.

## A lentidão que não aparece no gráfico

O freio age em pedaços de 100 ms. Com `--cpus 0.5` e um pedido pesado, o processo trabalha 50 ms e fica **parado** 50 ms. A média diz 50%, e o usuário sente travar.

```bash
docker exec api cat /sys/fs/cgroup/cpu.stat
# nr_periods 1200
# nr_throttled 430     ← freado em 430 de 1200 períodos
```

> [!sim] Muitos períodos freados?
>
> Aumente o limite ou tire-o e use só `--cpu-shares`. Um freio constante na API custa mais do que o núcleo economizado.

> [!atencao] O programa vê a máquina inteira
>
> Em um servidor de 32 núcleos, com `--cpus 1`, `os.cpus().length` ainda responde 32. Uma aplicação que abre um worker por núcleo cria 32 deles para um núcleo só. Use `os.availableParallelism()`: no Node 24, com `--cpus 0.5`, ele responde 1.
