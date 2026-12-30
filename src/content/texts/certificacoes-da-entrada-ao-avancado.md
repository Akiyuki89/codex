> [!definicao]
>
> **Certificação** é uma prova feita por uma organização independente que atesta um conjunto de conhecimentos. Algumas são só perguntas; outras pedem um trabalho prático com relatório. Quase todas vencem e precisam ser renovadas.

> [!analogia] O apito da academia de natação
>
> A touca azul diz ao professor em que raia você entra. Ela poupa tempo e evita que alguém se afogue na funda. Ninguém escolhe um salva-vidas pela cor da touca: pedem que ele entre na água.

```animacao
touca-de-natacao
```

## Para que serve, de verdade

| Serve para | Não serve para |
| --- | --- |
| passar no filtro do RH | substituir prática |
| dar ordem ao estudo | garantir salário |
| cumprir exigência de contrato ou edital | provar que você trabalha bem com gente |
| falar a mesma língua do time | compensar um portfólio vazio |

## Um mapa curto

| Momento | Exemplos | Formato |
| --- | --- | --- |
| **Entrada, teórica** | ISC2 CC, CompTIA Security+ | perguntas, e na Security+ também simulações |
| **Entrada, prática de defesa** | BTL1, da Security Blue Team | investigação em laboratório |
| **Base de rede e sistemas** | Network+, CCNA, LPIC-1 | perguntas e simulações |
| **Nuvem** | as de segurança da AWS, Azure e Google | perguntas |
| **Defesa intermediária** | CySA+ e as trilhas práticas do Hack The Box | varia |
| **Teste de invasão** | eJPT, OSCP | prática, a OSCP com relatório |
| **Governança** | ISO 27001 Lead Implementer ou Auditor, CISA, CRISC | perguntas |
| **Liderança** | CISSP, CISM | perguntas **e** anos de experiência comprovada |

O CISSP exige cinco anos de trabalho em áreas do exame. Não é prova de começo, mesmo que o anúncio júnior peça.

## O que mudou em 2026

- **ISC2 CC deixou de ser grátis.** O programa que dava curso e prova a um milhão de pessoas parou de aceitar inscritos em 20 de maio de 2026. A certificação continua, vendida pelo preço normal. Muitos vídeos ainda anunciam a versão gratuita.
- **Security+ tem prova nova.** A SY0-801 foi lançada em novembro de 2026. Segundo guias de preparação, a SY0-701 sai de cena em junho de 2027 em inglês e em agosto em português. Está começando agora? Estude pela nova. Já vinha estudando pela antiga? Marque a data antes do fim.
- **O preço subiu.** Os mesmos guias citam US$ 439 pela Security+ desde junho.

Confirme tudo no site oficial antes de pagar. É a parte deste curso que mais envelhece.

## A conta inteira

A prova é só uma linha. Eva fez a planilha antes de Leo decidir:

```py custo.py
DOLAR = 5.50              # troque pela cotação do dia, com imposto do cartão

itens = {
    "prova (US$ 439)": 439 * DOLAR,
    "material de estudo": 250,
    "simulados": 180,
    "transporte ou sala para a prova": 60,
}
renovacao_por_ano = 50 * DOLAR
total = sum(itens.values())
for nome, valor in itens.items():
    print(f"{nome:<34}R$ {valor:8.2f}")
print(f"{'total para tentar uma vez':<34}R$ {total:8.2f}")
print(f"{'em três anos, com renovação':<34}R$ {total + 3 * renovacao_por_ano:8.2f}")
print(f"{'se reprovar uma vez, mais':<34}R$ {439 * DOLAR:8.2f}")
```

O resultado:

```text saída
prova (US$ 439)                   R$  2414.50
material de estudo                R$   250.00
simulados                         R$   180.00
transporte ou sala para a prova   R$    60.00
total para tentar uma vez         R$  2904.50
em três anos, com renovação       R$  3729.50
se reprovar uma vez, mais         R$  2414.50
```

A cotação e os itens menores são de exemplo. O exercício é fazer a sua conta e compará-la com outra coisa que o mesmo dinheiro compra: um computador melhor, um ano de plataforma de treino, seis meses de inglês.

Antes do cartão de crédito:

- [ ] A empresa paga? Pergunte. Muitas pagam se você passar.
- [ ] Há desconto para estudante ou sorteio em evento?
- [ ] O material gratuito cobre? Para as de entrada, costuma cobrir.

## Decidir em três perguntas

1. **As vagas que eu quero pedem qual?** Leia vinte anúncios e conte. É pesquisa de uma hora e vale mais que qualquer lista, inclusive esta.
2. **Já consigo trinta por cento da prova hoje?** Se não, estude a base antes. Certificação organiza o que você sabe e ensina mal do zero.
3. **O que faria com o dinheiro se ela não existisse?** Se a resposta for melhor, faça isso.

Para uma primeira vaga: **uma** de entrada, um portfólio e candidaturas. A segunda certificação fica para depois do emprego, de preferência com ele pagando.

## Estudar para a prova sem virar papagaio

- comece baixando o **roteiro oficial** (*exam objectives*): é grátis e é a lista do que cai;
- a cada item, faça algo com as mãos;
- simulados só no fim, para achar buraco;
- fuja de site que vende as perguntas reais (*dumps*). É violação do contrato da prova, pode cassar o certificado, e muitas respostas estão erradas.

> [!nao] Nenhuma marca pagou por isto
>
> Os exemplos são os que mais aparecem em anúncios e conversas. A ausência de uma certificação aqui não diz nada contra ela.

> [!atencao] Marque a data
>
> Prova sem data nunca chega. Marque para dali a dez semanas, com o roteiro impresso e um item riscado por dia.

## Fontes

- [ISC2: fim do programa de um milhão de certificados, abril de 2026](https://www.isc2.org/insights/2026/04/one-million-certified-cyber-conclusion)
- [CompTIA Security+, página oficial](https://www.comptia.org/en/certifications/security/)
- [HackerDNA: custos e versões da Security+ em 2026](https://hackerdna.com/pt-br/blog/custo-certificacao-security-plus)
- [ISC2: experiência exigida no CISSP](https://www.isc2.org/certifications/cissp/cissp-experience-requirements)
