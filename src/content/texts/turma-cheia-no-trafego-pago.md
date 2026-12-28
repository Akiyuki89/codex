> [!definicao]
>
> Um **lançamento** com tráfego pago é uma aposta com prazo e verba: anúncios trazem pessoas, uma parte vira contato, e uma parte menor vira **aluno que paga**. O projeto integra as três pontas que costumam ficar separadas: a conta do negócio, a medição e a decisão.

> [!analogia] O barco de passeio
>
> O barco tem 72 lugares e sai no dia primeiro. Um rapaz no cais chama a atenção de trezentas pessoas, e todas perguntam o preço. Uma senhora na pousada conversa com doze, e nove embarcam. O dono que conta **perguntas** contrata mais rapazes. O dono que conta **lugares ocupados** na hora da partida dobra a senhora.

```animacao
barco-de-passeio-turma
```

> [!nao] Tudo aqui é inventado
>
> A escola não existe. Preços, taxas, custos por clique e resultados foram **criados para o estudo** e não vêm de nenhuma empresa, plataforma ou pesquisa. Eles não servem de referência nem de promessa: o seu caso pode ser melhor, pior ou dar prejuízo. O que você leva daqui é o método, para refazer com os seus números.

## O caso

Uma escola vai abrir seis turmas de inglês para iniciantes, com 12 vagas cada. Tem seis semanas e R$ 18.000 para anúncios. Três canais serão usados: busca, rede social e um portal de notícias.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Não saber o limite | Cada matrícula custa mais do que o aluno deixa | Um teto calculado antes do primeiro anúncio |
| Comemorar contato barato | O canal campeão traz quem não se matricula | A decisão usa etapas mais fundas do funil |
| Contar duas vezes | A mesma pessoa vira três contatos | Um caderno que reconhece a pessoa e o repetido |
| Decidir cedo demais | A sorte de uma semana vira estratégia | Uma faixa de dúvida e uma regra escrita |
| Usar dados sem permissão | O telefone vai parar onde não devia | Pouco dado, por pouco tempo, com escolha clara |

## As pastas

```arvore
turma-cheia/
├── caso.json  # os números inventados
├── contas/
│   └── plano.ts  # teto, funil e cenários
├── pagina/
│   └── index.html
├── src/
│   ├── dominio/  # aluno, funil, origem e decisão
│   ├── aplicacao/  # o que o caderno precisa fazer
│   ├── infra/  # o caderno em SQLite e o envio
│   ├── http.ts
│   └── main.ts
├── laboratorio/  # o mercado de mentira
└── testes/
```

A divisão segue uma pergunta: **isto muda por quê?** O domínio muda quando a escola muda de regra. A infraestrutura muda quando trocamos de banco. O laboratório nunca vai para o ar.

```json package.json
{
  "name": "turma-cheia",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "contas": "node contas/plano.ts",
    "lancamento": "node laboratorio/lancamento.ts",
    "mil": "node laboratorio/mil-lancamentos.ts",
    "abrir": "node src/main.ts",
    "test": "node --test testes/*.test.ts"
  }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "noUncheckedIndexedAccess": true,
    "types": ["node"]
  },
  "include": ["src", "contas", "laboratorio", "testes"]
}
```

O Node.js executa o TypeScript sem conferir os tipos. O `tsconfig.json` é para o editor e para o `tsc`, um pacote à parte.

```json caso.json
{
  "aviso": "ESCOLA INVENTADA. Nenhum destes números vem de uma empresa real nem serve de previsão.",
  "curso": { "mensalidadeCentavos": 28900, "taxasEImpostos": 0.10, "custoPorAlunoMesCentavos": 9600, "saidaPorMes": 0.08, "duracaoMeses": 12 },
  "turmas": { "quantas": 6, "vagas": 12, "custoFixoTurmaMesCentavos": 82000 },
  "parteParaTrazerAluno": 0.35,
  "atendimentoPorContatoCentavos": 250,
  "verbaCentavos": 1800000,
  "semanas": 6,
  "suposto": {
    "busca":  { "cliqueCentavos": 320, "contato": 0.09, "aula": 0.46, "matricula": 0.41 },
    "social": { "cliqueCentavos": 95,  "contato": 0.07, "aula": 0.18, "matricula": 0.22 },
    "portal": { "cliqueCentavos": 42,  "contato": 0.08, "aula": 0.06, "matricula": 0.12 }
  }
}
```

Os valores estão em **centavos inteiros**, para as somas não ganharem frações estranhas. O bloco `suposto` guarda o que a escola **acredita** antes de começar. No laboratório, o mercado tem taxas um pouco diferentes, que a escola não conhece. É assim na vida: o plano é um palpite organizado.

## O caminho

**Do limite à decisão**

```fluxo
Quanto vale um aluno -> Quanto posso pagar -> Quanto custa cada etapa -> Página e contato -> Medição até o pagamento -> Decisão da semana
```

Rode com o Node.js 24 ou mais novo. Não há pacotes para instalar:

```bash
npm run contas
npm run lancamento
npm run mil
npm test
```

> [!atencao] O que não dá para ensaiar em casa
>
> Não abrimos contas em plataformas nem gastamos um centavo. O leilão, a aprovação dos anúncios e o comportamento das pessoas são **simulados por sorteio**, com regras que nós escrevemos. As contas, a página, o caderno e a regra de decisão são código de verdade, executado e testado.
