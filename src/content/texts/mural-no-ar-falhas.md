> [!definicao]
>
> Um **teste de falha** quebra algo de propósito, em lugar seguro, para saber o que acontece antes que aconteça sozinho.

> [!analogia] O simulado de incêndio
>
> Ninguém põe fogo no prédio. Mas todo mundo desce a escada **uma vez**, e descobre que a porta do quinto andar estava trancada.

```animacao
simulado-de-incendio-mural
```

## Como foi feito

Um programa abre dez visitas ao mesmo tempo e pede `/avisos` sem parar, pelo Caddy. No meio, quebramos alguma coisa. No fim, ele conta as respostas. Foi assim nos casos 1, 2 e 3. No caso 4, os pedidos foram feitos à mão. O caso 5 é coberto por um [teste automático](/conceitos/mural-no-ar-testes-e-entrega).

## 1. Uma cópia morre

```bash
docker kill mural-api-azul-1
```

| Respostas certas | Erros | A mais demorada |
| --- | --- | --- |
| 73.547 | 0 | 262 ms |

O Caddy percebeu a conexão recusada, mandou o pedido para a verde e deixou a azul de lado.

## 2. A versão nova está quebrada

A versão 3 liga, mas `/pronto` sempre dá erro:

```text
Banco em dia.
api-azul não ficou pronta com 3.
Voltando para 2.
```

| Respostas certas | Erros |
| --- | --- |
| 290.998 | 0 |

A verde nunca foi tocada. Quem publicou recebeu um erro. Quem visitava não soube de nada.

## 3. A mesma troca, com uma cópia só

| Cópias | Respostas certas | Erros 503 | A mais demorada |
| --- | --- | --- | --- |
| Duas | 156.603 | 0 | 113 ms |
| Uma | 50.406 | 10 | 5.016 ms |

Dez erros parece pouco. Eram **todas** as dez visitas que estavam na fila naquele momento: esperaram cinco segundos e receberam erro.

## 4. O banco para

```text
/avisos   503   2,0 s
/avisos   503   5,0 s
/saude    200   {"ok":true,"versao":"2"}
/pronto   503   {"pronto":false,"motivo":"banco"}
```

A API continua ligada e diz o motivo. Quando o banco voltou, o mural respondeu em **meio segundo**, sem reiniciar nada.

## 5. A internet do vizinho cai no meio

O front tenta três vezes, com a mesma [chave](/conceitos/mural-no-ar-api). Se nenhuma funciona, o texto **continua no formulário**, e o próximo clique usa a chave de antes. O aviso não se perde e não duplica.

## O desligamento educado

**O que a cópia velha faz ao receber SIGTERM**

```fluxo
Responde 503 em /pronto
O Caddy percebe em um segundo e para de mandar visitas
Espera 3 segundos
Termina os pedidos em andamento
Fecha as conexões com o banco e sai
```

> [!sim] Repita os testes a cada mudança no Compose ou no Caddyfile
>
> Uma linha apagada sem querer só aparece na próxima falha de verdade.

> [!nao] Fazer isso em produção para "ver se funciona"
>
> Use uma cópia do projeto em outra pasta, com outro nome e outra porta.

> [!atencao] O que continua frágil
>
> É um VPS só. Se a máquina inteira cair, o front aparece, e a API não. Para isso, o próximo passo é uma segunda máquina, e o banco fora dela.
