O `docker stop` faz isto:

```fluxo
Manda SIGTERM para o PID 1
Espera 10 segundos
Se ainda estiver vivo, manda SIGKILL
```

Se o seu container **sempre** demora 10 segundos para parar, a aplicação não está recebendo o aviso. Ela é morta no meio do que estava fazendo.

```animacao
sinal-ate-o-processo
```

## Motivo 1: tem alguém na frente

```dockerfile
CMD node server.js        # quem é o PID 1 pode ser o sh
CMD ["npm", "start"]      # o PID 1 é o npm
CMD ["node", "server.js"] # o PID 1 é o node
```

Use a forma com colchetes, chamando o programa **direto**.

## Motivo 2: ninguém trata o sinal

O kernel protege o PID 1: um SIGTERM sem tratamento é **ignorado**. Fora do container, o mesmo programa morreria.

```js server.js
const server = app.listen(3000);

process.on("SIGTERM", () => {
  server.close(async () => {   // para de aceitar, termina os atuais
    await db.end();            // fecha o banco
    process.exit(0);
  });
});
```

No NestJS, uma linha liga isso: `app.enableShutdownHooks()`.

## Processos zumbis

O PID 1 também precisa recolher os processos órfãos. Sua aplicação não faz isso. Se ela abre outros programas, como o `ffmpeg` ou um navegador, use o `--init`:

```bash
docker run --init minha-api
```

```yaml compose.yaml
services:
  api:
    image: minha-api
    init: true
    stop_grace_period: 30s
```

> [!atencao] O `--init` não trata o sinal por você
>
> Ele repassa o SIGTERM, e aí o Node morre na hora, sem os 10 segundos. Mas morrer na hora ainda corta pedidos no meio. O tratamento no código continua necessário.

> [!sim] Teste de dez segundos
>
> `time docker stop api`. Perto de zero: encerrou direito. Perto de dez: foi morto.
