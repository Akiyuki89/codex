> [!analogia] A busca por apartamento
>
> Primeiro você **elimina**: sem garagem, fora; caro demais, fora. Depois **compara** os que sobraram: mais perto, mais claro. Se nenhum passou na primeira etapa, você continua sem casa.

```animacao
filtro-e-nota
```

## Filtrar

- Cabe a reserva de CPU e memória?
- A máquina tem as etiquetas pedidas?
- O pod tolera os taints dela?
- O disco pode ser montado nessa zona?

## Dar nota

- Espalha as réplicas.
- Prefere quem já tem a imagem.
- Prefere quem atende às preferências de afinidade.

## Pedir uma máquina específica

```yaml
nodeSelector:
  kubernetes.io/arch: arm64
```

É o jeito simples. Para regras mais ricas, use [afinidade](/conceitos/afinidade-no-kubernetes).

> [!dominio]
>
> O scheduler só **escreve um nome** no pod. Quem sobe o container é o kubelet da máquina escolhida.

> [!atencao] Ele não reorganiza
>
> Entrou uma máquina nova e vazia? Os pods antigos continuam onde estão. Quem redistribui é o próximo deploy, ou o **Descheduler**.

> [!nao] Escrever `nodeName` à mão
>
> Pula o scheduler inteiro. Se a máquina não couber ou cair, o pod não tem para onde ir.
