> [!definicao]
>
> Um **quadro** é uma foto da tela. O celular troca de foto pelo menos **60 vezes por segundo**, e a pressa das trocas parece movimento. Cada foto tem no máximo **16,67 milissegundos** para ficar pronta. Quem atrasa **perde o quadro**, e a pessoa vê um engasgo.

> [!analogia] Pular corda no ritmo
>
> Duas crianças batem a corda, sempre no mesmo compasso. Quem pula tem o tempo de **uma volta** para sair do chão. Se amarrar o tênis demora três voltas, a corda não espera: ela passa três vezes sem ninguém pular. A plateia não sabe do tênis. Ela só vê que **parou**.

```animacao
corda-rn
```

## A conta

Um segundo tem 1.000 milissegundos. Dividido por 60 fotos, sobram 16,67 para cada uma. Em telas de 120 Hz, que trocam 120 vezes, sobram 8,33.

```ts src/desempenho/quadros.ts
export function quadrosPerdidos(ms: number, hz = 60): number {
  return Math.floor((ms * hz) / 1000);
}
```

| Trabalho | Em 60 Hz | Em 120 Hz |
| --- | --- | --- |
| 5 ms | cabe | cabe |
| 12 ms | cabe | perde 1 |
| 50 ms | perde 3 | perde 6 |
| 200 ms | perde 12 | perde 24 |

A conta supõe que o trabalho começa junto com o quadro. Na prática, há outras tarefas no mesmo prazo, então mire **abaixo** dos 16.

## Duas cordas, não uma

O React Native tem duas threads que importam aqui. Uma thread é uma fila de trabalho: faz uma coisa por vez.

| Thread | O que faz | O que para quando ela trava |
| --- | --- | --- |
| Do **JavaScript** | O seu código, o React, as respostas de toque | Botões não respondem, contadores congelam |
| Da **tela** (principal) | Desenha, rola, move | Tudo congela, até a rolagem |

Por isso existe uma cena estranha: a lista **rola lisa**, mas o botão não responde. A tela está livre, e o JavaScript está ocupado. O caminho entre as duas está em [as threads do aplicativo](/conceitos/as-threads-do-aplicativo-no-react-native).

```ramos
O que a pessoa sente
A tela engasgou
├── Rola bem, mas o toque demora: JavaScript ocupado
├── A rolagem também para: thread da tela ocupada
└── Só engasga na primeira vez: algo está sendo criado ou carregado
```

## Ver a contagem

No menu de desenvolvimento, ligue o **Performance Monitor**. Ele mostra as duas contagens, `JS` e `UI`, enquanto você usa o aplicativo. Como abrir o menu está em [Fast Refresh e o menu de desenvolvimento](/conceitos/fast-refresh-e-o-menu-de-desenvolvimento-no-react-native).

Para saber de um engasgo pelo código, peça um aviso a cada quadro e veja quanto tempo passou desde o anterior:

```ts src/desempenho/vigia-quadros.ts
export function vigiaQuadros(aoAtrasar: (ms: number) => void, hz = 60): () => void {
  const limite = (1000 / hz) * 1.5;
  let anterior: number | undefined;
  let pedido = requestAnimationFrame(passo);

  function passo(agora: number) {
    if (anterior !== undefined && agora - anterior > limite) aoAtrasar(agora - anterior);
    anterior = agora;
    pedido = requestAnimationFrame(passo);
  }

  return () => cancelAnimationFrame(pedido);
}
```

O `requestAnimationFrame` chama a função no próximo quadro. Se a thread do JavaScript estiver presa, a chamada atrasa, e o intervalo cresce. A função devolvida desliga a vigia.

Atenção ao que ela **não** vê: só mede a thread do JavaScript. E ela própria trabalha a cada quadro. Use para investigar, e desligue depois.

## Um travamento de verdade

Fizemos um botão que prende o JavaScript por 200 ms e medimos os quadros no Chromium, com a versão web da tela:

| Como o trabalho foi feito | Maior intervalo entre quadros |
| --- | --- |
| 200 ms de uma vez | 183 ms |
| Os mesmos 200 ms em 40 pedaços de 5 ms | 16,8 ms |

O trabalho total é igual. O que mudou foi **devolver a corda** entre um pedaço e outro. A técnica está em [trabalho pesado fora da thread do JavaScript](/conceitos/trabalho-pesado-fora-da-thread-do-javascript-no-react-native).

O número vem de um navegador no computador, não de um celular. Serve para comparar os dois jeitos, não para prever o seu aparelho.

## Toque e movimento têm prazos diferentes

A documentação da Apple separa dois incômodos:

- **Demora** depois de um toque começa a ser notada entre 50 e 100 ms.
- **Tranco** em algo que se move é notado com um único quadro de atraso.

Na Feirinha, abrir a sacola em 80 ms passa. Rolar a lista de bancas com 80 ms de atraso, não.

> [!sim] Dê ao usuário uma resposta já
>
> Mude a cor do botão, mostre o “Enviando…”. A resposta visual custa pouco e cabe no quadro. O trabalho grande vem depois.

> [!atencao] Média esconde engasgo
>
> “Rodou a 58 por segundo” parece ótimo. Mas 58 quadros lisos e um buraco de 40 ms no meio é justamente o que incomoda. Olhe o **maior intervalo**, e não só a média.
