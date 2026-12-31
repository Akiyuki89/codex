> [!definicao]
>
> **Transferir** um domínio é mudar a loja que o administra. O dono continua sendo você, e o endereço continua o mesmo.

> [!analogia] Trocar o plano de saúde do cachorro
>
> O cachorro é seu e mora na mesma casa. Muda **a clínica** que guarda a ficha. A clínica antiga precisa entregar um papel assinado, e tem alguns dias para isso.

```animacao
ficha-do-cachorro-cloudflare
```

## Duas trocas que parecem uma

| Troca | O que muda | Já fiz? |
| --- | --- | --- |
| [Nameservers](/conceitos/trocar-os-nameservers) | Quem responde pelo DNS | Vem primeiro |
| Transferência | Quem cobra a renovação | Vem depois, e é opcional |

Dá para usar tudo da Cloudflare e deixar o domínio registrado em outro lugar para sempre. É o caso de todo `.com.br`.

## Antes de começar

- [ ] A terminação é aceita pela Cloudflare
- [ ] O domínio está **Active** na sua conta
- [ ] Foi registrado há mais de **60 dias**, e não foi transferido nos últimos 60
- [ ] Você não mudou nome, empresa ou e-mail do dono nos últimos 60 dias
- [ ] Ele não está vencido
- [ ] O DNSSEC antigo está desligado
- [ ] Há um cartão válido na conta da Cloudflare

Os 60 dias são regra internacional, para atrapalhar ladrões de domínio. Nenhuma loja consegue pular.

## O caminho

**Da loja antiga para a nova**

```fluxo
Na loja antiga: destrave o domínio (Domain Lock)
Peça o código de autorização, o auth code
Na Cloudflare: abra Transfer domains
Escolha o domínio e cole o código
Confira os contatos e pague
Na loja antiga: aprove a saída, no painel ou no e-mail
Espere o aviso de conclusão
```

A loja antiga tem até **cinco dias** para liberar. Se você aprovar a saída lá, costuma terminar em horas. O total pode chegar a dez dias.

O pagamento cobre **mais um ano**, somado ao vencimento atual, na maioria das terminações. Se ele vencia em março de 2027, passa para março de 2028.

## O site sai do ar?

Não deveria. O DNS já era da Cloudflare antes, e a transferência não mexe nele. Os sustos vêm de outra coisa: um DNSSEC esquecido, ou alguém que troca os nameservers no meio do processo.

## Empacou

| Situação | O que olhar |
| --- | --- |
| Não acho onde colar o código | O domínio ainda não está Active |
| Código inválido | Venceu, ou foi copiado com espaço. Peça outro |
| Recusado na hora | Trava ligada, ou menos de 60 dias |
| Parado há três dias | Procure o e-mail da loja antiga pedindo aprovação. Olhe o spam |

> [!sim] Transfira meses antes de vencer
>
> Com o domínio no fim do prazo, qualquer atraso vira emergência.

> [!nao] Corrigir o nome do dono e transferir em seguida
>
> A correção liga a trava de 60 dias. Transfira primeiro e corrija depois, ou recuse a trava, quando a loja oferecer essa opção.

> [!atencao] O código abre a porta
>
> Quem tem o código de autorização e o domínio destravado consegue levá-lo embora. Não mande por mensagem de grupo, e trave de novo se desistir da transferência.
