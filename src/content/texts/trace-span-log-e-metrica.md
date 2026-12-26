> [!definicao]
>
> São quatro visões do mesmo acontecimento. **Métrica** é um número no tempo. **Trace** é o caminho de uma requisição, formado por **spans**. **Log** é a anotação de um instante.

> [!analogia] O exame de saúde
>
> **Métrica:** o termômetro diz que há febre. **Trace:** o raio X mostra onde está. **Span:** um osso da imagem. **Log:** o prontuário, onde alguém escreveu o que aconteceu.

```animacao
febre-raio-x-prontuario
```

## Lado a lado

| | Métrica | Trace | Log |
| --- | --- | --- | --- |
| Responde | Quanto? Está pior? | Onde demorou? | O que houve exatamente? |
| Exemplo | 3% de erro no checkout | O pagamento levou 2 s | “cartão recusado: saldo” |
| Fala de | Muitas requisições | Uma requisição | Um instante |
| Custo | Baixo | Médio | Alto em volume |
| Guardar | Tudo, por meses | Uma amostra | Pouco tempo |

## A ordem da investigação

```fluxo
O alerta de uma métrica dispara
Abra traces lentos daquele momento
Ache o span culpado
Leia os logs com o mesmo trace_id
```

> [!sim] O exemplar é o atalho
>
> Um **exemplar** é um `trace_id` pendurado em um ponto do gráfico. Você clica no pico de lentidão e cai direto em uma requisição que estava lá.

> [!atencao] E os profiles?
>
> O **profile** é o quarto sinal: mostra qual função gasta CPU ou memória. O suporte ainda está amadurecendo, então confira o estado na sua linguagem.
