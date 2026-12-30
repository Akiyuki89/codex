> [!definicao]
>
> ***Ransomware as a Service*** (RaaS) é o modelo em que um grupo **desenvolve** o programa e a estrutura, e outros, os **afiliados**, invadem e atacam. O dinheiro é dividido. É crime organizado como franquia.

> [!analogia] A franquia de lanchonete
>
> A matriz cria a receita, a marca e o cardápio. Cada franqueado abre a sua loja e paga uma parte. Um fornece pão, outro faz entrega, outro cuida da propaganda. Fechar uma loja não fecha a rede. Faltar freguês fecha.

```animacao
franquia-de-lanchonete
```

## Quem faz o quê

| Papel | Faz | Onde a defesa o atinge |
| --- | --- | --- |
| **Vendedor de acesso** | entra em empresas e **vende a entrada** | MFA, correção da borda |
| **Desenvolvedor** | escreve o programa e o painel | polícia, vazamentos internos |
| **Afiliado** | invade, copia, tranca | detecção nas fases do meio |
| **Negociador** | conversa e pressiona | plano pronto, silêncio |
| **Lavagem** | transforma moeda em dinheiro | bloqueio e rastreio |

A primeira linha explica algo que confunde: o invasor que entrou em maio não é o mesmo que atacou em julho. Entre um e outro, o acesso ficou **à venda**. Uma entrada estranha “sem consequências” merece investigação por isso.

## Os números de 2025

A Chainalysis acompanha os pagamentos em criptomoeda. No ano passado:

- cerca de **US$ 820 milhões** pagos, 8% menos que em 2024;
- número de vítimas anunciadas subiu perto de **50%**;
- só **28%** das vítimas pagaram, a menor taxa já medida;
- o valor **mediano** subiu para perto de US$ 60 mil.

Mais ataques, menos dinheiro no total, e mais caro para quem paga. Os totais ainda podem crescer, conforme novas carteiras são identificadas.

## Por que menos gente paga

Porque mais gente consegue voltar sozinha. É a única força que diminui o crime inteiro, e não só o seu caso. Também porque a experiência mostrou:

| Promessa | O que se vê |
| --- | --- |
| “devolvemos os arquivos” | ferramenta lenta, com arquivos corrompidos |
| “apagamos a cópia” | dados aparecem depois, ou nova cobrança |
| “não voltamos” | quem paga entra na lista de quem paga |

## A conta fria

Marta precisa decidir com números, e não com medo. Uma estimativa grosseira:

```py decisao.py
def custo(dias_parado, por_dia, extras):
    return dias_parado * por_dia + sum(extras.values())

POR_DIA = 9_000
RECONSTRUIR = {"consultoria": 60_000, "equipamento": 15_000}

opcoes = {
    "voltar da cópia testada": custo(3, POR_DIA, RECONSTRUIR),
    "voltar sem nunca ter testado": custo(12, POR_DIA, RECONSTRUIR),
    "pagar (e ainda reconstruir)": custo(8, POR_DIA, {**RECONSTRUIR, "resgate": 300_000}),
}
for nome, v in sorted(opcoes.items(), key=lambda x: x[1]):
    print(f"{nome:<32} R$ {v:>7}")
print(f"\nvalor de testar a cópia: R$ {opcoes['voltar sem nunca ter testado'] - opcoes['voltar da cópia testada']}")
```

O resultado:

```text saída
voltar da cópia testada          R$  102000
voltar sem nunca ter testado     R$  183000
pagar (e ainda reconstruir)      R$  447000

valor de testar a cópia: R$ 81000
```

Muita gente esquece a palavra entre parênteses. **Quem paga também reconstrói**, porque a rede continua com o invasor dentro. O resgate não substitui custo nenhum. Soma.

## Antes de sequer pensar em pagar

- [ ] **Advogado.** Há grupos sob sanção internacional, e pagar a eles traz outro problema.
- [ ] **Polícia.** Registre. Às vezes já existe a chave, por apreensão.
- [ ] **[No More Ransom](https://www.nomoreransom.org/pt/index.html).** Ferramentas gratuitas para famílias quebradas.
- [ ] **Seguro.** A apólice costuma exigir aviso antes de qualquer contato.
- [ ] **Dado vazado.** A comunicação à ANPD e às pessoas vale do mesmo jeito, pagando ou não.

As autoridades recomendam não pagar. A decisão é da direção, com orientação jurídica, e precisa estar **discutida antes**.

## Onde o negócio quebra

Pense como sócio dessa franquia. O que daria prejuízo?

1. **Entrada cara.** MFA e borda em dia fazem o vendedor de acesso procurar outro.
2. **Trabalho longo.** Redes separadas consomem dias do afiliado.
3. **Susto.** Um alarme atendido à noite interrompe a venda.
4. **Sem pressão.** Cópia que volta em três dias tira o motivo da cobrança.
5. **Pouco a publicar.** Dado que você não guarda não serve de ameaça.

Nenhum dos cinco é secreto, nem caro perto do prejuízo. São as mesmas linhas de [como resistir](/conceitos/ransomware-como-funciona-e-como-resistir), agora vistas pelo bolso do outro lado.

> [!nao] Conta de exemplo
>
> Os valores da escola são inventados e servem para o método. Os números de mercado são estimativas de uma empresa que rastreia criptomoedas. Isto não é orientação jurídica.

> [!atencao] Uma reunião de meia hora
>
> Direção, jurídico e TI, com uma pergunta: “pagaríamos?” Escrevam a resposta e quem pode mudá-la. Decidir isso às 3h da manhã, com cronômetro na tela, custa caro.

## Fontes

- [The Register: pagamentos caem, ataques sobem (Chainalysis)](https://www.theregister.com/2026/02/27/ransomware_chainalysis/)
- [No More Ransom](https://www.nomoreransom.org/pt/index.html)
- [CISA: StopRansomware](https://www.cisa.gov/stopransomware)
