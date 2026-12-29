> [!definicao]
>
> Uma **conta invadida** usa a senha certa, e por isso o login parece normal. A detecção vem do **conjunto**: onde, com que aparelho, a que horas e, principalmente, **o que ela fez depois**.

> [!analogia] Os três ursos
>
> Os **três ursos** voltam para casa. A porta não foi arrombada. Mas o **mingau** foi provado, a **cadeira** está fora do lugar e a **cama**, desarrumada. Cada coisa sozinha teria uma explicação: o vento, o ursinho. As três juntas contam que **alguém esteve aqui**. E eles fazem o certo: olham a casa **toda**, até achar quem está na cama.

```animacao
tres-ursos-cy
```

## O que olhar

| Sinal | Peso | Explicação inocente |
| --- | --- | --- |
| Aparelho novo | 2 | Trocou de celular |
| País novo | 2 | Viagem, VPN |
| Senha trocada | 1 | Rotina |
| Download fora do comum | 3 | Fechamento do bimestre |
| Fator de autenticação trocado | 3 | Celular novo |
| [Aprovação após recusas](/conceitos/cansaco-de-mfa-e-roubo-de-sessao) | 4 | Rara |
| **Regra de encaminhamento** no e-mail | 4 | Rara |

A última merece destaque. Quem invade um e-mail costuma criar uma regra que copia ou **esconde** mensagens, para continuar lendo sem ser visto. O ATT&CK a descreve na [T1114.003](https://attack.mitre.org/techniques/T1114/003/).

A “viagem impossível”, dois países em uma hora, é famosa e barulhenta: a VPN da própria empresa a dispara. Use como **um** ponto entre outros.

## Somar em vez de escolher

```py suspeita.py (trecho)
def avalia(eventos, avisar=4, conter=8):
    for conta, lista in eventos.items():
        nota = sum(PESOS[e] for _, e in lista)
        acao = "conter e ligar" if nota >= conter else "perguntar à pessoa" if nota >= avisar else "só registrar"
        yield nota, conta, acao, [e for _, e in lista]
```

Três contas fictícias, na mesma noite:

| Nota | Conta | Ação | Sinais |
| --- | --- | --- | --- |
| **15** | bia.costa | conter e ligar | Aprovação após recusas, aparelho novo, país novo, fator trocado, regra de encaminhamento |
| 3 | leo.dias | só registrar | Senha trocada, aparelho novo |
| 2 | rui.lima | só registrar | Aparelho novo |

Os pesos são um **ponto de partida**, escolhidos para este exemplo. Ajuste com os seus casos: que nota teriam os últimos cinco alarmes falsos? E o último incidente de verdade?

## A história em uma linha do tempo

```text conta bia.costa, 28/12
22:10  pedido de acesso negado no celular
22:13  aprovado, depois de 4 recusas
22:14  sessão nova: aparelho e país nunca vistos
22:19  fator de autenticação trocado
22:25  regra: mensagens com "senha" vão para a lixeira
```

Doze minutos entre a aprovação e a regra. Um alerta lido às nove da manhã chega onze horas depois. É por isso que a nota alta precisa de uma ação **automática**.

## Conter, nesta ordem

**Os primeiros quinze minutos**

```fluxo
Encerre todas as sessões e tokens
Bloqueie novos logins
Ligue para a pessoa, no número do cadastro
Desfaça: fatores, regras, encaminhamentos, aplicativos
Devolva o acesso com passkey nova
Só então, investigue o resto
```

Encerrar sessão é reversível e incomoda pouco. Por isso pode ser automático. Apagar dados ou demitir alguém, não.

## A casa toda

- [ ] O que essa conta **leu** e baixou, desde o primeiro sinal?
- [ ] Ela mandou mensagens a colegas ou famílias?
- [ ] Autorizou algum aplicativo por [OAuth](/conceitos/oauth-2-passo-a-passo)?
- [ ] Criou contas, chaves ou tokens?
- [ ] **Outras contas** têm a mesma origem no log?
- [ ] Havia dados pessoais? Veja o prazo da [LGPD](/conceitos/lgpd)

A quinta pergunta transforma “a conta da Bia” em “as quatro contas da campanha”.

## Falar com a pessoa

“Oi, Bia, aqui é a Eva, da infraestrutura. Vimos um acesso à sua conta às 22h13. Você estava usando? Não tem problema nenhum, queremos só entender.” Ligue você para ela, e aceite que ela **desconfie** e retorne pelo ramal. É o que ensinamos a fazer.

> [!nao] Só trocar a senha
>
> A sessão roubada continua aberta, o fator novo é do invasor, e a regra de e-mail segue copiando tudo. A pessoa acha que resolveu. Percorra a lista inteira, mesmo com pressa.

> [!atencao] Vigiar conta não é vigiar pessoa
>
> Os mesmos registros mostram a que horas alguém trabalha e de onde. Use para segurança, com acesso restrito, prazo para apagar e **regra conhecida por todos**. Quando o controle vira fiscalização de ponto, as pessoas param de colaborar.
