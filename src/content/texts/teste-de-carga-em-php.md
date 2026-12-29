> [!definicao]
>
> **Teste de carga** é mandar muitas visitas ao sistema, de propósito, para ver como ele se comporta. **Capacidade** é o máximo que ele atende dentro da meta de tempo. O **k6** é uma ferramenta gratuita para isso: o roteiro é escrito em JavaScript.

> [!analogia] Os caminhões na ponte
>
> Antes de abrir a ponte, os engenheiros estacionam caminhões carregados nela. Primeiro dois, depois dez, com réguas medindo quanto ela cede. Melhor descobrir o limite **num domingo, com a ponte vazia**, do que na véspera do feriado, com gente em cima.

```animacao
caminhoes-na-ponte-php
```

:::perigo
Teste apenas sistemas seus, em um ambiente separado. Mandar milhares de visitas a um site alheio é um ataque, mesmo sem intenção. Avise também quem cuida do servidor e confira as regras do provedor.
:::

## O roteiro

A página de catálogo leva cerca de 100 ms, quase tudo esperando o banco. O FPM tem 8 trabalhadores:

```js carga.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '5s', target: 20 },    // sobe até 20 pessoas
    { duration: '10s', target: 20 },   // fica
    { duration: '3s', target: 0 },     // desce
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],    // menos de 1% de erro
    http_req_duration: ['p(95)<300'],  // 95% em até 300 ms
  },
};

export default function () {
  const r = http.get('http://127.0.0.1:8080/catalogo');
  check(r, { 'respondeu 200': (r) => r.status === 200 });
  sleep(0.3);                          // a pessoa lê a tela
}
```

- **`stages`** são as fases: quantas pessoas simuladas, e por quanto tempo.
- **`thresholds`** são as metas. Se uma falhar, o k6 termina com erro, e dá para usar no pipeline.
- **`sleep`** faz diferença: gente de verdade para e lê. Sem ele, vinte pessoas simuladas valem por muito mais.

```bash
k6 run carga.js
```

```text saída
    http_req_duration
    ✓ 'p(95)<300' p(95)=102.22ms
    http_req_failed
    ✓ 'rate<0.01' rate=0.00%
    ✓ respondeu 200
    http_req_duration..............: avg=101.66ms min=101.27ms med=101.55ms max=105.95ms p(90)=102.04ms p(95)=102.22ms
      { expected_response:true }...: avg=101.66ms min=101.27ms med=101.55ms max=105.95ms p(90)=102.04ms p(95)=102.22ms
    http_req_failed................: 0.00%  0 out of 710
    http_reqs......................: 710    39.203988/s
    iteration_duration.............: avg=402.43ms min=401.48ms med=402.4ms  max=406.55ms p(90)=402.94ms p(95)=403.15ms
```

As metas passaram. A linha `http_reqs` diz quantas visitas por segundo foram atendidas.

## Até onde vai

Agora subindo em degraus, alguns segundos em cada um, para achar o ponto em que quebra:

```text saída
  10 pessoas:   25 por segundo, p95   103 ms, erros 0.0%
  30 pessoas:   72 por segundo, p95   104 ms, erros 0.0%
  60 pessoas:   77 por segundo, p95   509 ms, erros 1.6%
 120 pessoas:  246 por segundo, p95   532 ms, erros 69.2%
```

Leia de cima para baixo:

1. De 10 para 30 pessoas, as visitas atendidas triplicam, e o tempo não muda. Há folga.
2. Com 60, **as visitas por segundo param de subir**, e o tempo dispara. Essa é a capacidade.
3. Com 120, a quantidade parece subir de novo. É ilusão: a maior parte são **recusas**, que saem rápido. A fila do FPM encheu.

Por isso nunca leia as visitas por segundo sem olhar os erros ao lado.

A conta confere: 8 trabalhadores, cada um ocupado cerca de 105 ms por visita, dão no máximo uns 76 por segundo.

## Achar o gargalo

O teste diz **quando** quebra. O motivo está nos outros números, olhados durante o teste:

| O que você vê | Provável limite |
| --- | --- |
| Processador folgado e fila no FPM | poucos trabalhadores, ou espera longa por algo |
| Processador em 100% | código, ou falta de servidor |
| Consultas lentas crescendo | índice, trava ou limite de conexões |
| Memória acabando | trabalhadores demais |
| Tudo folgado e mesmo assim lento | a máquina que gera a carga, ou a rede |

Conserte um e rode de novo. O gargalo **vai aparecer em outro lugar**, e isso é progresso.

Com 32 trabalhadores no lugar de 8, o mesmo teste de 120 pessoas:

```text saída
 120 pessoas:  291 por segundo, p95   108 ms, erros 2.2%
```

## Tipos de teste

| Tipo | Como | Pergunta |
| --- | --- | --- |
| Carga | o movimento esperado | cumprimos a meta? |
| Estresse | subir até quebrar | onde é o limite, e como ele quebra? |
| Pico | subir de repente | aguentamos a promoção? |
| Duração | horas seguidas | a memória cresce? o disco enche? |

## Para o teste valer

- [ ] Dados parecidos com os reais, em quantidade.
- [ ] Um roteiro que faz o que as pessoas fazem: ver, buscar e, às vezes, comprar.
- [ ] Endereços variados, para o cache não responder tudo.
- [ ] A ferramenta em outra máquina. Aqui tudo dividiu o mesmo computador, então os números valem só para comparar.
- [ ] Serviços externos trocados por imitações. Não teste o provedor de pagamento por acidente.
- [ ] Alguém olhando as métricas durante o teste.

> [!nao] Capacidade não é meta de uso
>
> Se quebra em 76 visitas por segundo, não planeje viver em 70. Uma folga de metade absorve um pico, um servidor que caiu e o crescimento do mês. Refaça o teste antes de datas grandes, como o Dia das Mães.

> [!atencao] O que fica
>
> Suba aos poucos até as visitas por segundo pararem de crescer. Esse é o limite. Ache o gargalo, conserte e repita, sempre no que é seu.
