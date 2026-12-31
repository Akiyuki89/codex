> [!definicao]
>
> **Postura do aparelho** (*device posture*) é o **estado de saúde** do computador: disco criptografado, sistema atualizado, firewall ligado. A regra do Access pode exigir **a pessoa certa e o aparelho em ordem** ao mesmo tempo.

> [!analogia] A inspeção na piscina do clube
>
> Ser sócio não basta para entrar na água. Há um exame rápido na entrada, e quem está com micose volta para casa, com carteirinha e tudo. O sócio continua sócio: **resolveu, entra**.

```animacao
exame-da-piscina-cloudflare
```

## O que dá para conferir

| Conferência | Pergunta |
| --- | --- |
| Criptografia do disco | Se roubarem o notebook, dá para ler os arquivos? |
| Versão do sistema | As correções estão em dia? |
| Firewall | Está ligado? |
| Antivírus ou programa instalado | O programa de proteção está rodando? |
| Número de série | É um aparelho **da empresa**? |
| Certificado do cliente | O aparelho tem a chave que nós instalamos? |

Quem faz essas perguntas é o [cliente](/conceitos/cliente-da-cloudflare-nos-computadores) instalado no aparelho. Serviços como CrowdStrike e Intune também podem mandar a avaliação deles.

## Um avaliador para ver a decisão

```js postura.mjs
const maior = (a, b) => {                       // compara 15.2.1 com 15.10.0, parte por parte
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return true;
};
const conferencias = {
  "disco criptografado": (a) => a.disco,
  "firewall ligado": (a) => a.firewall,
  "sistema em dia": (a) => maior(a.versao, { mac: "15.10.0", windows: "10.0.26100" }[a.so]),
};
const sistemas = { wiki: [], folha: ["disco criptografado", "firewall ligado", "sistema em dia"] };

const aparelhos = {
  "notebook da Ana": { so: "mac", versao: "15.10.2", disco: true, firewall: true },
  "notebook do Rui": { so: "mac", versao: "15.2.1", disco: true, firewall: true },
  "PC da Bia":       { so: "windows", versao: "10.0.26100", disco: false, firewall: true },
};
for (const [nome, a] of Object.entries(aparelhos)) {
  const falhas = Object.keys(conferencias).filter((c) => !conferencias[c](a));
  for (const [sis, exige] of Object.entries(sistemas)) {
    const pendentes = exige.filter((e) => falhas.includes(e));
    console.log(nome.padEnd(16), sis.padEnd(6), pendentes.length ? "fica fora: arrume " + pendentes.join(", ") : "entra");
  }
}
```

```text três aparelhos, dois sistemas
notebook da Ana  wiki   entra
notebook da Ana  folha  entra
notebook do Rui  wiki   entra
notebook do Rui  folha  fica fora: arrume sistema em dia
PC da Bia        wiki   entra
PC da Bia        folha  fica fora: arrume disco criptografado
```

Duas lições aqui. A **wiki** abre para todos, porque a exigência acompanha a importância do sistema. E a mensagem diz **o que arrumar**: "acesso negado" sozinho vira um chamado no suporte.

Há também um detalhe no código. Comparar versões como texto diria que `15.2` é maior que `15.10`. É preciso comparar número por número.

## Montar no painel

Pela documentação de dezembro de 2026:

**Da conferência à regra**

```fluxo
Instale o cliente nos aparelhos, no modo Traffic and DNS
Crie a conferência em Zero Trust > Reusable components > Posture checks
Abra um aparelho em Team & Resources > Devices e veja se passou
Meça por duas semanas, sem bloquear
Avise quem está fora do padrão e ajude a corrigir
Ponha a conferência como Require na política do Access
```

## Detalhes que evitam susto

- O resultado tem **atraso**. O cliente mede de tempos em tempos, e o Gateway ainda guarda o último resultado por alguns minutos. Quem ligou o firewall agora pode esperar um pouco.
- Um aparelho **sem o cliente** não passa em conferência nenhuma. O celular pessoal do diretor vai ficar de fora.
- Para escolher por sistema operacional ou número de série no filtro de DNS, há seletores prontos, sem criar conferência.

```ramos
O que exigir em cada sistema
Pense no estrago se aquele sistema vazar
Informação que já é quase pública -> só o login
Dados de clientes -> login, segundo fator e disco criptografado
Produção e folha de pagamento -> tudo isso, num aparelho da empresa
```

> [!nao] Quem confere pode ser enganado
>
> A resposta vem de um programa que roda no próprio aparelho. Um computador totalmente dominado pode mentir. A postura reduz muito o risco comum, que é o notebook esquecido sem atualização, e não substitui as outras camadas.

> [!atencao] Não corte todo mundo na segunda-feira
>
> Ligar a exigência sem medir deixa metade da empresa sem trabalhar às nove da manhã. Meça, avise com data, ajude e só então exija. Mantenha **uma conta de emergência** que não dependa dessa regra.
