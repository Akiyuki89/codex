> [!definicao]
>
> As plataformas combinam **sistemas automáticos, revisão humana e denúncias** para achar abuso. Entender isso em linhas gerais ajuda a **ler um bloqueio** e a não parecer suspeito por descuido.

> [!analogia] O bilhete da mãe
>
> “Senhora professora, meu filho faltou por estar doente. Ass.: Mãe.” A letra é do aluno, a caneta é do aluno, e a mãe escreve “voçê” igualzinho a ele. A professora não precisa de perícia. **Nenhum detalhe prova. O conjunto conta a história.** E, às vezes, a mãe escreveu mesmo, e a conversa resolve.

```animacao
bilhete-da-mae-trafego
```

## As camadas

**Um anúncio sendo observado**

```fluxo
Antes: o sistema lê texto, imagem e página.
No ar: novas verificações, com o conteúdo mudando ou não.
Pessoas denunciam, escondem, pedem estorno.
Revisores humanos olham os casos duvidosos.
O histórico pesa na próxima decisão.
```

**Aprovado** quer dizer “nada encontrado até agora”, e não “liberado para sempre”. É por isso que um anúncio antigo pode cair.

## Os tipos de sinal

| Tipo | Pergunta que ele responde |
| --- | --- |
| **Conteúdo** | A promessa é aceitável? A página diz o mesmo? |
| **Relação** | Esta conta se liga a outra já punida? |
| **Pagamento** | O cartão é de quem diz ser? Há contestações? |
| **Comportamento** | A conta fez o que uma empresa daquele tipo costuma fazer? |
| **Pessoas** | Quem viu denunciou? Quem comprou reclamou? |

Os detalhes não são públicos, e mudam. Desconfie de quem vende a lista secreta “dos doze motivos”.

## Uma pontuação de brinquedo

As empresas não publicam a fórmula. Este exemplo inventado só mostra a **ideia de somar indícios**:

```js risco.mjs
const pesos = { paginaDiferente: 5, denuncias: 3, ligadaAPunida: 4, paisNovo: 1, verbaSubiu10x: 2, cartaoRecusado: 2 }

function avaliar(sinais) {
  const pontos = sinais.reduce((soma, s) => soma + pesos[s], 0)
  const acao = pontos >= 7 ? 'suspender' : pontos >= 3 ? 'revisar com uma pessoa' : 'seguir'
  return `${pontos} pontos: ${acao}`
}

console.log('loja em viagem  ', avaliar(['paisNovo']))
console.log('loja apressada  ', avaliar(['paisNovo', 'verbaSubiu10x', 'cartaoRecusado']))
console.log('página trocada  ', avaliar(['paginaDiferente', 'denuncias']))
```

```bash
node risco.mjs
```

```text
loja em viagem   1 pontos: seguir
loja apressada   5 pontos: revisar com uma pessoa
página trocada   8 pontos: suspender
```

Olhe a **loja apressada**. Ela não fez nada errado: viajou, animou-se com a verba e o cartão recusou. Somadas, três coisas inocentes viram uma revisão.

## Como não parecer suspeito sem querer

| Situação normal | Cuidado |
| --- | --- |
| Viagem | Use o seu aparelho de sempre e duas etapas |
| Pessoa nova na equipe | Convide pelo e-mail dela, com acesso próprio |
| Troca de cartão | Cadastre no nome da empresa, com um reserva |
| Aumento grande de verba | Suba por etapas, em dias |
| Mudança de site | Atualize os anúncios **no mesmo dia** |

O passo a passo está em [evitar bloqueio](/conceitos/evitar-bloqueio-de-conta).

## Quando o sistema erra

Erra, e não é raro. Farmácia legítima, curso sobre dívidas, loja de facas de cozinha: a palavra acende o alerta. Se for o seu caso:

- Leia a política **citada**, e não a que você acha que foi.
- Procure o que pode ter causado a leitura.
- [Recorra](/conceitos/recorrer-de-bloqueio) com provas, uma vez, com calma.

## O que não adianta

> [!nao] Tentar descobrir “o gatilho” com contas novas
>
> Cada tentativa vira mais uma ligação no histórico, e agora com cara de fuga.

> [!nao] Culpar o concorrente
>
> Denúncia chama a atenção. Quem decide é o que a revisão encontra.

## O erro mais comum

Procurar **um** culpado: “foi o IP”, “foi o cartão”. A pessoa troca aquilo, cai de novo e conclui que é perseguição. Leia o conjunto, como a professora.

> [!atencao] Pense como quem revisa
>
> Abra o anúncio, a página, o rodapé e o perfil da empresa, nessa ordem, como se nunca os tivesse visto. Você confiaria o seu cartão? Se a resposta demorou, o sistema também hesitou.
