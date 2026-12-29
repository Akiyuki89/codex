> [!definicao]
>
> A **LGPD**, Lei nº 13.709/2018, regula o uso de **dados pessoais** no Brasil, em papel ou no computador. Ela dá direitos à pessoa, o **titular**, e deveres a quem usa os dados dela. Quem fiscaliza é a **ANPD**, que desde a Lei nº 15.352/2026 se chama **Agência** Nacional de Proteção de Dados.

> [!analogia] A bicicleta emprestada
>
> A vizinha empresta a **bicicleta** para você ir à **padaria**. Ela continua sendo **dela**. Você não vai à praia com ela, não empresta ao primo, não guarda por dois anos “para o caso de precisar”. Tranca na porta da padaria. E, se roubarem, você **conta logo**, em vez de torcer para ela não perceber.

```animacao
bicicleta-emprestada-cy
```

## Quem é quem

| Papel | Quem é | No portal |
| --- | --- | --- |
| **Titular** | A pessoa a quem os dados se referem | Aluno, responsável, professor |
| **Controlador** | Quem decide para quê e como | A escola |
| **Operador** | Quem trata os dados em nome do controlador | A empresa que hospeda o portal |
| **Encarregado** | O canal com titulares e ANPD | Pessoa indicada pela escola |

**Dado pessoal** é informação de alguém identificado **ou identificável**. O número da matrícula conta, porque leva à pessoa. **Dado sensível** é uma lista da lei: saúde, religião, origem racial, opinião política, biometria e outros. Exige mais.

## Todo uso precisa de um motivo aceito

O artigo 7º lista **dez** bases legais. As que mais aparecem em uma escola:

| Uso | Base provável |
| --- | --- |
| Guardar notas e histórico | Obrigação legal |
| Emitir a cobrança | Execução de contrato |
| Publicar a foto da festa na internet | Consentimento |
| Avisar o médico em uma emergência | Proteção da vida |

São exemplos. A escolha da base é decisão jurídica, registrada **antes** do uso. Um erro comum é pedir consentimento para tudo: consentimento pode ser **retirado**, e a escola não pode apagar o histórico escolar porque alguém desmarcou uma caixa.

## Dez princípios, cinco perguntas

O artigo 6º tem dez princípios. Na mesa de quem desenvolve, eles viram:

- **Finalidade:** para que, exatamente?
- **Necessidade:** dá para fazer com **menos** dado?
- **Transparência:** a pessoa entenderia, lendo a nossa página?
- **Segurança e prevenção:** quem mais alcança isto?
- **Prestação de contas:** consigo **mostrar** que fizemos?

## O inventário do portal

| Dado | Finalidade | Quem vê | Guardar por |
| --- | --- | --- | --- |
| Nome e matrícula | Identificar o aluno | Secretaria, professores da turma | Enquanto a lei exigir |
| Nota | Avaliação | Professor, família | Enquanto a lei exigir |
| Alergia | Proteger a saúde na cantina | Enfermagem, cantina (só o alerta) | Enquanto for aluno |
| Registro de acesso | Segurança e obrigação legal | Infraestrutura | Prazo definido, no mínimo o legal |
| Religião | — | — | **Não coletar** |

A última linha é a melhor proteção do quadro. Dado que não existe não vaza.

Sobre registros de acesso: o Marco Civil da Internet, no artigo 15, manda empresas que oferecem aplicações com fins econômicos guardarem os registros por **seis meses**, sob sigilo.

## Os direitos viram funções

O artigo 18 dá à pessoa o direito de confirmar, **acessar**, **corrigir**, pedir a eliminação em certos casos, saber com quem os dados foram divididos e retirar o consentimento. No sistema:

- [ ] Exportar tudo de uma pessoa, em formato legível
- [ ] Corrigir, com registro de quem mudou
- [ ] Apagar no banco **e** saber quando sai do backup
- [ ] Conferir que quem pede é mesmo a pessoa

## Crianças e adolescentes

O artigo 14 manda tratar esses dados no **melhor interesse** deles. Para crianças, a regra geral é o consentimento específico de um dos pais ou do responsável, com exceções. Desde março de 2026, vale também o **ECA Digital**, a Lei nº 15.211/2025, para serviços digitais. Uma escola precisa olhar os dois.

## Quando vaza

**Os primeiros passos**

```fluxo
Contenha, sem destruir as evidências
Registre hora, sistema e dados atingidos
Avalie: há risco ou dano relevante às pessoas?
Sim: comunique à ANPD e aos titulares em 3 dias úteis
Falta informação: comunique assim mesmo e complete depois
Corrija a causa e guarde o registro
```

O prazo vem da **Resolução CD/ANPD nº 15/2024**. A comunicação pode ser feita em etapas, com complemento em até **vinte dias úteis**. Há regras próprias para agentes de pequeno porte: confira no site da ANPD.

As sanções vão da advertência à multa de até **2% do faturamento** no Brasil, limitada a **R$ 50 milhões por infração**, e à suspensão do uso dos dados.

## Fontes

- [Lei nº 13.709/2018](https://www2.camara.leg.br/legin/fed/lei/2018/lei-13709-14-agosto-2018-787077-normaatualizada-pl.html), texto atualizado pela Câmara
- [Comunicação de incidente](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis), página da ANPD
- [Marco Civil da Internet](https://www2.camara.leg.br/legin/fed/lei/2014/lei-12965-23-abril-2014-778630-normaatualizada-pl.html), Lei nº 12.965/2014
- [Criação da Agência e ECA Digital](https://www.camara.leg.br/noticias/1248401-entra-em-vigor-lei-que-cria-a-agencia-nacional-de-protecao-de-dados/), notícia da Câmara

> [!nao] Trocar o nome por um número e chamar de anônimo
>
> Se existe uma tabela que liga o número à pessoa, o dado continua **pessoal**. E data de nascimento, bairro e turma juntos já apontam para um aluno só. Anônimo é quando **não dá** para voltar, com meios razoáveis.

> [!atencao] Este artigo não é parecer
>
> Ele ajuda você a fazer as perguntas certas e a construir sistemas melhores. Prazos de guarda, bases legais e comunicação de incidente se decidem com o encarregado e com um advogado. A lei e as resoluções mudam: confira a data.
