## conexao-websocket
- Uma conexão que fica aberta, em que os dois lados enviam quando quiserem.
- Confira quem está conectando, e use `wss://`.
- O protocolo não reconecta nem reenvia o que se perdeu. Isso é com você.

## salas-no-socket-io
- O Socket.IO acrescenta eventos com nome, reconexão e salas, que agrupam conexões.
- Tem protocolo próprio: um cliente WebSocket comum não se conecta a ele.
- O servidor decide quem entra em cada sala. Com vários servidores, é preciso um adaptador.
