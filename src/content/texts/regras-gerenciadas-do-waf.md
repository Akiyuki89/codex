> [!definicao]
>
> **Regras gerenciadas** são conjuntos de regras **escritos e atualizados pela Cloudflare**. Você não precisa saber como cada ataque funciona: liga o conjunto e recebe as regras novas conforme elas saem.

> [!analogia] A vacina do posto
>
> Você não estuda o vírus nem fabrica a dose. O posto de saúde acompanha o que está circulando, **atualiza a vacina** e você toma. Se tiver alergia a um componente, o médico anota a **exceção** na sua ficha, sem cancelar a campanha.

```animacao
vacina-do-posto-cloudflare
```

## Os conjuntos

| Conjunto | Planos | Como decide |
| --- | --- | --- |
| **Cloudflare Free Managed Ruleset** | Todos | Falhas graves e muito exploradas |
| **Cloudflare Managed Ruleset** | Pro, Business e Enterprise | Cada regra bloqueia sozinha |
| **Cloudflare OWASP Core Ruleset** | Pro, Business e Enterprise | Soma pontos e compara com um limite |
| **Sensitive Data Detection** | Enterprise | Olha a **resposta**, à procura de dados vazando |

Em dezembro de 2026, um quarto conjunto, o *Exposed Credentials Check*, está marcado como **obsoleto**. O substituto está em [senhas vazadas no login](/conceitos/senhas-vazadas-no-login).

## Uma regra, ou uma soma

A OWASP é uma fundação que estuda segurança de sites, a mesma da lista [Top 10](/conceitos/owasp-top-10). O conjunto dela funciona por **pontos**: cada sinal estranho vale alguns, e só a **soma** decide.

```js pontos.mjs
const sinais = [
  { nome: "sem cabeçalho Accept", pontos: 2, viu: (p) => !p.accept },
  { nome: "parâmetro muito comprido", pontos: 3, viu: (p) => p.busca.length > 60 },
  { nome: "símbolos demais no texto", pontos: 5, viu: (p) => (p.busca.match(/[^\p{L}\p{N}\s]/gu) ?? []).length > 8 },
];
const LIMITE = 5;

const pedidos = [
  { quem: "busca comum", accept: "text/html", busca: "tênis preto 38" },
  { quem: "programa interno", accept: "", busca: "estoque" },
  { quem: "texto esquisito", accept: "", busca: "!!##$$%%&&(())" },
];
for (const p of pedidos) {
  const achados = sinais.filter((s) => s.viu(p));
  const soma = achados.reduce((t, s) => t + s.pontos, 0);
  console.log(`${p.quem}: ${soma} pontos ->`, soma >= LIMITE ? "bloqueia" : "passa");
}
```

O resultado:

```text saída
busca comum: 0 pontos -> passa
programa interno: 2 pontos -> passa
texto esquisito: 7 pontos -> bloqueia
```

Os sinais acima são **inventados** para mostrar a conta. No conjunto de verdade há dois controles:

- **Limite de pontos** (*score threshold*): quanto menor o número, mais rígido.
- **Nível de paranoia** (*paranoia level*): de PL1 a PL4. Quanto maior, mais regras ligadas e mais alarme falso.

## Ligando

No painel novo, abra **Security > Settings**, filtre por **Web application exploits** e ligue **Cloudflare managed ruleset**. O conjunto da OWASP fica no mesmo grupo. No plano Free, o conjunto gratuito já vem ligado.

## Três jeitos de ajustar

| Quero | Use | Efeito |
| --- | --- | --- |
| Mudar a ação de uma regra | *Override* (ajuste) | A regra passa a registrar, desafiar ou ficar desligada |
| Livrar um pedaço do site | *Exception* (exceção) | Os pedidos que combinam **não** são conferidos |
| Apertar a OWASP | Limite e paranoia | Muda o conjunto todo |

A exceção ganha do ajuste. E um ajuste feito no conjunto inteiro vale também para **as regras que ainda vão nascer**: se você põe tudo em registro, a proteção nova chega sem bloquear.

**Como ligar sem susto**

```fluxo
Ligue o conjunto da Cloudflare com as ações padrão
Olhe os eventos por alguns dias
Crie exceção estreita para cada alarme falso
Só depois pense na OWASP, com limite folgado
```

> [!nao] Regra pronta conhece programa conhecido
>
> Muitas regras miram falhas de WordPress, Joomla e bibliotecas famosas. Uma falha no código que **você** escreveu não tem regra pronta. Para ela servem o conserto e as [regras próprias](/conceitos/regras-proprias-do-waf).

> [!atencao] Corpo grande só é lido até um ponto
>
> O WAF examina o começo do corpo do pedido, e não um arquivo inteiro de centenas de megabytes. O limite muda com o plano. Valide os arquivos enviados também no seu servidor.
