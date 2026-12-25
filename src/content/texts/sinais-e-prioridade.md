Apesar do nome melodramático, o `kill` não mata necessariamente o processo. Ele **envia um sinal**.

```animacao
sigterm-e-sigkill
```

## Os sinais que importam

| Sinal | Número | Para que serve |
| --- | --- | --- |
| **SIGTERM** | 15 | Pede para encerrar. É o padrão do `kill` |
| **SIGINT** | 2 | Interrompe. É o `Ctrl + C` |
| **SIGKILL** | 9 | O kernel encerra na hora |
| **SIGHUP** | 1 | Terminal fechado. Muitos serviços usam para recarregar a configuração |
| **SIGSTOP** | 19 | Pausa |
| **SIGCONT** | 18 | Continua |

`SIGKILL` e `SIGSTOP` não podem ser tratados nem ignorados pelo programa.

## A ordem certa

```bash
kill 920           # 1. pede com educação (SIGTERM)
sleep 10           # 2. dá tempo de terminar
kill -9 920        # 3. só se ele não saiu
```

Com o SIGTERM, o programa pode terminar as requisições, fechar conexões e salvar o que falta. Com o SIGKILL, nada disso acontece.

```bash
pkill -f "node worker.js"   # pelo texto da linha de comando
killall nginx               # todos com esse nome
```

> [!nao] kill -9 como primeira tentativa
>
> Ele pode deixar arquivo pela metade, trava esquecida e requisição cortada. Use como último recurso.

## Sua aplicação precisa ouvir o SIGTERM

O systemd, o Docker e o Kubernetes mandam SIGTERM e esperam um tempo antes do SIGKILL: por padrão, 90, 10 e 30 segundos.

```js
process.on("SIGTERM", () => {
  // para de aceitar conexões e termina as que estão abertas
  server.close(() => process.exit(0));
});
```

## Prioridade de CPU

O **nice** vai de -20 (mais prioridade) a 19 (menos). O padrão é 0.

```bash
nice -n 10 ./gerar-relatorio.sh   # começa "educado", cede a vez
sudo renice -n 5 -p 920           # muda um que já está rodando
ionice -c3 ./backup.sh            # só usa o disco quando ele está livre
```

Só o root pode aumentar a prioridade. E o nice só faz diferença quando a CPU está **disputada**: com a máquina livre, o processo roda na velocidade normal.
