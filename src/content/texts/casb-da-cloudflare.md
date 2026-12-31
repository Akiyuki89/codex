> [!definicao]
>
> **CASB** (*Cloud Access Security Broker*) é um fiscal dos **serviços que a empresa assina**: Google Workspace, Microsoft 365, GitHub, Salesforce. Ele entra por API, com permissão de leitura, e aponta o que está **mal configurado**.

> [!analogia] A ronda depois do expediente
>
> O vigia anda pelos andares vazios. Não conversa com ninguém. Só anota: janela aberta na 302, crachá esquecido na 410, cofre destrancado na 501. De manhã, a lista está na mesa de quem resolve.

```animacao
ronda-da-noite-cloudflare
```

## O problema que ele resolve

O login foi perfeito, o aparelho está em dia, e mesmo assim a planilha de salários está **aberta para qualquer um com o link**. Alguém compartilhou assim em 2023 e esqueceu. Nenhuma tela de login enxerga isso.

| Achado comum | Por que preocupa |
| --- | --- |
| Arquivo público na internet | Basta o link vazar |
| Usuário sem segundo fator | Uma senha roubada abre tudo |
| Conta que ninguém usa há meses | Ninguém percebe se for invadida |
| Aplicativo de terceiro com permissão ampla | Ele lê e-mails em nome da pessoa |
| Repositório de código público por engano | O código e as senhas ficam expostos |

## Uma ronda em miniatura

O programa lê um retrato inventado de um Drive e aplica quatro conferências:

```js ronda.mjs
const HOJE = Date.parse("2026-12-31");
const dias = (d) => Math.round((HOJE - Date.parse(d)) / 864e5);
const drive = {
  arquivos: [
    { nome: "salarios-2026.xlsx", dono: "bia", link: "qualquer pessoa" },
    { nome: "cardapio.pdf", dono: "leo", link: "qualquer pessoa" },
    { nome: "contrato.docx", dono: "ana", link: "restrito", convidados: ["advogada@parceiro.exemplo"] },
  ],
  usuarios: [
    { nome: "ana", mfa: true, ultimoLogin: "2026-12-30" },
    { nome: "bia", mfa: false, ultimoLogin: "2026-12-29" },
    { nome: "estagio-antigo", mfa: false, ultimoLogin: "2025-11-02" },
  ],
};
const achados = [
  ...drive.arquivos.filter((a) => a.link === "qualquer pessoa").map((a) => ["alto", "arquivo público", a.nome]),
  ...drive.arquivos.filter((a) => a.convidados?.length).map((a) => ["médio", "compartilhado fora da empresa", a.nome]),
  ...drive.usuarios.filter((u) => !u.mfa).map((u) => ["alto", "sem segundo fator", u.nome]),
  ...drive.usuarios.filter((u) => dias(u.ultimoLogin) > 90).map((u) => ["médio", `parado há ${dias(u.ultimoLogin)} dias`, u.nome]),
];
for (const [nivel, tipo, quem] of achados) console.log(nivel.padEnd(6), tipo.padEnd(30), quem);
```

```text a lista na mesa de manhã
alto   arquivo público                salarios-2026.xlsx
alto   arquivo público                cardapio.pdf
médio  compartilhado fora da empresa  contrato.docx
alto   sem segundo fator              bia
alto   sem segundo fator              estagio-antigo
médio  parado há 424 dias             estagio-antigo
```

O **cardápio** apareceu na lista, e talvez ele deva mesmo ser público. O fiscal não conhece a intenção. Quem decide é uma pessoa, e o painel permite ignorar aquele caso.

## Ligar uma integração

Pela documentação de dezembro de 2026:

**Conectar um serviço**

```fluxo
Abra Zero Trust > Cloud & SaaS findings > Integrations
Escolha Connect an integration e o serviço
Entre com uma conta de administrador daquele serviço
Aprove as permissões, que são só de leitura
Espere a primeira varredura e abra Posture Findings
```

A lista de serviços inclui Google Workspace, Microsoft 365, GitHub, Bitbucket, Jira, Confluence, Slack, Dropbox, Box, Salesforce, ServiceNow, OpenAI e Anthropic, além do armazenamento da AWS e do Google Cloud.

O plano Free aceita **duas integrações** e mostra os achados. O detalhe de cada caso (qual arquivo, de quem) pede o plano Enterprise.

## Onde ele se encaixa

| Ferramenta | Olha | Quando |
| --- | --- | --- |
| [Gateway](/conceitos/gateway-filtro-de-rede-e-http) | O tráfego | Na hora em que passa |
| **CASB** | O que já está guardado | De tempos em tempos, por API |
| CASB com [DLP](/conceitos/dlp-da-cloudflare) | O **conteúdo** dos arquivos guardados | Junto com a varredura |
| [Security Center](/conceitos/security-center-da-cloudflare) | A sua conta da **Cloudflare** | De tempos em tempos |

```ramos
Chegou uma lista com 400 achados
Não tente resolver em ordem alfabética
Arquivo público com dado de pessoa -> feche hoje
Administrador sem segundo fator -> resolva hoje
Conta parada -> desative esta semana
Compartilhado com parceiro conhecido -> confirme com o dono
O resto -> mude a configuração padrão, para não nascer mais
```

> [!nao] Conserte a fonte
>
> Fechar 200 links públicos leva uma tarde. Mudar o padrão do serviço para "restrito à empresa" leva um minuto e evita os próximos 200.

> [!atencao] A integração também é um acesso
>
> Você deu a um serviço de fora a leitura dos arquivos da empresa. É o mesmo tipo de aplicativo que o CASB fiscaliza. Registre quem autorizou, revise uma vez por ano e retire a permissão **no serviço de origem** quando parar de usar.
