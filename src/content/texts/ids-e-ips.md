> [!definicao]
>
> **IDS** é um sistema que **observa** o tráfego da rede e **avisa** quando reconhece algo suspeito. **IPS** faz o mesmo estando **no caminho**, e por isso consegue **barrar**.

> [!analogia] O apito e a catraca
>
> Na piscina, alguém corre na beirada. O **monitor** apita: “ei, sem correr!” Ele viu, avisou, e o menino pode ou não parar. Já a **catraca** da entrada não apita. Quem não tem a carteirinha **não passa**. Só que, no dia em que a catraca enlouquece, **ninguém** entra. Um apito errado irrita. Uma catraca errada **fecha a piscina**.

```animacao
apito-e-a-catraca-cy
```

## Onde cada um fica

**IDS: recebe uma cópia**

```fluxo
Internet
Switch copia o tráfego
Servidor recebe normalmente
Ao lado: o IDS lê a cópia e avisa
```

O IPS muda a posição:

**IPS: fica no meio**

```fluxo
Internet
IPS decide: passa ou não
Servidor
```

| | IDS | IPS |
| --- | --- | --- |
| Se errar para mais | Alerta à toa | **Bloqueia gente de verdade** |
| Se cair | Você fica cego | A rede pode parar |
| Atraso | Nenhum | Pequeno |
| Bom para começar | **Sim** | Depois |

## Como ele reconhece

- **Assinatura:** um padrão conhecido. Preciso, e cego para o que é novo.
- **Anomalia:** foge do normal. Pega novidade, e reclama do evento da escola.
- **Reputação:** o endereço está em uma lista ruim. Listas envelhecem rápido.

No [laboratório de defesa](/conceitos/laboratorio-de-defesa), o Suricata leu uma captura e mostrou os alertas. O mesmo programa funciona nos dois modos: a regra que começa com `alert` avisa, e a que começa com `drop` descarta.

## E com tudo cifrado?

O conteúdo ficou escondido, e isso é bom. [Ainda se vê](/conceitos/o-que-o-trafego-cifrado-ainda-revela) bastante:

| Dá para ver | Serve para |
| --- | --- |
| Endereços, portas, horários, volume | Dados saindo, máquina que nunca conversou |
| Nome no começo do TLS, quando não cifrado | Destino fora do costume |
| Consultas de DNS que passam pelo seu servidor | Domínio criado ontem |
| Certificado interno estranho | Serviço que ninguém pediu |

Para o conteúdo, o olho certo está nas **pontas**: o log da aplicação e o [EDR](/conceitos/edr-e-xdr).

## Do aviso ao bloqueio

**Uma regra por vez**

```fluxo
Ligue como alerta por 30 dias
Conte: quantos eram reais?
Zero engano? Vire bloqueio
Avise a equipe e deixe um jeito de desligar
Revise a cada três meses
```

- [ ] O sensor vê a rede dos servidores, e não só a entrada da internet
- [ ] As regras se atualizam sozinhas
- [ ] Sei se ele está **perdendo pacotes** quando o movimento cresce
- [ ] Existe uma decisão escrita: se o IPS cair, passa tudo ou para tudo?

> [!nao] Ligar todas as regras em modo bloqueio
>
> São dezenas de milhares, muitas para produtos que você nem tem. Na segunda-feira, a folha de pagamento não sai. Ative o que combina com a **sua** casa.

> [!atencao] Só na porta é pouco
>
> Um sensor só na saída da internet não vê uma máquina atacando a vizinha. Se der para ter um só, ponha **na frente dos servidores**.
