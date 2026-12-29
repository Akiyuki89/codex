> [!definicao]
>
> **Cansaço de MFA** é mandar tantos pedidos de aprovação que a pessoa aceita um. **Roubo de sessão** é copiar o [token](/conceitos/sessoes-e-tokens-guardar-renovar-e-revogar) de quem **já entrou**. Os dois contornam o segundo fator em vez de quebrá-lo.

> [!analogia] O irmão que pede até você dizer sim
>
> “Posso pegar sua bola?” **Não.** “Posso?” Não. “Posso? Posso? Posso?” Na vigésima, você está vendo um filme e diz “**tá, pega!**”. Você não mudou de ideia. Você **cansou**. A mãe resolveu com uma regra: para emprestar, tem que **escrever o nome da bola** no caderno. Ninguém escreve distraído.

```animacao
irmao-que-insiste-cy
```

## O aviso que cansa

**Modelo mental.** Quem já tem a senha pede o acesso várias vezes, muitas de madrugada. Às vezes, alguém liga se dizendo do suporte e pede para aprovar. No ATT&CK, é a [T1621](https://attack.mitre.org/techniques/T1621/).

**Impacto.** Um toque entrega a conta inteira.

**Como aparece.** Aqui, o log fictício de avisos:

| Hora | Conta | Resposta |
| --- | --- | --- |
| 22:10:03 | bia.costa | negado |
| 22:10:40 | bia.costa | sem resposta |
| 22:11:15 | bia.costa | negado |
| 22:12:02 | bia.costa | sem resposta |
| **22:13:30** | **bia.costa** | **aprovado** |
| 08:01:10 | rui.lima | sem resposta |
| 08:01:50 | rui.lima | aprovado |

O programa procura **aprovação depois de recusas**, dentro de dez minutos:

```text
22:13:30 bia.costa: aprovou depois de 4 pedidos recusados ou ignorados
```

O Rui perdeu um aviso e aceitou o segundo. Acontece todo dia, e não gerou alerta. O limite, aqui, é três.

**Como corrigir:**

| Medida | Efeito |
| --- | --- |
| Digitar na tela do celular o **número** que aparece no login | Quem está longe do computador não sabe o número |
| Mostrar **de onde** e para **qual** sistema | A pessoa percebe o absurdo |
| Limitar avisos por hora | Acaba a insistência |
| Botão “**não fui eu**” | Vira alerta e bloqueia novos pedidos |
| [Passkey](/conceitos/passkeys-por-dentro) | Não existe o que aprovar a distância |

Se a Bia **negou** dois avisos que não pediu, a senha dela já é conhecida por alguém. A recusa, sozinha, é motivo para trocar a senha.

## A pulseira copiada

**Modelo mental.** Depois do login, o navegador guarda um cookie. Dois caminhos comuns para perdê-lo:

- Um **programa malicioso** no computador copia os cookies e as senhas salvas. É o *infostealer*.
- Um **site falso no meio** repassa tudo ao verdadeiro, com senha e código, e fica com a sessão que volta.

**Impacto.** Quem tem o cookie entra **sem** senha e **sem** MFA. No ATT&CK, é a [T1539](https://attack.mitre.org/techniques/T1539/).

**Como aparece.** A **mesma** sessão muda de navegador, sistema ou país de um pedido para o outro, sem um login novo.

**Como corrigir:**

| Medida | Contra o programa | Contra o site no meio |
| --- | --- | --- |
| Passkey | Não | **Sim** |
| Sessão curta para quem administra | Ajuda | Ajuda |
| Pedir de novo a passkey em ações graves | **Sim** | **Sim** |
| Encerrar a sessão se o contexto mudar muito | Ajuda | Ajuda |
| Aparelho gerenciado e atualizado | **Sim** | Não |
| Prender a sessão ao aparelho | **Sim** | Ajuda |

A última linha é recente. O Chrome trabalha em [sessões presas ao aparelho](https://developer.chrome.com/docs/web-platform/device-bound-session-credentials), em que o cookie copiado perde o valor longe do computador original. Confira o suporte antes de contar com isso.

## Quando acontecer

**Nesta ordem**

```fluxo
Encerre todas as sessões da conta
Troque a senha, em outro aparelho
Confira se um fator novo foi cadastrado
Procure regras de e-mail e aplicativos autorizados
Examine o computador antes de usá-lo de novo
```

Trocar a senha **sem** encerrar as sessões deixa o invasor sentado na sala. E entrar de novo no computador infectado entrega o cookie novo.

- [ ] Avisos pedem número, ou foram trocados por passkey
- [ ] Há alerta para aprovação após recusas
- [ ] Trocar a senha derruba as sessões
- [ ] Ações graves pedem uma prova nova

> [!nao] Culpar quem aprovou
>
> Às dez da noite, no quinto aviso, muita gente boa aperta “sim”. O sistema permitiu cinco avisos. Conserte o sistema, agradeça quem avisou e siga a [conversa sem punição](/conceitos/conscientizacao-das-pessoas).

> [!atencao] Mudança de endereço não é prova
>
> Celular sai do Wi-Fi e entra na rede móvel, e o endereço muda dez vezes por dia. Encerrar a sessão por isso só irrita. Junte sinais: aparelho, sistema **e** país mudando ao mesmo tempo.
