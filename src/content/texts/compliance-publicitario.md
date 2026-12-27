> [!definicao]
>
> **Compliance publicitário** é o processo que confere se um anúncio **pode ir ao ar**: na lei, na plataforma e na verdade. Ele protege quem compra **e** quem anuncia.

> [!analogia] A lista do piloto
>
> O piloto tem dez mil horas de voo. Mesmo assim, antes de decolar, ele lê a lista em voz alta: combustível, flaps, portas. Não é falta de experiência. É que **a memória falha justamente no dia corrido**. A lista leva três minutos, e ninguém a pula por estar atrasado.

```animacao
lista-do-piloto-trafego
```

## O que a lei pede

O **Código de Defesa do Consumidor** (Lei nº 8.078/1990) tem quatro regras que todo anúncio encontra:

| Regra | Em palavras simples | Artigo |
| --- | --- | --- |
| Identificação | A pessoa percebe na hora que é propaganda | 36 |
| Nada de **enganosa** | Falsa ou que esconde algo essencial | 37, § 1º |
| Nada de **abusiva** | Explora medo, criança, preconceito, risco à saúde | 37, § 2º |
| Prova | Quem anuncia prova que é verdade | 36 e 38 |

O preço, o prazo e a condição anunciados **obrigam** a loja (art. 30). “Era erro do estagiário” não desfaz a oferta.

O **Conar** é o conselho em que o próprio mercado se regula. Ele recebe queixas e pode recomendar mudar ou parar uma campanha. Em 2026, atualizou o guia para [influenciadores](/conceitos/twitch-ads).

## O caminho de uma peça

**Do pedido ao ar**

```fluxo
O pedido chega com produto, público, promessa e provas.
Alguém diz a categoria: comum, restrita ou proibida.
Jurídico confere as restritas, com lei e data.
Criação e página são revistas lado a lado.
Privacidade confere os dados usados.
Uma pessoa autoriza, com nome e data.
Publica, e alguém acompanha.
```

Peça comum leva dez minutos. Peça restrita leva dias, e isso entra no prazo.

## Cada frase com a sua prova

| Afirmação | Prova guardada |
| --- | --- |
| “Entrega em 2 dias na capital” | Relatório dos últimos três meses |
| “Café torrado nesta semana” | Data de torra no lote |
| “Mais de 5.000 clientes” | Consulta ao banco, com data |
| “O melhor café do Brasil” | Nenhuma. **Corte** |

## Regras têm data

O que valia em agosto pode não valer em outubro. Guarde a regra com o começo, o fim e a fonte, e deixe um programa impedir a distração:

```js regras.mjs
const regras = [
  { categoria: 'cafe', estado: 'permitido', desde: '2026-01-01', fonte: 'política geral' },
  { categoria: 'suplemento', estado: 'revisar', desde: '2026-01-01', fonte: 'jurídico, caso a caso' },
  { categoria: 'aposta', estado: 'proibido', desde: '2026-09-25', fonte: 'MP 1.394/2026' },
]

function conferir(categoria, dia) {
  const regra = regras.filter((r) => r.categoria === categoria && r.desde <= dia).at(-1)
  return regra ? `${regra.estado} (${regra.fonte})` : 'revisar (sem regra cadastrada)'
}

for (const categoria of ['cafe', 'suplemento', 'aposta', 'vinho']) {
  console.log(categoria.padEnd(11), conferir(categoria, '2026-12-27'))
}
```

```bash
node regras.mjs
```

```text
cafe        permitido (política geral)
suplemento  revisar (jurídico, caso a caso)
aposta      proibido (MP 1.394/2026)
vinho       revisar (sem regra cadastrada)
```

O detalhe importante é o vinho. **Sem regra, a resposta é “revisar”**, e nunca “permitido”.

## Quando a regra muda com tudo no ar

1. Anote a fonte oficial, a data e o que ela alcança.
2. Liste campanhas, páginas, afiliados e e-mails atingidos.
3. Suspenda. Suspender é reversível.
4. Guarde provas: peças, datas, gastos, contratos.
5. Veja contratos e clientes afetados com o jurídico.
6. Volte só quando for permitido **e** alguém assinar embaixo.

## Checklist para a parede

- [ ] O produto é legal aqui e no lugar do anúncio, hoje.
- [ ] A plataforma aceita a categoria, e as verificações estão feitas.
- [ ] Preço, prazo e condição são iguais no anúncio e na página.
- [ ] Toda afirmação tem prova guardada.
- [ ] Está claro que é publicidade.
- [ ] Não fala com crianças nem explora medo.
- [ ] Os dados usados têm [base legal](/conceitos/lgpd-no-trafego-pago).
- [ ] Sei quem autorizou.

## O erro mais comum

Chamar o jurídico **na véspera**. Ele só pode dizer não. Chamado no pedido, ele diz “assim não, mas **deste jeito** pode”.

> [!atencao] Isto não substitui um advogado
>
> O artigo ajuda você a chegar à conversa com as perguntas certas. Referências conferidas em 27/12/2026.
