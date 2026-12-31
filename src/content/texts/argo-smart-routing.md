> [!definicao]
>
> O **Argo Smart Routing** escolhe, a cada momento, o **caminho mais rápido** entre a cidade que atendeu o visitante e o seu servidor. Ele desvia de trechos congestionados.

> [!analogia] O aplicativo de trânsito
>
> A avenida é o caminho **mais curto**, e está parada. O aplicativo manda você por três ruas menores. O trajeto é **mais longo**, e você chega antes. Amanhã, com a avenida livre, ele muda de ideia.

```animacao
desvio-do-transito-cloudflare
```

## Onde ele atua

A internet comum escolhe rotas por acordos entre empresas, e não por velocidade. A Cloudflare mede o tempo entre as próprias cidades o tempo todo e pode levar o pedido por dentro da sua rede.

O programa abaixo acha o melhor caminho em um mapa de brinquedo, com tempos inventados. O método é o de Dijkstra, o mesmo dos aplicativos de mapa:

```js rotas.mjs
const mapa = (congestionado) => ({
  "São Paulo": { Miami: congestionado ? 290 : 110, Fortaleza: 45 },
  Fortaleza:   { Miami: 80, Lisboa: 75 },
  Miami:       { Dallas: 30 },
  Lisboa:      { Dallas: 120 },
  Dallas:      {},
});

function melhor(rede, de, para) {
  const fila = [[0, [de]]];
  while (fila.length) {
    fila.sort((a, b) => a[0] - b[0]);
    const [custo, caminho] = fila.shift();
    const aqui = caminho.at(-1);
    if (aqui === para) return `${caminho.join(" > ")}  (${custo} ms)`;
    for (const [vizinha, ms] of Object.entries(rede[aqui]))
      if (!caminho.includes(vizinha)) fila.push([custo + ms, [...caminho, vizinha]]);
  }
}

console.log("trânsito livre:      ", melhor(mapa(false), "São Paulo", "Dallas"));
console.log("trecho congestionado:", melhor(mapa(true), "São Paulo", "Dallas"));
```

O resultado:

```text saída
trânsito livre:       São Paulo > Miami > Dallas  (140 ms)
trecho congestionado: São Paulo > Fortaleza > Miami > Dallas  (155 ms)
```

Quando o trecho direto piorou, passar por mais uma cidade ficou melhor.

## O que ele não acelera

O Argo age no trecho **borda até a origem**. Um arquivo que está no cache nem usa esse trecho. Por isso a ordem certa é:

1. Guardar o que dá para guardar, inclusive [HTML](/conceitos/guardar-html-no-cache).
2. Ligar o [Tiered Cache](/conceitos/tiered-cache), que está em todos os planos.
3. Medir o que sobrou. Se o tempo até a origem ainda pesa, considere o Argo.

```ramos
O Argo compensa?
Como é o seu tráfego?
Visitantes e servidor na mesma cidade -> não, quase não há caminho a escolher
Público em outros continentes, páginas montadas na hora -> sim, é o caso ideal
Quase tudo sai do cache -> pouco ganho
API usada no mundo todo, com respostas pequenas -> costuma valer
```

## Preço

É pago por uso. A página de planos de dezembro de 2026 traz o pacote **Smart Shield + Argo Smart Routing** a partir de **US$ 5 por mês**, e a documentação de cobrança diz que o **primeiro GB** está incluído. Dali em diante, conta o volume que passa. O preço por GB aparece na hora de contratar; anote-o antes de confirmar.

Tráfego de ataque barrado pela Cloudflare **não** entra na conta. Mesmo assim, ligue o aviso de gasto: em **Notifications**, escolha **Usage Based Billing** e um limite. Leia também [controlar gastos na Cloudflare](/conceitos/controlar-gastos-na-cloudflare).

## Ligando e medindo

A chave está na página **Argo Smart Routing**, ou no conjunto do [Smart Shield](/conceitos/smart-shield), onde o recurso mora hoje. É preciso ter uma forma de pagamento cadastrada.

O resultado fica em **Analytics > Performance**: um gráfico compara o tempo de resposta **com** e **sem** o Argo, e um mapa mostra o ganho por cidade. Os detalhes só aparecem depois que ele cuidar de pelo menos **500 pedidos em 48 horas**.

A Cloudflare anuncia páginas 30% mais rápidas, em média. É a média dela, com clientes dela. O número que vale é o do seu gráfico.

> [!nao] Ligar para consertar um servidor lento
>
> Se a página leva dois segundos para ser montada, o melhor caminho do mundo economiza alguns milésimos no fim. Olhe o tempo de resposta do servidor primeiro.

> [!atencao] Teste por um mês
>
> Ligue, espere duas semanas, olhe o gráfico e o valor cobrado. Se o mapa mostrar ganho só em cidades onde você não tem clientes, desligue sem culpa.
