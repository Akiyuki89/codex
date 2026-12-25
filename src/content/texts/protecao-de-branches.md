> [!definicao]
>
> As **regras do branch** transformam combinados em garantia. “Ninguém faz push direto na `main`” deixa de depender de memória.

## O mínimo para a main

- **Exigir pull request**, com pelo menos uma aprovação.
- **Descartar aprovações antigas** quando chegam commits novos.
- **Exigir os testes**, pelo nome da verificação.
- **Bloquear force push** e a exclusão do branch.

Fica em *Settings → Rules → Rulesets*. Dá para exigir mais: commits assinados, histórico em linha reta, conversas resolvidas e revisão dos [responsáveis pelo código](/conceitos/codeowners).

## Ruleset ou branch protection?

| | Branch protection | Ruleset |
| --- | --- | --- |
| Alvo | Branches | Branches, tags e envios |
| Vários ao mesmo tempo | Não | Sim, somados |
| Desligar sem apagar | Não | Sim |
| Quem vê as regras | Administradores | Quem pode ler o repositório |

Quando duas regras tratam da mesma coisa, vale a **mais restrita**. Em projeto novo, use rulesets.

> [!atencao] Confira o seu plano
>
> Em repositórios públicos, as regras são gratuitas. Em privados, dependem de um plano pago.

## Exceções

Você pode liberar pessoas, equipes ou apps da regra (*bypass*). Mantenha a lista curta: em geral, só o robô de release e quem atende emergência.

> [!nao] Exigir quatro aprovações de uma equipe de cinco
>
> O trabalho para, e todo mundo pede exceção. Uma revisão atenta vale mais do que quatro carimbos.
