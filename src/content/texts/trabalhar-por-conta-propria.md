> [!definicao]
>
> **Trabalhar por conta própria** é prestar serviço como empresa: você procura o cliente, combina o que será entregue, assina, faz, cobra e responde pelo que fez. Em segurança, há um papel a mais que muda tudo: a **autorização por escrito**.

> [!analogia] O chaveiro do bairro
>
> Ele abre a sua porta em dois minutos, e por isso mesmo pede o documento e o comprovante de endereço antes. Anota o serviço, cobra o combinado e não guarda cópia da chave. A cidade inteira confia nele, e essa confiança é o negócio.

```animacao
chaveiro-do-bairro
```

## O que dá para vender, começando pequeno

| Serviço | Para quem | Entrega |
| --- | --- | --- |
| **Arrumar a casa** | loja, clínica, escola | [lista curta](/conceitos/seguranca-para-empresa-pequena) aplicada em um mês |
| **Cópias que voltam** | qualquer empresa pequena | restauração testada, com relatório |
| **Treinar pessoas** | times pequenos | conversas curtas e um canal de aviso |
| **Adequação à LGPD** | quem guarda dado de cliente | mapa de dados, políticas, com apoio jurídico |
| **Revisão de código ou nuvem** | quem desenvolve | achados com prioridade e conserto |
| **Teste de invasão** | quem já arrumou a casa | relatório. Exige experiência e seguro |

A última linha é a mais desejada e a pior para estrear sem apoio. Um erro derruba o sistema do cliente. Comece como parceiro de alguém que já faz.

Há também os [programas de recompensa](/conceitos/programa-de-recompensa-e-canal-de-denuncia): regras públicas, sem contrato individual. Bom treino, renda imprevisível.

## O papel que vem antes de tudo

O contrato diz o preço. A **autorização** diz que você pode. São dois documentos:

- [ ] **quem autoriza** tem poder para isso (o dono do sistema, e não o sobrinho dele);
- [ ] **escopo**: endereços e sistemas, um por um, e o que fica de fora;
- [ ] **datas e horários**, e telefone para emergência;
- [ ] **técnicas proibidas**, como derrubar serviço;
- [ ] **o que acontece** se você achar dado pessoal ou sinal de invasor;
- [ ] **terceiros**: se o site está na nuvem, a regra do provedor vale também.

O modelo está em [autorização por escrito](/conceitos/autorizacao-por-escrito). Sem isso, o mesmo trabalho é invasão de dispositivo.

E no contrato: sigilo dos dois lados, prazo de pagamento, limite de responsabilidade, prazo para apagar os dados do cliente. Peça a um advogado que revise **uma vez** um modelo seu. É o melhor dinheiro do primeiro ano.

## Que empresa abrir

Aqui muita gente tropeça:

- **MEI** aceita uma lista fechada de ocupações. Manutenção de computadores e instrução em informática costumam estar nela. **Consultoria em TI, programação e segurança, não.** Emitir nota de “manutenção” para serviço de consultoria é errado e sai caro.
- Para consultoria, o caminho comum é uma **microempresa** no Simples Nacional, muitas vezes como sociedade limitada de uma pessoa.
- No Simples, a alíquota inicial da consultoria varia bastante conforme a folha de pagamento, regra conhecida como **Fator R**: o começo é 15,5% em um anexo e 6% no outro.

As regras tributárias estão mudando, por causa da reforma. Trate estas linhas como mapa e pergunte a um contador antes de abrir.

## O preço que não quebra você

O erro clássico é dividir o salário por 160 horas. Faltam as férias, os impostos, o dia sem cliente e a proposta que ninguém aceitou:

```py preco.py
quero_por_mes = 6000                   # o que precisa sobrar para viver
custos_fixos = 900                     # contador, internet, ferramentas, seguro
reserva = 0.15                         # férias, doença, equipamento
imposto = 0.155                        # peça a alíquota real ao contador

dias_uteis = 252 - 22                  # um ano, menos férias
vendidos = 0.55                        # o resto é proposta, estudo e espera
horas_no_mes = dias_uteis * 8 * vendidos / 12

precisa = (quero_por_mes * (1 + reserva) + custos_fixos) / (1 - imposto)
print(f"horas que dá para vender por mês: {horas_no_mes:.0f}")
print(f"faturamento necessário:           R$ {precisa:.0f}")
print(f"hora mínima:                      R$ {precisa / horas_no_mes:.0f}")
print(f"a conta ingênua dava:             R$ {quero_por_mes / 160:.0f}")
```

O resultado:

```text saída
horas que dá para vender por mês: 84
faturamento necessário:           R$ 9231
hora mínima:                      R$ 109
a conta ingênua dava:             R$ 38
```

Os valores são de exemplo. Com eles, a hora real é quase três vezes a ingênua. Esse é o seu piso, e não a sua tabela.

Melhor ainda é cobrar por **entrega**: “cópias testadas e plano de uma página, R$ X”. O cliente entende, e você ganha quando fica mais rápido.

## Vender sem assustar

Medo vende uma vez. Clareza vende de novo.

| Evite | Prefira |
| --- | --- |
| “vocês vão ser hackeados” | “hoje, se este computador quebrar, a loja para por quantos dias?” |
| “garanto 100%” | “estes três riscos caem bastante; este outro continua” |
| “achei uma falha no seu site” (sem terem pedido) | nada. Isso soa como chantagem, e testar sem permissão já foi o erro |

O terceiro merece atenção. Se você **tropeçou** em algo, sem procurar, avise pelo canal do site, de graça e sem oferecer serviço na mesma mensagem.

## O cuidado com o que é dos outros

Você vai guardar mapas da rede, senhas de teste e lista de falhas. Se vazar, o cliente é atingido **por sua causa**.

- pasta cifrada por cliente, em máquina só de trabalho;
- entrega por canal seguro, nunca o relatório aberto por e-mail;
- apagar na data do contrato e registrar que apagou;
- seguro de responsabilidade, quando o contrato crescer;
- não aceitar serviço em que você não saberia desfazer o que fez.

## Antes de largar o emprego

- [ ] Reserva para seis meses.
- [ ] Dois clientes pagos, e não prometidos.
- [ ] O contrato do emprego atual permite? Leia a cláusula de exclusividade.
- [ ] Alguém para cobrir você numa gripe.
- [ ] Um contador e um advogado com nome e telefone.

> [!nao] Isto não é orientação jurídica nem contábil
>
> É um roteiro do que perguntar. As regras mudam e dependem da cidade e do seu caso.

> [!atencao] Diga não por escrito
>
> “Este teste eu não faço sem a autorização do dono do sistema.” Uma frase, sem sermão. O cliente bom respeita mais depois dela.

## Fontes

- [Gov.br: atividades permitidas ao MEI](https://www.gov.br/empresas-e-negocios/pt-br/empreendedor/quero-ser-mei/atividades-permitidas)
- [Contabilizei: profissional de TI pode ser MEI?](https://www.contabilizei.com.br/contabilidade-online/profissional-de-ti-pode-ser-mei/)
