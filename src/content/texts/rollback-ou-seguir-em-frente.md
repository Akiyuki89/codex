> [!definicao]
>
> ***Rollback*** é **voltar** para a versão anterior. ***Roll forward*** é publicar depressa uma versão nova com o conserto. O plano diz qual usar, quem decide e em quanto tempo.

> [!analogia] A trilha na montanha
>
> O guia combina no começo: "se às 14h não chegamos ao rio, **voltamos**". Lá em cima, cansado e perto do topo, todo mundo quer insistir. A regra foi escrita por alguém descansado, e é por isso que ela funciona. E há um ponto, depois da corda, em que descer é mais perigoso que seguir.

```animacao
trilha-com-horario-arq
```

## Voltar primeiro, entender depois

```js minutos.mjs
const porMinuto = 40; // pedidos que falham
const planos = {
  "achar o defeito e consertar": { perceber: 5, entender: 35, consertar: 20, publicar: 15 },
  "voltar a versão e só depois investigar": { perceber: 5, decidir: 2, voltar: 3 },
};
for (const [nome, p] of Object.entries(planos)) {
  const total = Object.values(p).reduce((a, b) => a + b);
  console.log(`${nome}: ${total} min, ${total * porMinuto} pedidos perdidos`);
}
```

O resultado:

```text saída
achar o defeito e consertar: 75 min, 3000 pedidos perdidos
voltar a versão e só depois investigar: 10 min, 400 pedidos perdidos
```

O segundo caminho não resolve o defeito. Ele tira as pessoas da frente dele, e a investigação acontece com calma.

## Quando voltar não dá

```ramos
O que a versão nova já fez?
Só mostrou telas -> Volte sem medo
Gravou dados que a velha também lê -> Volte
Gravou em um formato que a velha não entende -> Não volte: conserte para a frente
Apagou ou transformou dados -> Não volte: precisa do backup
Mandou 5 mil e-mails errados -> Nenhuma volta desfaz: avise as pessoas
```

Por isso [expandir e contrair](/conceitos/expandir-e-contrair) vale tanto: ele empurra o **ponto sem retorno** para o último passo, quando a versão nova já provou que funciona.

## O ponto sem retorno

Em uma migração, marque esse ponto no plano, em vermelho:

| Etapa | Volta em |
| --- | --- |
| Novo recebe cópia dos dados | Imediato: desligue |
| Novo responde às leituras | Segundos: uma chave |
| Novo é o dono, e o antigo acompanha | Minutos: troque o dono |
| **Antigo para de acompanhar** | Horas, com perda |
| Antigo apagado | Nunca |

Antes de cruzar a linha em negrito, exija mais do que nas outras: duas semanas no ar, um fim de mês, conferência zerada.

## O bilhete do lançamento

Escreva **antes**, em cinco linhas:

```text o plano de volta
Volto se:        erro acima de 1% por 5 minutos, ou pagamento caindo 10%
Quem decide:     quem estiver de plantão, sem pedir licença
Como:            apontar /frete para o antigo na portaria (comando no roteiro)
Tempo medido:    40 segundos, no ensaio de terça
Não volto após:  o passo 6 (o antigo deixa de receber cópia)
```

A segunda linha evita a cena clássica: doze pessoas em uma chamada, todas sabendo o que fazer, e ninguém com coragem de fazer.

> [!sim] Volte de propósito
>
> No primeiro lançamento, vá até 10%, volte e vá de novo. Custa dez minutos, e agora todo mundo sabe que funciona.

> [!nao] "Falta só um detalhe"
>
> Depois de 40 minutos fora do ar, o conserto parece sempre a cinco minutos. O horário limite do bilhete existe para essa hora.

> [!atencao] Voltar não é derrota
>
> Equipes que voltam sem drama lançam mais vezes e com passos menores. A conversa sobre o motivo vem depois, sem procurar culpado: veja [Blameless postmortem](/conceitos/blameless-postmortem).
