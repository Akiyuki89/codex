> [!definicao]
>
> **Aquecer** é dar pouco trabalho a uma cópia que acabou de nascer e aumentar aos poucos, até ela receber o mesmo que as outras. Na DestinationRule, é o bloco **`warmup`**.

> [!analogia] O funcionário novo
>
> No primeiro dia, ninguém põe o novato no caixa de sábado à tarde. Ele atende uma pessoa, depois três, e em uma semana está no ritmo. Jogado na fila cheia, ele trava, a fila cresce e todos sofrem.

```animacao
funcionario-novo-istio
```

## Por que os primeiros segundos são ruins

- Java e .NET ainda estão **compilando** o que é mais usado.
- O **cache** está vazio.
- As ligações com o banco ainda vão ser abertas.

E o balanceador padrão piora: a cópia nova tem **zero** pedidos em andamento, parece a menos ocupada, e recebe uma enxurrada.

## A regra

```yaml frete-aquece.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  trafficPolicy:
    loadBalancer:
      simple: ROUND_ROBIN # vale também para LEAST_REQUEST
      warmup:
        duration: 60s # quanto dura o aquecimento
        minimumPercent: 1 # começa com 1% do que teria (sem escrever nada, seriam 10%)
        aggression: 1 # o ritmo da subida; maior que 1 sobe mais no começo
```

Há um campo antigo, `warmupDurationSecs`, que ainda aparece em exemplos. Prefira o bloco novo.

## Medido

Três cópias antigas no ar, com tráfego constante. Nasce a quarta, e contamos a parte dela a cada cinco segundos. Primeiro sem a regra, depois com ela:

```text a parte da cópia nova: sem e com aquecimento
tempo       sem    com
 0 a  5 s   22.9%  10.0%
 5 a 10 s   26.3%  18.9%
10 a 15 s   22.2%  21.1%
15 a 20 s   24.7%  22.3%
20 a 25 s   24.7%  22.8%
25 a 30 s   25.8%  23.3%
```

Com quatro cópias, a parte justa é 25%. Sem a regra, a nova recebe a parte cheia **desde o primeiro instante**. Com ela, os primeiros segundos são poupados.

Repare também no que **não** aconteceu. Pela configuração, a subida levaria o minuto inteiro, em linha reta. Aqui, a cópia nova já estava perto dos 25% muito antes. A regra diminui o tranco do começo, e não garante a porcentagem de cada segundo. Por isso, escolha a duração **medindo** no seu serviço.

```ramos
Que duração usar?
Programa que já nasce pronto (Go, Rust) -> Não precisa
Node ou Python com cache -> 30 s
Java ou .NET com muito código -> 1 a 3 min, medindo
```

## Quando não adianta

O aquecimento **compara** a nova com as antigas. Se todas nasceram agora (o primeiro lançamento, ou uma troca de todas de uma vez), todas recebem igual, e ninguém é poupado.

Funciona melhor quando poucas entram por vez: a escala automática subindo de quatro para cinco, ou uma troca com `maxSurge: 1`.

> [!sim] Primeiro, a sonda
>
> Se a cópia recebe tráfego **antes** de estar pronta, o problema é a `readinessProbe`, e o aquecimento só disfarça. Ele cuida de quem está pronto e ainda é lento.

> [!nao] Aquecimento longo com escala automática agressiva
>
> O pico chega, nascem cinco cópias, e por três minutos elas quase não ajudam. As antigas seguem afogadas, e a escala cria mais ainda. Use a menor duração que resolve.

> [!atencao] Um cliente, depois três
>
> `warmup` com duração, começo e ritmo. Ajuda quando poucas cópias novas entram entre muitas antigas. A sonda de prontidão vem antes.
