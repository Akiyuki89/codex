> [!definicao]
>
> O **SOC** reúne pessoas, processos e ferramentas para **perceber e tratar** eventos de segurança o tempo todo. É a sala de onde se vigia, mesmo que não exista sala.

> [!analogia] Os salva-vidas da praia
>
> Na praia, um **salva-vidas** fica na torre e varre a água com os olhos. Viu um braço estranho? Avisa a **dupla** que entra no mar. Se for grave, chamam o **helicóptero**. Ninguém da torre sai nadando e deixa a praia sem olhos. E, no fim do dia, todos se reúnem: “aquela corrente apareceu de novo, vamos **mudar a placa** de lugar”.

```animacao
salva-vidas-da-praia-cy
```

## Quem faz o quê

| Nível | Trabalho | Entrega |
| --- | --- | --- |
| **N1**, triagem | Ler o alerta, juntar contexto, decidir | Fechado com motivo, ou passado adiante |
| **N2**, investigação | Entender o tamanho, conter | Linha do tempo, contenção |
| **N3**, especialista | Caça, perícia, casos difíceis | Regra nova, causa raiz |
| **Detecção** | Criar e ajustar regras | Menos ruído |
| **Coordenação** | Falar com a direção, decidir prioridades | Decisões registradas |

Em uma equipe pequena, a mesma pessoa usa vários chapéus. Vale dizer em voz alta qual chapéu está na cabeça: “agora estou coordenando, não investigando”.

## Passar adiante sem perder nada

O pior pedido é “olha isso aqui, parece estranho”. Combine um formato:

```text passagem.txt
O QUE     Conta suporte2 criada em portal, 28/12, 23h20
QUEM      Pela conta deploy, que só a automação usa
ONDE      Origem 198.51.100.7, nunca vista antes
JÁ FIZ    Conferi a janela de mudança: não havia nenhuma
NÃO SEI   Como a senha da deploy vazou
PEÇO      Autorização para bloquear a deploy agora
```

Quem recebe começa do ponto em que você parou.

## Próprio, contratado ou misto

| Modelo | Bom | Cuidado |
| --- | --- | --- |
| **Próprio** | Conhece a casa | Vigiar 24 horas pede umas oito a dez pessoas |
| **Contratado** | Começa rápido, cobre a madrugada | Não conhece o seu normal |
| **Misto** | Eles vigiam, você decide | O combinado precisa ser claro |

A conta do 24 horas surpreende. Uma semana tem 168 horas. Uma pessoa trabalha umas 40, tira férias e adoece. Só para ter **duas** por turno já se passa de oito.

No contrato, escreva: em quanto tempo avisam, **quem** pode desligar uma máquina, o que acontece às três da manhã de domingo e a quem pertencem os logs se o contrato acabar.

## Um SOC mínimo para uma escola

- [ ] Logs em um lugar só, com alertas por mensagem
- [ ] De segunda a sexta, meia hora por dia olhando a fila
- [ ] Só **alertas graves** tocam à noite: conta de administrador nova, backup apagado, login de emergência
- [ ] Duas pessoas revezando o plantão, com folga depois
- [ ] Reunião quinzenal: que regra incomodou? Que regra faltou?

> [!nao] Medir o SOC pela quantidade
>
> “Tratamos 40 mil alertas” costuma significar 39.900 alarmes falsos. Pergunte quantos levaram a uma **ação**, e o que mudou para o resto não voltar.

> [!atencao] Separe tempo para melhorar
>
> Se toda hora é de fila, a fila nunca diminui. Reserve uma parte fixa da semana, como um dia em cinco, para ajustar regras e automatizar. É o único remédio que reduz o cansaço.
