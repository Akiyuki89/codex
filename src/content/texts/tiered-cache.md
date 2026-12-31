> [!definicao]
>
> **Tiered Cache** organiza as cidades da Cloudflare em **camadas**. Quando a cidade perto do visitante não tem a cópia, ela pergunta a uma **cidade central** antes de incomodar o seu servidor.

> [!analogia] A biblioteca do bairro
>
> Sem combinação, cada biblioteca de bairro que não tem um livro **liga para a editora**. São quarenta ligações pelo mesmo livro. Com combinação, todas ligam para a **biblioteca central**, e só ela fala com a editora.

```animacao
biblioteca-central-cloudflare
```

## O problema que ela resolve

A Cloudflare tem centenas de cidades, e cada uma tem a sua guarda. Um arquivo novo pode ser buscado na sua origem **uma vez por cidade**. Se o público é espalhado, isso soma muito.

Esta simulação sorteia visitas entre 40 cidades e 300 arquivos e conta as idas à origem. É uma conta de papel, sem rede:

```js camadas.mjs
let s = 7;
const sorteio = (n) => (s = (s * 48271) % 2147483647) % n; // sempre a mesma sequência

function simular(comCamadas) {
  const guardas = Array.from({ length: 40 }, () => new Set());
  const central = new Set();
  let naOrigem = 0;
  s = 7;
  for (let i = 0; i < 20_000; i++) {
    const cidade = guardas[sorteio(40)];
    const arquivo = sorteio(300);
    if (cidade.has(arquivo)) continue;
    if (!comCamadas || !central.has(arquivo)) naOrigem++;
    central.add(arquivo);
    cidade.add(arquivo);
  }
  return naOrigem;
}

console.log("cada cidade por si:  ", simular(false), "idas à origem");
console.log("com a cidade central:", simular(true), "idas à origem");
```

O resultado:

```text saída
cada cidade por si:   9718 idas à origem
com a cidade central: 300 idas à origem
```

O visitante continua sendo atendido na cidade dele. O que muda é **quem** a cidade consulta quando falta a cópia.

## Os tipos

| Tipo | Como escolhe a central | Planos |
| --- | --- | --- |
| **Smart** | Uma só, a mais próxima da sua origem, achada por medição | Todos |
| **Generic Global** | Um conjunto de centrais por região | Enterprise |
| **Regional** | Uma parada extra na região, antes da central | Enterprise |
| **Custom** | Desenhado com a equipe da Cloudflare | Enterprise |

Para a maioria dos sites, o **Smart** é o certo: a cidade central fica perto do seu servidor, e a viagem mais longa acontece dentro da rede da Cloudflare.

## Ligando

A documentação de dezembro de 2026 descreve assim: no painel, em **Caching > Tiered Cache**, ligue a opção e escolha a topologia **Smart**. O recurso também aparece dentro do [Smart Shield](/conceitos/smart-shield), que reúne as proteções da origem.

Para conferir, olhe o painel de cache alguns dias depois: a parte servida pela origem deve cair. Nos cabeçalhos quase nada muda; o `HIT` pode ter vindo da central.

## Quando rende mais

- Público espalhado por muitas cidades ou países.
- Muitos arquivos com poucas visitas cada um, a chamada **cauda longa**.
- Origem que cobra por dado enviado, como as nuvens públicas.
- Depois de uma [limpeza](/conceitos/limpar-o-cache-da-cloudflare), porque só uma cidade precisa buscar de novo.

E quando rende pouco: público todo em uma cidade, ou site quase sem nada guardado. Página `DYNAMIC` não passa pelas camadas.

**Um pedido sem cópia, com camadas**

```fluxo
A cidade do visitante procura e não acha
Pergunta à cidade central
A central tem a cópia e devolve
A cidade do visitante guarda e entrega
A origem nem ficou sabendo
```

## Origem em nuvem pública

Endereços da AWS, do Google Cloud, da Azure e da Oracle podem responder de vários lugares ao mesmo tempo, o que confunde a medição do Smart. Para esses casos dá para **informar a região** da nuvem na configuração. Vale fazer isso logo ao ligar.

> [!sim] Dois níveis, dois problemas
>
> O Tiered Cache reduz **quantas vezes** a origem é chamada. O [Argo](/conceitos/argo-smart-routing) escolhe **o caminho** até ela. Um não substitui o outro.

> [!nao] Trocar o servidor de lugar com o Smart ligado
>
> Ao mudar o IP da origem para outro país, a cidade central pode mudar junto, e a nova começa vazia. Espere um aumento de `MISS` por um tempo e faça a troca em horário calmo.

> [!atencao] E se eu quiser guardar por meses?
>
> As camadas ainda expulsam o que ninguém pede. Para guardar de verdade, com espaço próprio, existe o [Cache Reserve](/conceitos/cache-reserve), que é pago.
