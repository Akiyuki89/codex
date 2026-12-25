> [!definicao]
>
> O **ciclo de vida** vai de `connect` a `disconnect`. O Socket.IO reconecta sozinho em alguns casos, e em outros espera uma decisão sua.

> [!analogia] A ligação que caiu
>
> Se caiu o sinal, o celular **redisca**. Se a pessoa **desligou na sua cara**, rediscar sem parar não resolve: primeiro é preciso saber por quê.

## Os eventos

```ts
socket.on("connect", () => console.log(socket.id, "recuperada?", socket.recovered));

socket.on("connect_error", (erro) => {
  if (!socket.active) pedirLoginDeNovo(); // recusado: não vai tentar sozinho
});

socket.on("disconnect", (motivo) => {
  if (motivo === "io server disconnect") socket.connect(); // o servidor mandou sair
});
```

| Motivo no cliente | O que houve | Reconecta sozinho? |
| --- | --- | --- |
| `transport close` | A rede caiu | Sim |
| `ping timeout` | O servidor não deu sinal | Sim |
| `io server disconnect` | O servidor chamou `disconnect()` | **Não** |
| `io client disconnect` | Você chamou `disconnect()` | **Não** |

## Ajustar a reconexão

```ts
const socket = io(url, {
  reconnectionDelay: 1_000,
  reconnectionDelayMax: 10_000,
  randomizationFactor: 0.5, // o jitter
  reconnectionAttempts: Infinity,
});
```

> [!atencao] O que você emite desconectado fica guardado
>
> Ao voltar, tudo sai de uma vez. Para posição de mouse ou "digitando", use `socket.volatile.emit()`, que descarta.

## Recuperar o estado

```ts
const io = new Server(http, {
  connectionStateRecovery: { maxDisconnectionDuration: 2 * 60_000 },
});
```

No teste, derrubamos a conexão e emitimos dois avisos. Ao voltar, o cliente tinha o **mesmo id**, as mesmas salas e recebeu os dois.

> [!nao] Tratar como garantia
>
> A recuperação pode falhar: queda longa, servidor reiniciado. E ela **não funciona** com o adapter Redis de Pub/Sub; é preciso o de Streams. Trate sempre o caso `recovered === false`.
