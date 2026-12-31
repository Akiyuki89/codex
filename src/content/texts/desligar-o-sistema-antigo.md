> [!definicao]
>
> **Desligar** é tirar o antigo do ar, guardar o que a lei manda e apagar o resto: código, servidores, senhas, endereços e alarmes. Só aqui a migração termina.

> [!analogia] A chave da casa velha
>
> A família já dorme na casa nova há seis meses. Mas ninguém devolveu a chave da antiga, e continuam pagando **os dois aluguéis**. Na garagem há umas caixas "para ver depois". E todo mês chega lá uma conta que alguém esqueceu de mudar de endereço.

```animacao
dois-alugueis-arq
```

## Quem ainda bate à porta?

```js acessos.mjs
const ultimos30dias = [
  { rota: "/exporta.csv", quem: "planilha-financeiro", vezes: 30, ultima: "ontem, 02h00" },
  { rota: "/pedido", quem: "app 3.1 (Android)", vezes: 214, ultima: "hoje" },
  { rota: "/saude", quem: "monitor", vezes: 86_400, ultima: "agora" },
  { rota: "/login", quem: "robô de busca", vezes: 12, ultima: "há 9 dias" },
];
const ignora = new Set(["monitor", "robô de busca"]);
const gente = ultimos30dias.filter((a) => !ignora.has(a.quem));
console.log(`${ultimos30dias.reduce((s, a) => s + a.vezes, 0)} acessos no total, ${gente.reduce((s, a) => s + a.vezes, 0)} que importam:`);
for (const a of gente) console.log(`  ${a.quem}: ${a.vezes}x em ${a.rota}, última ${a.ultima}`);
```

O resultado:

```text saída
86656 acessos no total, 244 que importam:
  planilha-financeiro: 30x em /exporta.csv, última ontem, 02h00
  app 3.1 (Android): 214x em /pedido, última hoje
```

O total assusta e engana: quase tudo é o próprio monitor. Dos dois que importam, um é a planilha do financeiro, às 2h da manhã, e o outro é um aplicativo que ninguém atualizou.

## O teste do grito

Quem não aparece no log ou não respondeu ao e-mail aparece quando a porta fecha:

**Fechar aos poucos**

```fluxo
Avise todos, com data
Devolva erro por 5 minutos, às 10h de uma terça
Escute: alguém gritou?
Uma hora. Depois, um dia inteiro
Uma semana desligado, mas pronto para religar
Agora, apague
```

O erro deve explicar: "este endereço acabou, use tal". É muito melhor que um silêncio.

## O que apagar

| Item | Se ficar |
| --- | --- |
| Código | Alguém conserta um defeito nele por engano |
| Servidores e discos | A conta chega todo mês |
| Senhas e contas de serviço | **Porta aberta** que ninguém vigia |
| Endereço no DNS | Outra pessoa pode tomar conta dele |
| Regras de firewall | Um caminho livre para lugar nenhum |
| Alarmes e painéis | Barulho que esconde o alarme de verdade |
| Páginas da documentação | Gente nova segue o caminho velho |

As linhas do meio são questão de **segurança**. Sistema esquecido, sem correções e com senha válida, é o ponto preferido de quem quer entrar.

## E os dados?

```ramos
O que fazer com cada dado antigo?
Foi migrado e conferido -> Apague, depois de um backup final
A lei manda guardar, como nota fiscal -> Guarde pelo prazo, em lugar barato e fechado
É dado pessoal sem uso -> Apague: a LGPD pede motivo para guardar
Ninguém sabe o que é -> Descubra antes; "por via das dúvidas" não é motivo
```

Teste a leitura do que foi guardado. Um arquivo que só o programa antigo abre, sem o programa antigo, é um peso de papel.

> [!sim] Festeje
>
> Faça um bolo no dia em que o servidor for apagado. A última etapa não tem aplauso natural, e é por isso que tantas migrações param em 95%.

> [!nao] "Deixa ligado, vai que precisa"
>
> Se vai precisar, diga para quê e até quando. Sem data, vira para sempre.

> [!atencao] Reserve gente até aqui
>
> Se a equipe é desfeita no dia da virada, ninguém desliga nada. Inclua o desligamento no plano e no orçamento desde o começo.
