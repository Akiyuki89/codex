> [!definicao]
>
> A **VPN** coloca o computador da pessoa **dentro da rede da empresa**. A troca por Zero Trust muda a entrega: a pessoa recebe **só os sistemas que usa**, conferidos um a um. Dá para fazer isso aos poucos, com a VPN ainda ligada.

> [!analogia] A chave do prédio e a chave da sala
>
> O antigo zelador dava a cada professor uma cópia da **chave da escola inteira**. A diretora nova dá a cada um a chave **da própria sala**. Ela não trocou tudo num domingo: trocou um corredor por mês e, no fim, recolheu as chaves velhas.

```animacao
chave-da-sala-cloudflare
```

## O que incomoda na VPN

| Situação | VPN | Acesso por sistema |
| --- | --- | --- |
| A pessoa entra e alcança | A rede (ou um pedaço dela) | Um sistema |
| Um notebook invadido | Enxerga os vizinhos | Enxerga o que a pessoa podia abrir |
| Porta aberta na empresa | A do servidor de VPN | Nenhuma |
| Um parceiro de fora | Precisa instalar e configurar | Abre um link e faz login |
| Quem mora longe do escritório | Faz a volta até lá | Entra pela borda mais próxima |

A VPN também tem qualidades. Ela funciona com **qualquer programa**, muita gente já sabe operar e não depende de um fornecedor. Para quatro pessoas e um servidor, pode ser a escolha certa.

## Quanto cada um alcança

Este programa conta as portas ao alcance de cada pessoa nos dois modelos:

```js alcance.mjs
const sistemas = ["erp", "folha", "wiki", "git", "banco-producao", "cameras", "impressora", "backup"];
const precisa = {
  "Ana (financeiro)": ["erp", "folha"],
  "Caio (dev)": ["wiki", "git"],
  "Contador externo": ["folha"],
};
console.log("pessoa".padEnd(20), "VPN  por sistema");
for (const [quem, lista] of Object.entries(precisa))
  console.log(quem.padEnd(20), String(sistemas.length).padEnd(4), lista.length, `(${lista.join(", ")})`);
```

```text oito sistemas, três pessoas
pessoa               VPN  por sistema
Ana (financeiro)     8    2 (erp, folha)
Caio (dev)           8    2 (wiki, git)
Contador externo     8    1 (folha)
```

O contador precisava de **um** sistema e, pela VPN, alcançava até as câmeras.

## Separe os sistemas em três montes

```ramos
Como cada sistema sai da VPN
Pergunte como as pessoas usam aquele sistema
Abre no navegador -> Tunnel e Access, sem instalar nada
É SSH ou área de trabalho remota -> Access for Infrastructure ou terminal no navegador
É outro programa, como um cliente de banco -> cliente da Cloudflare e rota privada
É um aparelho sem suporte, como uma impressora -> Mesh ou WAN no lado da rede
```

O primeiro monte costuma ser o maior. Ele também é o mais rápido, porque ninguém precisa instalar programa.

## A ordem da mudança

**Um plano de poucas semanas**

```fluxo
Liste os sistemas e quem usa cada um
Escolha um sistema de navegador com poucos usuários
Publique pelo Tunnel, com o Access na frente
Deixe os dois caminhos funcionando por alguns dias
Repita com o próximo sistema
Leve o que sobrou para o cliente e as rotas privadas
Olhe os registros da VPN: ninguém mais usa? Desligue
```

O penúltimo passo pede atenção. No [cliente](/conceitos/cliente-da-cloudflare-nos-computadores), os endereços de rede privada (como `10.0.0.0/8`) vêm **fora** do túnel por padrão. Tire da lista de exceções a faixa que você quer alcançar.

## Se os dois precisam conviver

Dois programas disputando as rotas do mesmo computador dão problemas estranhos: a internet cai, ou um sistema some. A documentação trata disso com o **Split Tunnel**, que é a lista do que passa e do que não passa por cada um. As regras gerais são:

- cada faixa de endereços fica com **um** dos dois;
- o endereço do servidor da VPN antiga fica fora do túnel da Cloudflare;
- só um dos programas cuida do DNS.

## Escritório com escritório

Ligar duas **redes** inteiras é outro assunto. Para isso existem o [Mesh](/conceitos/cloudflare-mesh), em beta em dezembro de 2026, e a [Cloudflare WAN](/conceitos/cloudflare-wan-e-magic-transit), para empresas.

> [!nao] Pergunte ao financeiro
>
> Todo mês existe uma tarefa que só uma pessoa faz, num sistema de que ninguém lembra. Os registros da VPN de **um mês inteiro** mostram esses casos antes que eles virem uma ligação às seis da tarde.

> [!atencao] Não refaça a VPN no lugar novo
>
> Uma rota para `10.0.0.0/8` com a regra "todo funcionário" entrega de novo a rede inteira. Funciona, e o risco volta igual. Faça a regra por **sistema** e por **grupo**.
