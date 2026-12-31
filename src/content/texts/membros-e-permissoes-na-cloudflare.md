> [!definicao]
>
> Um **membro** é uma pessoa com acesso à conta, com o e-mail e a senha **dela**. Cada membro recebe uma ou mais **políticas**. Cada política junta um **papel** (o que pode fazer) e um **escopo** (em qual conta, domínio ou recurso).

> [!analogia] O time de futebol
>
> O goleiro pode pegar a bola com as mãos, **mas só dentro da área**. Fora dela, vale a regra de todos. "Usar as mãos" é o papel; "a área" é o escopo. Um time em que todos usam as mãos no campo inteiro já não joga futebol.

```animacao
time-de-futebol-cloudflare
```

## Por que não dividir a senha

Com uma senha só para a equipe toda:

- ninguém sabe **quem** apagou o registro de DNS;
- o ex-funcionário continua entrando;
- o segundo fator vira um código pedido no grupo.

Convidar é de graça. Em dezembro de 2026, papéis e membros existiam em todos os planos.

## Convidar

1. Entre em **Manage Account**, **Members**.
2. **Invite members** e escreva os e-mails.
3. Monte a política: papel e escopo.
4. A pessoa aceita pelo e-mail.

Só um **Super Administrator** com o e-mail verificado convida e remove.

## Os papéis mais usados

| Papel | Para quem |
| --- | --- |
| Super Administrator | dono; pode tudo, inclusive remover outros |
| Administrator | técnico principal; não mexe em membros nem cobrança |
| Administrator Read Only | auditor, estagiário no começo |
| Billing | financeiro |
| Analytics | marketing |
| Cache Purge | quem publica conteúdo e só precisa limpar o cache |
| Workers Platform Admin | quem programa Workers |

Há dezenas de outros, um por produto. A lista completa está na documentação.

## As permissões se somam

Quem tem duas políticas pode o que **qualquer uma** delas permite. Não existe "este papel tira o que o outro deu". Um **modelo** da conta:

```js politicas.mjs
const papeis = {
  leitura: ["ver"],
  dns: ["ver", "editar-dns"],
  tudo: ["ver", "editar-dns", "editar-waf"],
};
const membros = {
  "ana (dona)": [{ papel: "tudo", onde: "*" }],
  "beto (agência)": [{ papel: "dns", onde: "teste.exemplo.com.br" }, { papel: "leitura", onde: "*" }],
};
const pode = (quem, acao, dominio) =>
  membros[quem].some((p) => (p.onde === "*" || p.onde === dominio) && papeis[p.papel].includes(acao));

for (const [quem, acao, dominio] of [
  ["ana (dona)", "editar-waf", "loja.exemplo.com.br"],
  ["beto (agência)", "editar-dns", "teste.exemplo.com.br"],
  ["beto (agência)", "ver", "loja.exemplo.com.br"],
  ["beto (agência)", "editar-dns", "loja.exemplo.com.br"],
]) console.log(pode(quem, acao, dominio) ? "SIM" : "não", "|", quem, "|", acao, "|", dominio);
```

```text modelo de papel e escopo
SIM | ana (dona) | editar-waf | loja.exemplo.com.br
SIM | beto (agência) | editar-dns | teste.exemplo.com.br
SIM | beto (agência) | ver | loja.exemplo.com.br
não | beto (agência) | editar-dns | loja.exemplo.com.br
```

Beto vê a loja e só edita o domínio de teste. Muitos domínios parecidos? Junte-os num **grupo de domínios** e aplique a política ao grupo. Muitas pessoas no mesmo trabalho? Use **grupos de usuários**.

## Segundo fator

Uma conta Cloudflare controla o DNS. Quem entra nela **manda no site, no e-mail e nos certificados**. Exija o segundo fator de todos, de preferência com chave de segurança. A lista de membros mostra quem já ligou.

O login único da empresa (SSO) no painel era **gratuito em todos os planos** em dezembro de 2026, com domínio de e-mail próprio. Com ele, desligar a pessoa no sistema da empresa também fecha a Cloudflare.

> [!nao] Dois donos
>
> Com **um** Super Administrator, um celular perdido tranca a empresa do lado de fora. Tenha dois, em pessoas diferentes. Com cinco, qualquer uma das cinco contas invadida entrega tudo.

## Quando alguém sai

**No mesmo dia**

```fluxo
Remova o membro da conta
Revise os tokens que ela criou e onde são usados
Troque os segredos que ela conhecia
Confira o e-mail de recuperação e de cobrança
Olhe a auditoria dos últimos dias
```

O segundo passo é o mais esquecido. Token de **usuário** está ligado à pessoa: ao removê-la, um deploy pode parar. Token de **conta** continua, e é por isso que serve melhor para automação.

> [!atencao] Papel e lugar
>
> Para cada pessoa, responda "faz o quê?" e "onde?". Se a resposta for "tudo, em todo lugar", procure um papel menor.
