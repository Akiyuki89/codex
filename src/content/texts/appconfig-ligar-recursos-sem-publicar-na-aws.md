> [!definicao]
>
> Um **botão de recurso** (*feature flag*) é um "se" no código: se o botão está ligado, mostra a tela nova. O **AppConfig** guarda esses botões e outras configurações fora do código, e as entrega ao programa **em funcionamento**, com conferência e volta automática.

> [!analogia] A mesa de luz do teatro
>
> O eletricista instala a luz nova durante a semana, **desligada**. Na noite da estreia, alguém na mesa sobe a luz **devagar**, olhando o palco. Se o fusível esquenta, ela desce na hora. Ninguém sobe na escada com a plateia sentada.

```animacao
mesa-de-luz-aws
```

## Separar publicar de lançar

| | Sem botão | Com botão |
|---|---|---|
| Código novo no ar | todos já usam | ninguém usa ainda |
| Ligar | é uma publicação | é uma mudança de valor |
| Voltar atrás | publicar de novo: dez minutos | desligar: menos de um |
| Testar em produção | arriscado | só para o time |

## Três usos

- **Lançamento**: a tela nova para 5% das pessoas, depois 50%. Vive semanas.
- **Interruptor de emergência**: desligar as recomendações quando o banco sofre. Vive para sempre.
- **Ajuste**: limite de itens, tempo de espera. Vive para sempre.

## Conferir antes de espalhar

Uma configuração errada derruba o sistema tão bem quanto um código errado, e mais depressa. O AppConfig aceita um **conferidor**: um esquema, ou uma Lambda. Ele recusa antes de sair:

```js conferidor.mjs
const regras = {
  limite_itens: (v) => Number.isInteger(v) && v >= 1 && v <= 200,
  checkout_novo: (v) => typeof v?.ligado === "boolean" && v.porcento >= 0 && v.porcento <= 100,
};
export function conferir(texto) {
  const c = JSON.parse(texto);
  const erros = Object.entries(regras).filter(([k, r]) => !r(c[k])).map(([k]) => k);
  if (erros.length) throw new Error("recusada: " + erros.join(", "));
}
```

```js prova.mjs
import { conferir } from "./conferidor.mjs";
for (const c of [
  { limite_itens: 50, checkout_novo: { ligado: true, porcento: 5 } },
  { limite_itens: 0, checkout_novo: { ligado: true, porcento: 5 } },
  { limite_itens: 50, checkout_novo: { ligado: "sim", porcento: 500 } },
  {},
]) {
  try { conferir(JSON.stringify(c)); console.log("aceita  ", JSON.stringify(c)); }
  catch (e) { console.log(e.message.padEnd(39), JSON.stringify(c)); }
}
```

O resultado:

```text saída
aceita   {"limite_itens":50,"checkout_novo":{"ligado":true,"porcento":5}}
recusada: limite_itens                  {"limite_itens":0,"checkout_novo":{"ligado":true,"porcento":5}}
recusada: checkout_novo                 {"limite_itens":50,"checkout_novo":{"ligado":"sim","porcento":500}}
recusada: limite_itens, checkout_novo   {}
```

## Espalhar devagar

**Uma mudança de valor**

```fluxo
Versão nova | passa pelo conferidor
Estratégia | 20% das máquinas a cada 2 minutos
Alarme | observado o tempo todo, e mais um pouco depois dos 100%
Tocou | todas voltam ao valor anterior
```

Os 20% aqui são de **máquinas** que recebem o valor. Os 5% da tela nova são de **pessoas**, decididos no seu código. São coisas diferentes, e dá para usar as duas.

## Sempre a mesma resposta para a mesma pessoa

Sortear a cada clique faz a tela piscar entre a nova e a velha. Transforme o número da pessoa em uma posição fixa:

```js porcento.mjs
import { createHash } from "node:crypto";
export const posicao = (botao, pessoa) =>
  createHash("sha256").update(`${botao}:${pessoa}`).digest().readUInt32BE(0) % 100;

const pessoas = Array.from({ length: 10000 }, (_, i) => `cliente-${i}`);
for (const p of [5, 20, 50]) {
  const dentro = pessoas.filter((x) => posicao("checkout_novo", x) < p);
  const saiu = pessoas.filter((x) => posicao("checkout_novo", x) < 5 && !dentro.includes(x)).length;
  console.log(`${p}%: ${dentro.length} de 10000 pessoas; dos 5% iniciais, saíram ${saiu}`);
}
```

O resultado:

```text saída
5%: 516 de 10000 pessoas; dos 5% iniciais, saíram 0
20%: 1960 de 10000 pessoas; dos 5% iniciais, saíram 0
50%: 4898 de 10000 pessoas; dos 5% iniciais, saíram 0
```

Quem entrou nos 5% continua dentro nos 20%. O nome do botão entra na conta para que não sejam **sempre as mesmas pessoas** a testar tudo.

## Como o programa lê

Não chame o serviço a cada pedido. Um **agente**, que roda ao lado do contêiner ou como extensão da Lambda, busca de tempos em tempos e guarda. O seu código pergunta a ele, na própria máquina. Se o AppConfig sair do ar, o último valor continua valendo.

```text 20 cópias consultando a cada 45 segundos, com 30 mudanças no mês
AppConfig, consultas              1.168.000 consultas  US$      0,23
AppConfig, configuração recebida     600 recebimentos  US$      0,48
--------------------------------------------------------------------
Total do mês                                           US$      0,71
```

Preços de São Paulo, em janeiro de 2027.

## AppConfig ou Parameter Store?

```ramos
O que é esse valor?
Endereço do banco, lido na partida -> Parameter Store
Senha -> Secrets Manager
Muda com o sistema no ar, e errado derruba tudo -> AppConfig
Um botão em um projeto pequeno -> uma linha no banco resolve
```

> [!atencao] O botão que virou parede
>
> Um ano depois, há oitenta botões, e ninguém sabe quais estão ligados para quem. Cada um dobra os caminhos do código. Ao criar um botão de lançamento, crie junto a **tarefa de apagá-lo**, com data. Os de emergência ficam, e são testados todo mês.
