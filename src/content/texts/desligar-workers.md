> [!definicao]
>
> **Graceful shutdown** é sair com calma: parar de aceitar trabalho, **terminar o que começou** e fechar.

> [!analogia] Fim de expediente
>
> O cozinheiro tira o avental só depois de entregar os pratos que já estão no fogo. Ele não começa outro, e também não larga a panela.

## O código

```ts
async function desligar(sinal: string) {
  console.log(`${sinal}: terminando os jobs ativos`);
  await worker.close();
  await fila.close();
  process.exit(0);
}

process.on("SIGTERM", () => desligar("SIGTERM")); // deploy
process.on("SIGINT", () => desligar("SIGINT"));   // Ctrl+C
```

## Faz diferença?

Testamos com um job de 1,2 s:

| Sinal | O processo saiu em | O que houve com o job |
| --- | --- | --- |
| `SIGTERM`, com `close()` | 1,2 s | Concluído, uma vez |
| `SIGKILL` | na hora | Ficou preso e foi **executado de novo** por outro worker |

## No Kubernetes

```yaml
spec:
  terminationGracePeriodSeconds: 120 # maior que o job mais longo
  containers:
    - name: worker
      image: loja/worker:1.8.0
```

O Kubernetes manda `SIGTERM`, espera esse tempo e então usa `SIGKILL`. O padrão é 30 segundos. No ECS, o ajuste equivalente é o `stopTimeout`.

> [!atencao] Confira quem recebe o sinal
>
> Se o container inicia com `npm start` ou por um script, o sinal pode não chegar ao Node. Use `CMD ["node", "worker.js"]`.

- **preStop:** dispensável para worker. Ele serve para tirar uma API do balanceador.
- **Liveness:** cuidado para não reiniciar um worker que só está ocupado.
