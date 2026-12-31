> [!definicao]
>
> **CDN** é uma rede de computadores em muitas cidades que **guarda cópias** dos arquivos de um site. Quem visita recebe a cópia que estiver **mais perto**.

> [!analogia] O refrigerante do bairro
>
> Uma fábrica de refrigerante fica em São Paulo. Ela não manda uma garrafa por vez para cada pessoa com sede em Fortaleza: deixa um **estoque no mercado do bairro**. Você desce a rua e pega a sua. A fábrica nem fica sabendo.

```animacao
estoque-no-bairro-cloudflare
```

## Por que a distância pesa

A luz dentro de uma fibra óptica corre uns **200 mil quilômetros por segundo**. Parece muito, mas abrir uma página exige várias idas e voltas: achar o servidor, combinar o cadeado, pedir a página, pedir cada arquivo.

Este programa faz a conta do melhor caso possível, só com a física:

```js distancia.mjs
const cidades = { "São Paulo": 20, "Fortaleza": 2400, "Lisboa": 7900, "Tóquio": 18500 };
const idasEVoltas = 4; // conexão, cadeado, página e um arquivo

for (const [cidade, km] of Object.entries(cidades)) {
  const uma = (2 * km) / 200_000 * 1000;
  console.log(cidade.padEnd(10), `${uma.toFixed(1)} ms por ida e volta,`, `${(uma * idasEVoltas).toFixed(0)} ms no total`);
}
```

O resultado:

```text saída, para um servidor em São Paulo
São Paulo  0.2 ms por ida e volta, 1 ms no total
Fortaleza  24.0 ms por ida e volta, 96 ms no total
Lisboa     79.0 ms por ida e volta, 316 ms no total
Tóquio     185.0 ms por ida e volta, 740 ms no total
```

Na vida real é pior, porque o cabo faz curvas e passa por muitos aparelhos. Trocar o servidor por um mais potente não muda nenhuma dessas linhas. Só **chegar mais perto** muda.

## O caminho de um arquivo

**A primeira visita e as seguintes**

```fluxo
Alguém em Fortaleza pede a foto do site
A cidade mais próxima da Cloudflare procura a cópia e não acha
Ela busca a foto no seu servidor
Guarda uma cópia e entrega
O próximo visitante da região recebe a cópia, sem ir até o servidor
```

A primeira pessoa paga a viagem inteira. As outras, não. Cada cidade tem a **sua própria** guarda: ter cópia em Fortaleza não significa ter em Lisboa.

## O que muda para você

| Sem CDN | Com CDN |
| --- | --- |
| Todo pedido chega ao servidor | Só os pedidos sem cópia chegam |
| Quem está longe espera mais | Quem está longe pega perto |
| Pico de visitas derruba a máquina | A maior parte do pico morre na borda |
| Você paga toda a saída de dados | O provedor cobra menos saída |

Na Cloudflare, **borda** é o nome dado a esses computadores próximos do visitante. **Origem** é o seu servidor. Essas duas palavras aparecem no módulo inteiro.

## O que uma CDN não faz

- **Não apressa a conta que só o servidor faz.** Se a página demora dois segundos consultando o banco, ela continua demorando, a não ser que a página pronta possa ser [guardada](/conceitos/guardar-html-no-cache).
- **Não é hospedagem.** Os arquivos originais seguem no seu servidor. Para publicar o site inteiro na borda, o caminho é outro: [Workers](/conceitos/workers-ou-pages).
- **Não é backup.** As cópias somem sozinhas quando ficam paradas.

## Na Cloudflare, já vem ligada

Não existe um botão "ligar a CDN". Basta o nome estar na [nuvem laranja](/conceitos/nuvem-laranja-e-nuvem-cinza). A CDN está em todos os planos, inclusive o grátis. A empresa informa, em dezembro de 2026, presença em **348 cidades**; os detalhes estão em [a rede da Cloudflare](/conceitos/rede-da-cloudflare).

O que ela guarda sem você pedir é uma lista menor do que muita gente imagina. É o assunto do [próximo artigo](/conceitos/o-que-a-cloudflare-guarda).

> [!sim] A palavra cache
>
> **Cache** (diz-se "cáxe" ou "quéche") é qualquer guarda de cópias para usar depois. O navegador tem um, o banco tem outro. A CDN é um cache compartilhado por todos os visitantes.

> [!nao] Achar que o site ficou em dia em todo lugar
>
> Cada cidade guarda a sua cópia e a joga fora no seu tempo. Depois de mudar um arquivo, alguém pode ver a versão velha por um período.

> [!atencao] O público é todo da sua cidade?
>
> A CDN ainda ajuda: tira trabalho do servidor, segura picos e entrega durante uma manutenção curta. Só o ganho de distância é que fica pequeno.
