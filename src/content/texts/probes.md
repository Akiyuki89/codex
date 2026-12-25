> [!analogia] O atendente
>
> **Startup:** já chegou e vestiu o uniforme? **Readiness:** pode atender agora, ou está no meio de algo? **Liveness:** está acordado? Só na terceira, e se a resposta for não, você troca de atendente.

```animacao
tres-perguntas
```

| Probe | Falhou? | Serve para |
| --- | --- | --- |
| **startup** | Continua esperando, e reinicia se estourar o prazo | Aplicação lenta para ligar |
| **readiness** | Sai do Service, e volta quando melhorar | Aquecendo, sobrecarregada, encerrando |
| **liveness** | O container é reiniciado | Travou de vez |

## O erro que derruba tudo

```fluxo
O banco fica lento
A liveness, que consulta o banco, falha
Todos os pods reiniciam juntos
Todos reconectam de uma vez
O banco cai de vez
```

> [!nao] Banco na liveness
>
> Reiniciar a API não conserta o banco. A liveness só pergunta: **este processo** responde?

> [!atencao] E na readiness?
>
> Com cuidado. Se **todas** as réplicas dependem do mesmo banco, todas saem juntas, e o cliente recebe 503 em vez de uma mensagem decente. Teste só o que é essencial, com prazo curto.

> [!sim] Na dúvida
>
> Comece só com a **readiness**. Uma liveness mal feita causa mais queda do que evita.
