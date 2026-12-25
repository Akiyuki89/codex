> [!definicao]
>
> No Bull, `queue.add` coloca o job na fila, e `queue.process` registra a função que executa: o **processor**.

> [!analogia] O mesmo balcão para os dois
>
> No Bull, garçom e cozinheiro usam o mesmo objeto: a fila. No BullMQ, cada um ganhou a sua ferramenta.

## Adicionar

```js
await emails.add(
  "boas-vindas",
  { usuarioId: "u_42" },
  {
    jobId: "boas-vindas:u_42", // o mesmo id não entra duas vezes
    delay: 5_000,              // espera 5 s
    attempts: 3,
    backoff: { type: "exponential", delay: 1_000 },
    removeOnComplete: 1_000,   // guarda os últimos 1000
  },
);
```

## Processar

```js
// nome do job, quantos ao mesmo tempo, função
emails.process("boas-vindas", 5, async (job) => {
  const usuario = await buscarUsuario(job.data.usuarioId);
  if (!usuario) return "usuário removido"; // não adianta repetir

  await enviarEmail(usuario.email);        // se lançar erro, o Bull repete
});
```

## Throw ou return?

| Situação | Faça | Resultado |
| --- | --- | --- |
| O provedor caiu | `throw` | Vai tentar de novo |
| O usuário não existe mais | `return` | Concluído: repetir não ajuda |

## Quantos ao mesmo tempo?

O número é **por processo**. Com 3 processos e concorrência 5, rodam até 15.

- **Espera rede ou banco:** pode subir, enquanto o outro lado aguentar.
- **Usa CPU:** mantenha em 1 e suba mais processos. O JavaScript usa um núcleo por vez.
