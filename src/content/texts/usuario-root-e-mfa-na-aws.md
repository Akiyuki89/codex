> [!definicao]
>
> O **usuário root** é quem abriu a conta. Ele entra com o e-mail do cadastro e **pode tudo**: apagar todos os dados, trocar a forma de pagamento, fechar a conta. **MFA** (autenticação de mais de um fator) é a segunda prova no login, além da senha: um código que muda, uma digital ou uma chave física.

> [!analogia] A escritura do galpão
>
> A Jandira tem a **escritura** do galpão. Com ela, dá para vender o prédio. Ela não anda com a escritura no bolso para abrir a porta todo dia: usa a **chave da porta**. A escritura fica no cofre, e o cofre tem dois segredos.

```animacao
escritura-no-cofre-aws
```

## Por que ele é diferente

Uma pessoa comum na AWS só faz o que uma [política](/conceitos/anatomia-de-uma-politica-em-json-na-aws) permite. O root **não passa por essas políticas**. Se alguém entrar com ele, não há regra dentro da conta que segure. A única coisa que limita o root é uma regra que vem de cima, da organização, em contas filhas: a [SCP](/conceitos/o-que-e-uma-scp).

Ele é necessário em poucas tarefas:

- fechar a conta;
- trocar o e-mail do root;
- recuperar o acesso quando ninguém mais consegue entrar;
- desfazer uma política de bucket que trancou todo mundo do lado de fora.

Para o resto, use [o seu acesso de administrador](/conceitos/primeiro-acesso-de-administrador-na-aws).

## Ligar a segunda etapa

**No console, com o root**

```fluxo
Clicar no nome da conta | canto superior direito
Abrir Credenciais de segurança | Security credentials
Atribuir dispositivo MFA | Assign MFA device
Escolher o tipo | passkey, aplicativo ou chave física
Confirmar e sair | entre de novo para testar
```

Sem isso, a AWS dá **14 dias** a partir do primeiro acesso e depois não deixa mais entrar sem registrar.

| Tipo | Como é | Resiste a site falso? |
|---|---|---|
| Passkey ou chave física | digital, rosto ou um pendrive de segurança | sim: ela confere o endereço do site |
| Aplicativo | código de 6 números que muda a cada 30 segundos | não: a pessoa pode digitar o código em um site falso |

Registre **dois dispositivos**. Celular cai na água, e a recuperação do root leva dias.

## Conferir pela linha de comando

Este comando resume a segurança da conta. `AccountMFAEnabled` diz se o root tem segunda etapa, e `AccountAccessKeysPresent` diz se ele tem chave de acesso. O esperado é **1 e 0**.

```bash
aws iam get-account-summary \
  --query 'SummaryMap.{mfa_do_root: AccountMFAEnabled, chaves_do_root: AccountAccessKeysPresent}'
```

## Guardar

Depois de ligar a segunda etapa, o root vira item de cofre:

1. Senha longa, criada por um gerenciador de senhas.
2. Um dispositivo com você e outro em lugar diferente.
3. Um papel com o passo a passo de quem pode usar e quando.
4. Um alarme que avisa quando alguém entra com ele. É o assunto de [conta de emergência](/conceitos/conta-de-emergencia-break-glass-na-aws).

Em empresas com várias contas, a AWS deixa **apagar** a senha do root das contas filhas e administrar tudo pela conta principal. Senha que não existe não vaza.

> [!atencao] Chave de acesso do root
>
> O console deixa criar uma chave de acesso (um par de textos que programas usam) para o root. Não crie. Se essa chave for parar em um repositório público, quem a achar tem a conta inteira, sem senha e sem segunda etapa. Se já existe uma, apague hoje.
