> [!definicao]
>
> ***Branch by Abstraction*** é trocar uma peça interna em quatro tempos: criar uma **interface**, pôr a peça velha atrás dela, construir a nova ao lado e virar a chave. Tudo no ramo principal, sem um ramo separado que dura meses.

> [!analogia] O adaptador de tomada
>
> Você quer trocar o ventilador velho, ligado direto **nos fios da parede**. Primeiro, instala uma tomada e põe um plugue no velho. Nada mudou para quem sente calor. Depois, compra o novo com calma, testa, e a troca leva três segundos. Se ele fizer barulho, o velho volta.

```animacao
tomada-na-parede-arq
```

## Os quatro tempos

**Trocar sem parar a obra**

```fluxo
Crie a interface e faça todos usarem, com a peça velha atrás
Escreva a peça nova, atrás da mesma interface
Ligue a nova para poucos, comparando
Apague a velha, e a chave junto
```

## Em código

O envio de e-mail está espalhado, chamando direto a biblioteca velha. Depois do primeiro tempo:

```js correio.mjs
// a tomada: quem usa só conhece envia(para, assunto)
const velho = { envia: async (para, assunto) => `velho -> ${para}: ${assunto}` };
const novo  = { envia: async (para, assunto) => { if (!para.includes("@")) throw new Error("endereço inválido"); return `NOVO -> ${para}: ${assunto}`; } };

const sorte = (texto) => [...texto].reduce((s, l) => (s * 31 + l.codePointAt(0)) % 100, 7); // 0 a 99, sempre igual para a mesma pessoa

export function correio({ porcentoNoNovo }) {
  return {
    async envia(para, assunto) {
      if (sorte(para) >= porcentoNoNovo) return velho.envia(para, assunto);
      try { return await novo.envia(para, assunto); }
      catch (e) { return `${await velho.envia(para, assunto)}   (o novo falhou: ${e.message})`; }
    },
  };
}
```

```js usa.mjs
import { correio } from "./correio.mjs";
const pessoas = ["ana@ex.com", "beto@ex.com", "caio@ex.com", "endereco-torto"];
for (const p of [0, 50, 100]) {
  console.log(`${p}% no novo`);
  const c = correio({ porcentoNoNovo: p });
  for (const quem of pessoas) console.log("  " + await c.envia(quem, "Pedido a caminho"));
}
```

O resultado:

```text saída
0% no novo
  velho -> ana@ex.com: Pedido a caminho
  velho -> beto@ex.com: Pedido a caminho
  velho -> caio@ex.com: Pedido a caminho
  velho -> endereco-torto: Pedido a caminho
50% no novo
  NOVO -> ana@ex.com: Pedido a caminho
  velho -> beto@ex.com: Pedido a caminho
  velho -> caio@ex.com: Pedido a caminho
  velho -> endereco-torto: Pedido a caminho
100% no novo
  NOVO -> ana@ex.com: Pedido a caminho
  NOVO -> beto@ex.com: Pedido a caminho
  NOVO -> caio@ex.com: Pedido a caminho
  velho -> endereco-torto: Pedido a caminho   (o novo falhou: endereço inválido)
```

O último caso é um achado: há endereços tortos no banco, e o velho nunca reclamou. Melhor saber disso com a rede embaixo.

Um cuidado: voltar para o velho depois de uma falha do novo pode mandar **dois** e-mails, se o novo falhou depois de enviar. Aqui ele recusa antes, então é seguro.

## Por que não um ramo separado?

| | Ramo de três meses | Atrás da interface |
| --- | --- | --- |
| Conflitos | Um monstro no fim | Pequenos, todo dia |
| Testado em produção | Só no último dia | Desde a primeira semana |
| Se o projeto parar | Vai para o lixo | O velho segue, e a interface fica |

## Este ou o Strangler?

```ramos
Onde está a peça?
Na borda, com endereço próprio -> Strangler Fig: a portaria decide
No meio do código, chamada por outras partes -> Branch by Abstraction: a interface decide
Nos dois -> Comece pela interface; depois ela vira um serviço
```

> [!sim] Faça a interface pela necessidade
>
> Pergunte "o que o meu sistema precisa?", e não "o que a biblioteca velha oferece?". `envia(para, assunto)` dura; `abreConexaoSmtp()` só serve à peça velha.

> [!nao] Interface que nunca sai
>
> Trocou a peça e sobrou uma camada que só repassa? Às vezes vale manter, às vezes é só um degrau a mais. Decida, e apague a chave com certeza.

> [!atencao] As duas passam no mesmo teste
>
> Escreva **um** conjunto de testes para a interface e rode com a velha e com a nova. É a [foto](/conceitos/testes-de-caracterizacao) outra vez.
