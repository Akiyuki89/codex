> [!definicao]
>
> A **liberação gradual** entrega a versão nova a uma parte das pessoas e aumenta aos poucos, enquanto você observa. A **volta atrás** é o plano para quando algo sai errado. Em um site, você troca o servidor e pronto. No celular, o pacote **já está no bolso** de quem baixou.

> [!analogia] Entrar devagar na piscina gelada
>
> Primeiro o dedão. Se a água estiver boa, os joelhos. Depois a cintura. A cada passo você espera um pouco e sente. Se gelar demais, para onde está, sem mergulhar. Mas repare: o pé que já molhou **não desmolha**. Parar evita que o resto congele. Secar o pé é outro trabalho.

```animacao
piscina-rn
```

## Como cada loja faz

| | Google Play | App Store |
| --- | --- | --- |
| Quem decide o ritmo | Você, qualquer porcentagem | A Apple: 1, 2, 5, 10, 20, 50 e 100% |
| Quanto demora | O que você quiser. Não sobe sozinha | Sete dias, um passo por dia |
| Parar | Sim. Quem recebeu fica com ela | Sim, por até 30 dias no total |
| Primeira versão | Sai para todos, sem etapas | Sai para todos |
| Quem baixa à mão | Entra no sorteio | Recebe a nova desde o primeiro dia |

A última linha engana muita gente. Na App Store, as etapas valem só para a atualização **automática**. Quem abre a loja e toca em “atualizar” passa na frente.

Pela EAS, a porcentagem do Android vai no `eas.json`:

```json eas.json (trecho)
{
  "submit": {
    "production": {
      "android": { "track": "production", "releaseStatus": "inProgress", "rollout": 0.05 }
    }
  }
}
```

O `0.05` é 5%. Para aumentar ou parar, use o Play Console.

## Quanto tempo esperar

“Subimos para 1% e ninguém reclamou” parece bom sinal. Com 5.000 pessoas, 1% são 50. Se nenhuma das 50 teve falha, qual é o pior caso ainda possível?

```ts src/dominio/teto-da-falha.ts
/** Pior taxa de falha compatível com "ninguém falhou", com 95% de confiança. */
export function tetoDaFalha(pessoas: number): number {
  return 1 - 0.05 ** (1 / pessoas);
}

/** Chance de ver ao menos uma falha, se ela atinge esta fração das pessoas. */
export function chanceDeVer(taxa: number, pessoas: number): number {
  return 1 - (1 - taxa) ** pessoas;
}
```

| Pessoas sem falha | A taxa ainda pode ser de até | Chance de ter visto uma falha que atinge 1% |
| --- | --- | --- |
| 50 | 5,8% | 39% |
| 100 | 3,0% | 63% |
| 300 | 1,0% | 95% |
| 500 | 0,6% | 99% |

Com 50 pessoas, uma falha que derruba uma em cada cem passaria despercebida em seis de cada dez tentativas. A regra de bolso é **três dividido pelo número de pessoas**.

O tempo também conta. Dois dias úteis não testam o sábado, que é quando a feira acontece. Só aumente depois de passar por um ciclo inteiro de uso.

## Deu errado: o que fazer

```ramos
Que tipo de problema é?
> Só JavaScript | Publique a correção [pelo ar](/conceitos/atualizacoes-pelo-ar-com-eas-update)
> Uma função nova | Desligue a [chave](/conceitos/feature-flags-no-react-native) dela no servidor
> Parte nativa | Pare a liberação e envie um pacote novo
> O servidor | Volte o servidor. O aplicativo não precisa mudar
```

E a volta de verdade? A loja não aceita o pacote antigo, porque o [número de build](/conceitos/versoes-e-numeros-de-build-no-react-native) precisa subir. Pegue o código da versão boa, aumente o número e publique como se fosse nova. O público vê a `1.5.1`, que por dentro é a `1.4.0`.

A Apple tem um pedido de **revisão urgente** para falha grave. Descreva como repetir o defeito.

## O que não volta

O código volta. Os **dados**, nem sempre. Se a 1.5.0 mudou uma tabela no banco do celular, a 1.4.0 abre um banco que não conhece.

O jeito seguro é dividir em dois lançamentos:

1. A primeira versão **acrescenta** a coluna nova e continua preenchendo a velha.
2. A seguinte, semanas depois, para de usar a velha.

Assim, a qualquer momento, a versão anterior ainda sabe ler o que está gravado. O mesmo vale para a resposta do servidor: acrescente campos, não troque o sentido dos que existem.

> [!sim] Combine o limite antes
>
> “Paramos se mais de 0,5% das sessões caírem.” Escrito na véspera, ninguém discute no calor da hora. Escreva também quem aperta o botão.

> [!nao] Liberar na sexta à tarde
>
> A feira é no sábado de manhã, e a equipe está longe. Comece quando houver gente para olhar nos dois dias seguintes.

> [!atencao] Parado não é consertado
>
> Quem recebeu a versão ruim continua com ela até sair a próxima. Parar é o primeiro passo, e a correção vem logo atrás.
