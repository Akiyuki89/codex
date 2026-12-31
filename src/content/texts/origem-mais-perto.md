> [!definicao]
>
> Quando você tem servidores em **mais de um lugar**, a **política de direcionamento** (*steering*) decide para qual deles vai cada visita: o mais **perto**, o da **região** certa ou o que está **respondendo mais rápido**.

> [!analogia] O entregador da farmácia
>
> A rede tem três lojas. O pedido pode sair da **mais próxima no mapa**, da loja que **atende o seu bairro** ou da que está **com menos trânsito agora**. Quase sempre dá na mesma. Na hora do rush, não.

```animacao
tres-farmacias-cloudflare
```

## As cinco políticas

| Política | Escolhe por | Bom para |
| --- | --- | --- |
| **Off - Failover** | A ordem da lista | Principal e reserva |
| **Random** | Sorteio com peso | Dividir por igual |
| **Geo** | Região ou país configurado por você | Regras de dados, idioma, contrato |
| **Dynamic** | O tempo de resposta medido | Velocidade |
| **Proximity** | A distância em linha reta | Muitos locais, sem configurar país por país |

Há ainda a **Least Outstanding Requests**, que olha quantos pedidos estão pendentes. Pela documentação de dezembro de 2026, só as duas primeiras vêm no balanceador comum fora do Enterprise. As outras pedem o adicional de *traffic steering*.

## Distância em linha reta

Na política **Proximity**, você marca a posição de cada pool no mapa. A conta é esta:

```js distancia.mjs
const rad = (g) => (g * Math.PI) / 180;
function km([la1, lo1], [la2, lo2]) {
  const a = Math.sin(rad(la2 - la1) / 2) ** 2 +
    Math.cos(rad(la1)) * Math.cos(rad(la2)) * Math.sin(rad(lo2 - lo1) / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(a)));
}
const pools = { Virginia: [39.0, -77.5], Frankfurt: [50.1, 8.7], Singapura: [1.35, 103.8] };
const visitas = { Manaus: [-3.1, -60.0], Lisboa: [38.7, -9.1], Toquio: [35.7, 139.7] };

for (const [de, onde] of Object.entries(visitas)) {
  const lista = Object.entries(pools).map(([p, c]) => [p, km(onde, c)]).sort((a, b) => a[1] - b[1]);
  console.log(de.padEnd(7), "->", lista[0][0].padEnd(10), lista.map(([p, d]) => `${p} ${d} km`).join(", "));
}
```

O resultado:

```text saída
Manaus  -> Virginia   Virginia 5013 km, Frankfurt 8782 km, Singapura 18205 km
Lisboa  -> Frankfurt  Frankfurt 1890 km, Virginia 5773 km, Singapura 11875 km
Toquio  -> Singapura  Singapura 5318 km, Frankfurt 9331 km, Virginia 10873 km
```

A luz na fibra anda perto de 200 mil quilômetros por segundo. Mil quilômetros custam uns **10 milésimos** entre ida e volta, no melhor caso.

## Quando o mapa engana

O cabo não segue a linha reta. Uma cidade pode estar perto no mapa e longe na rede. A política **Dynamic** usa medidas de verdade, tiradas das verificações de saúde, e acerta esses casos.

```ramos
Qual política escolher?
Comece pela razão de ter dois lugares
Quero um reserva -> Off - Failover
A lei ou o contrato manda os dados ficarem na região -> Geo
Quero a página mais rápida -> Dynamic
Tenho muitos lugares e pouca paciência -> Proximity
```

## O dado também precisa estar perto

Suponha o programa em Frankfurt e o banco na Virgínia. O visitante de Lisboa chega ao programa em 30 milésimos, mas cada consulta ao banco cruza o Atlântico. Com dez consultas em sequência:

```js consultas.mjs
const ida = { perto: 2, atlantico: 90 };
const pagina = (visitante, banco, n) => visitante + n * banco;
console.log("programa perto da pessoa, banco longe:", pagina(30, ida.atlantico, 10), "ms");
console.log("programa perto do banco, pessoa longe:", pagina(120, ida.perto, 10), "ms");
```

O resultado:

```text saída
programa perto da pessoa, banco longe: 930 ms
programa perto do banco, pessoa longe: 140 ms
```

O programa **perto do banco** ganhou de longe. Antes de espalhar servidores, pense em [cache](/conceitos/o-que-e-cdn) para o que é igual para todos e em réplicas de leitura para o resto. Nos Workers, o recurso [Smart Placement](/conceitos/smart-placement) faz essa escolha sozinho.

> [!nao] Quem decide a região é a borda
>
> No modo com proxy, a posição usada é a do centro de dados que atendeu a pessoa. No modo só DNS, é a do servidor de DNS dela, que pode estar em outro país. Mais um motivo para a nuvem laranja.

> [!atencao] Dois lugares, dois donos do mesmo dado
>
> Se as duas pontas aceitam gravações, um dia elas vão discordar: dois clientes compram a última unidade ao mesmo tempo. Defina **um lugar** que manda em cada tipo de dado antes de ligar a segunda ponta.
