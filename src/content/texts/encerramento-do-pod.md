> [!analogia] Fechar a loja
>
> Primeiro você vira a placa para "fechado". Depois atende quem já está dentro. Só então apaga a luz. Se apagar a luz primeiro, tem cliente no escuro.

```animacao
despedida-do-pod
```

## O que acontece no delete

1. O pod vira `Terminating`.
2. **Ao mesmo tempo:** ele sai da lista do Service, e o `preStop` começa.
3. Quando o `preStop` termina, chega o `SIGTERM`.
4. Passou o prazo? `SIGKILL`.

O problema está no "ao mesmo tempo". A notícia de que o pod saiu demora a chegar em todas as máquinas, e nesse instante ainda chegam pedidos.

## A pausa que resolve

```yaml
terminationGracePeriodSeconds: 45
containers:
  - name: api
    image: ghcr.io/loja/api:1.4.0
    lifecycle:
      preStop:
        sleep:
          seconds: 5     # espera a notícia se espalhar
```

O `sleep` nativo dispensa ter `sh` na imagem. O prazo de 45 segundos **inclui** esses 5.

## E na aplicação

```ts
process.on("SIGTERM", () => {
  server.close(async () => {   // para de aceitar, termina os atuais
    await banco.end();
    process.exit(0);
  });
});
```

> [!atencao] O sinal pode não chegar
>
> Se o container inicia com `npm start` ou com o `CMD` em forma de texto, o sinal para no meio do caminho. Veja [PID 1 e sinais](/conceitos/pid-1-e-sinais).

> [!nao] Lógica importante no `preStop`
>
> Se o node cair de repente, ele nem roda. Use para dar tempo, e não para salvar dados.
