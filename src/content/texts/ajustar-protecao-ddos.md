> [!definicao]
>
> A proteção HTTP contra DDoS é um **conjunto de regras sempre ligado**. Você não a desliga, mas pode **ajustar** (*override*) duas coisas: a **sensibilidade**, que diz quão cedo ela age, e a **ação**, que diz o que ela faz.

> [!analogia] O disjuntor da cozinha
>
> O disjuntor cai quando há corrente demais. Se ele desarma toda vez que você liga **o forno e o micro-ondas**, o eletricista confere a fiação e instala um **um pouco mais forte**. Colocar um arame no lugar acaba com o incômodo e queima a casa.

```animacao
disjuntor-da-cozinha-cloudflare
```

## Quando ajustar

Comece pela pergunta contrária: **preciso mesmo?** O padrão é *High* e serve à maioria dos sites. Há três motivos legítimos:

| Situação | Sinal nos eventos |
| --- | --- |
| Um programa seu faz milhares de chamadas iguais | Um IP conhecido, serviço *HTTP DDoS* |
| Teste de carga combinado | O horário bate com o do teste |
| Venda relâmpago com pico legítimo | Muitos IPs, navegação normal |

## Os quatro níveis

| No painel | Na API | Age quando |
| --- | --- | --- |
| **High** (padrão) | `default` | O volume é pouco acima do comum |
| **Medium** | `medium` | O volume é maior |
| **Low** | `low` | O volume é bem maior |
| **Essentially Off** | `eoff` | Só em ataque enorme |

*Essentially Off* não é desligado: em casos extremos a Cloudflare age assim mesmo, para proteger a rede dela.

Sensibilidade alta quer dizer **limite baixo**. Isso confunde no começo. O programa abaixo usa limites inventados para mostrar o sentido:

```js niveis.mjs
const limite = { High: 1000, Medium: 5000, Low: 20000, "Essentially Off": 1_000_000 };
const cenas = { "dia comum": 300, "promoção": 4200, "ataque": 60000 };

console.log("nível".padEnd(17), Object.keys(cenas).join(" | "));
for (const [nivel, max] of Object.entries(limite)) {
  const r = Object.values(cenas).map((rps) => (rps > max ? "age" : "passa"));
  console.log(nivel.padEnd(17), r[0].padEnd(9), "|", r[1].padEnd(8), "|", r[2]);
}
```

O resultado:

```text saída
nível             dia comum | promoção | ataque
High              passa     | age      | age
Medium            passa     | passa    | age
Low               passa     | passa    | age
Essentially Off   passa     | passa    | passa
```

Os limites de verdade **não são publicados** e mudam de regra para regra. No exemplo, *Medium* deixa a promoção passar e ainda pega o ataque. *Essentially Off* deixa o ataque entrar.

## As ações

- **Block**: recusa.
- **Managed Challenge**: testa o navegador. Boa escolha quando há gente misturada.
- **Interactive Challenge**: exige clique.
- **Log**: só anota. Exige Enterprise com o adicional *Advanced DDoS Protection*.

## Fazendo o ajuste

**O ajuste mais estreito**

```fluxo
Abra os eventos e ache o nome da regra de DDoS que agiu
Em Security rules, crie um ajuste para HTTP DDoS
Escolha só aquela regra
Mude um nível, de High para Medium
Marque no calendário o dia de voltar atrás
```

Há dois tamanhos de ajuste: por **regra** e no **conjunto inteiro**. Quando os dois existem, vale o mais específico. Fora do adicional pago, cabe **um** ajuste de conjunto, com quantas regras dentro forem precisas.

## Antes do teste de carga

Atirar milhares de pedidos no próprio site pela Cloudflare **parece ataque**, porque tem a mesma forma. Combine antes: leia as regras de uso da Cloudflare sobre testes, avise quem cuida da conta e prefira testar a **origem** numa rede sua. O artigo de [desempenho do projeto](/conceitos/ingressos-desempenho) mostra um teste feito inteiro na máquina local.

> [!nao] Proteção que aprende é do Enterprise
>
> A *Adaptive DDoS Protection* estuda 7 dias do seu tráfego e reage a desvios do seu normal. Em dezembro de 2026, ela pede Enterprise com o adicional avançado.

> [!atencao] O ajuste esquecido
>
> Baixar para *Essentially Off* "só durante a campanha" e nunca voltar é um erro clássico. O próprio painel de [Security Center](/conceitos/security-center-da-cloudflare) tem um aviso para isso. Se ele aparecer, trate como urgente.
